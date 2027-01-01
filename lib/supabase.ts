import { createClient, type User } from "@supabase/supabase-js";
import type { Level, Track } from "@/lib/content";
import type { SavedItem, SavedItemType } from "@/lib/saved-items";
import type {
  ChallengeSubmissionRecord,
  ChallengeSubmissionRequest,
} from "@/lib/challenge-submissions";

export type ProfileRecord = {
  id: string;
  email: string;
  full_name: string;
  bio: string;
  avatar_url: string;
  created_at: string;
};

export type QuizResult = {
  id: string;
  track: string;
  level: string;
  score: number;
  total_questions: number;
  completed_at: string;
};

export type ChallengeResult = {
  challenge_id: string;
  completed_at: string;
};

export type LearningPathProgressRecord = {
  track: Track;
  milestone_id: string;
};

export type SavedItemRecord = SavedItem;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const authRedirectOrigin = process.env.NEXT_PUBLIC_APP_URL ?? "";

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function isSupabaseConfigured() {
  return supabase !== null;
}

export function resolveAuthCallbackUrl(
  currentOrigin?: string | null,
  configuredOrigin = authRedirectOrigin,
) {
  // Prefer the origin the learner is actually using. If signup starts on the
  // deployed site or a LAN address, the confirmation/OAuth return must go
  // there too; a stale NEXT_PUBLIC_APP_URL=localhost would strand phone users
  // on a localhost link that points at the phone itself. Supabase still only
  // honours redirect URLs added to its Auth allow list.
  const origin = currentOrigin || configuredOrigin;
  if (!origin) throw new Error("We couldn’t create the sign-in link. Please try again later.");
  return new URL("/auth/callback", origin).toString();
}

export function getAuthCallbackUrl() {
  return resolveAuthCallbackUrl(
    typeof window !== "undefined" ? window.location.origin : null,
  );
}

export function sanitizeAvatarUrlForAuthMetadata(value: string) {
  const avatarUrl = value.trim();
  // Auth user metadata is copied into every access token. A base64 data URL
  // can make the Authorization header hundreds of kilobytes and cause the
  // Supabase gateway to reject every signed-in request. Only short http(s)
  // URLs (for example a Supabase Storage public URL) belong in metadata.
  if (!avatarUrl || avatarUrl.length > 2048 || avatarUrl.startsWith("data:")) return "";
  try {
    const url = new URL(avatarUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

export type OAuthProvider = "google" | "apple";

export async function signInWithOAuthProvider(provider: OAuthProvider, nextPath?: string) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: nextPath && nextPath !== "/" ? `${getAuthCallbackUrl()}?next=${encodeURIComponent(nextPath)}` : getAuthCallbackUrl(),
      ...(provider === "google"
        ? { queryParams: { prompt: "select_account" } }
        : { scopes: "name email" }),
    },
  });
  if (error) throw error;
  return data;
}

export function requireSupabase() {
  if (!supabase) {
    throw new Error("Account sign-in isn’t set up yet. Please try again later.");
  }

  return supabase;
}

async function enforceAuthActionLimit(action: "login" | "signup" | "password-reset") {
  const response = await fetch("/api/auth-rate-limit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
  if (!response.ok) {
    throw new Error("That action is temporarily unavailable. Please try again later.");
  }
}

async function postAuthenticated(
  path: string,
  payload: Record<string, unknown>,
) {
  const client = requireSupabase();
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  const accessToken = data.session?.access_token;
  if (!accessToken) return null;

  const response = await fetch(path, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const responseText = await response.text();
  let responseBody: unknown;
  try {
    responseBody = JSON.parse(responseText);
  } catch {
    throw new Error("We couldn’t read your saved progress. Please try again.");
  }

  if (!response.ok) {
    const message = typeof responseBody === "object"
      && responseBody !== null
      && "error" in responseBody
      && typeof responseBody.error === "string"
      ? responseBody.error
      : "We couldn’t save your progress. Please try again.";
    throw new Error(message);
  }

  if (typeof responseBody !== "object" || responseBody === null || !("ok" in responseBody) || responseBody.ok !== true) {
    throw new Error("We couldn’t read your saved progress. Please try again.");
  }
  return responseBody;
}

export async function postAccountProgress(payload: Record<string, unknown>) {
  return postAuthenticated("/api/progress", payload);
}

export async function getChallengeSubmissions(
  challengeId: string,
): Promise<ChallengeSubmissionRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from("challenge_submissions")
    .select(
      "id, challenge_id, challenge_version, attempt_number, submission_kind, submitted_answer, submission_payload, evaluation_mode, evaluation_status, score, checks_passed, checks_total, feedback, feedback_details, evaluator, evaluator_version, submitted_at, evaluated_at",
    )
    .eq("challenge_id", challengeId)
    .order("submitted_at", { ascending: false })
    .limit(50);

  if (error) throw error;
  return (data ?? []) as ChallengeSubmissionRecord[];
}

export async function submitChallengeSubmission(
  payload: ChallengeSubmissionRequest,
): Promise<ChallengeSubmissionRecord | null> {
  const response = await postAuthenticated(
    "/api/challenge-submissions",
    payload as unknown as Record<string, unknown>,
  );
  if (!response) return null;
  const submission = (response as { submission?: unknown }).submission;
  if (typeof submission !== "object" || submission === null) {
    throw new Error("We couldn’t read your saved submission. Please try again.");
  }
  return submission as ChallengeSubmissionRecord;
}

function mapProfile(user: User, record?: Partial<ProfileRecord> | null): ProfileRecord {
  return {
    id: user.id,
    email: user.email ?? "",
    full_name:
      record?.full_name ??
      user.user_metadata?.full_name ??
      user.user_metadata?.name ??
      "DataDojo learner",
    bio: record?.bio ?? user.user_metadata?.bio ?? "",
    avatar_url: sanitizeAvatarUrlForAuthMetadata(
      record?.avatar_url ?? user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? "",
    ),
    created_at: record?.created_at ?? user.created_at,
  };
}

export async function createAccount(profile: {
  email: string;
  password: string;
  full_name: string;
  bio: string;
  avatar_url: string;
    emailRedirectTo: string;
}) {
  await enforceAuthActionLimit("signup");
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email: profile.email,
    password: profile.password,
    options: {
      emailRedirectTo: profile.emailRedirectTo,
      data: {
        full_name: profile.full_name,
        bio: profile.bio,
        avatar_url: sanitizeAvatarUrlForAuthMetadata(profile.avatar_url),
      },
    },
  });

  if (error) throw error;
  if (!data.user) throw new Error("We couldn’t create your account. Please try again.");

  return {
    profile: mapProfile(data.user),
    needsEmailConfirmation: !data.session,
  };
}

export async function signInToAccount(email: string, password: string) {
  await enforceAuthActionLimit("login");
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error("We couldn’t open your account. Please try again.");

  return mapProfile(data.user);
}

export async function resendSignupConfirmation(email: string) {
  await enforceAuthActionLimit("signup");
  const client = requireSupabase();
  const { error } = await client.auth.resend({
    email,
    type: "signup",
    options: { emailRedirectTo: getAuthCallbackUrl() },
  });
  if (error) throw error;
}

export async function requestPasswordReset(email: string) {
  await enforceAuthActionLimit("password-reset");
  const client = requireSupabase();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: getAuthCallbackUrl(),
  });
  if (error) throw error;
}

export async function getProfile(user?: User) {
  const client = requireSupabase();
  let activeUser = user;

  if (!activeUser) {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    activeUser = data.session?.user;
  }

  if (!activeUser) return null;

  const fallbackProfile = mapProfile(activeUser);
  const { data, error } = await client
    .from("profiles")
    .select("id, email, full_name, bio, avatar_url, created_at")
    .eq("id", activeUser.id)
    .maybeSingle();

  if (error) {
    console.warn("Could not load the profile row; using Supabase Auth profile metadata.", error.message);
    return fallbackProfile;
  }

  return mapProfile(activeUser, data);
}

function getStoredAvatarPath(avatarUrl: string, userId: string) {
  const publicAvatarPathPrefix = "/storage/v1/object/public/avatars/";

  try {
    const pathname = new URL(avatarUrl).pathname;
    if (!pathname.startsWith(publicAvatarPathPrefix)) return null;
    const path = decodeURIComponent(pathname.slice(publicAvatarPathPrefix.length));
    return path.startsWith(`${userId}/`) ? path : null;
  } catch {
    return null;
  }
}

export async function saveAccountName(fullName: string) {
  const client = requireSupabase();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  const user = userData.user;
  if (!user?.email) throw new Error("Sign in to update your account information.");

  const name = fullName.trim();
  if (!name || name.length > 100) {
    throw new Error("Your name must be between 1 and 100 characters.");
  }

  const { error: profileError } = await client.from("profiles").upsert({
    id: user.id,
    email: user.email,
    full_name: name,
  }, { onConflict: "id" });
  if (profileError) throw profileError;

  const { error: metadataError } = await client.auth.updateUser({ data: { full_name: name } });
  return {
    profile: mapProfile(user, {
      id: user.id,
      email: user.email,
      full_name: name,
      created_at: user.created_at,
    }),
    warning: metadataError ? "Your account name was saved, but account metadata could not be synchronized." : "",
  };
}

export async function saveAccountProfile(
  profile: Pick<ProfileRecord, "full_name" | "bio" | "avatar_url">,
  avatarFile?: File,
) {
  const client = requireSupabase();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  const user = userData.user;
  if (!user?.email) throw new Error("Sign in to update your account settings.");

  const fullName = profile.full_name.trim();
  const bio = profile.bio.trim();
  if (!fullName || fullName.length > 100) {
    throw new Error("Your name must be between 1 and 100 characters.");
  }
  if (bio.length > 500) throw new Error("Your bio must be 500 characters or fewer.");

  let avatarUrl = sanitizeAvatarUrlForAuthMetadata(profile.avatar_url);
  let uploadedPath: string | null = null;
  if (avatarFile) {
    const extensions: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = extensions[avatarFile.type];
    if (!extension) throw new Error("Choose a JPG, PNG, or WebP image.");
    if (avatarFile.size > 5 * 1024 * 1024) throw new Error("Profile pictures must be 5 MB or smaller.");

    uploadedPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await client.storage
      .from("avatars")
      .upload(uploadedPath, avatarFile, { contentType: avatarFile.type, cacheControl: "3600" });
    if (uploadError) throw uploadError;
    avatarUrl = client.storage.from("avatars").getPublicUrl(uploadedPath).data.publicUrl;
  }

  const { error: profileError } = await client.from("profiles").upsert({
    id: user.id,
    email: user.email,
    full_name: fullName,
    bio,
    avatar_url: avatarUrl,
  }, { onConflict: "id" });

  if (profileError) {
    if (uploadedPath) {
      const { error: cleanupError } = await client.storage.from("avatars").remove([uploadedPath]);
      if (cleanupError) {
        throw new Error(`${profileError.message} The uploaded picture could not be cleaned up; please contact support.`);
      }
    }
    throw profileError;
  }

  const warnings: string[] = [];
  const { error: metadataError } = await client.auth.updateUser({
    data: { full_name: fullName, bio, avatar_url: sanitizeAvatarUrlForAuthMetadata(avatarUrl) },
  });
  if (metadataError) warnings.push("Your profile was saved, but account metadata could not be synchronized.");

  const previousAvatarPath = getStoredAvatarPath(profile.avatar_url, user.id);
  if (previousAvatarPath && previousAvatarPath !== uploadedPath && previousAvatarPath !== getStoredAvatarPath(avatarUrl, user.id)) {
    const { error: removeError } = await client.storage.from("avatars").remove([previousAvatarPath]);
    if (removeError) warnings.push("Your profile was saved, but the previous picture could not be removed.");
  }

  return {
    profile: mapProfile(user, {
      id: user.id,
      email: user.email,
      full_name: fullName,
      bio,
      avatar_url: avatarUrl,
      created_at: user.created_at,
    }),
    warning: warnings.join(" "),
  };
}

export async function requestAccountEmailChange(email: string) {
  const client = requireSupabase();
  const nextEmail = email.trim();
  if (!nextEmail) throw new Error("Enter an email address.");
  const { error } = await client.auth.updateUser(
    { email: nextEmail },
    { emailRedirectTo: getAuthCallbackUrl() },
  );
  if (error) throw error;
}

export async function changeAccountPassword(currentPassword: string, newPassword: string) {
  await enforceAuthActionLimit("password-reset");
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user?.email) throw new Error("Sign in to update your password.");

  const { error: verificationError } = await client.auth.signInWithPassword({
    email: data.user.email,
    password: currentPassword,
  });
  if (verificationError) throw new Error("Your current password is incorrect.");

  const { error: updateError } = await client.auth.updateUser({ password: newPassword });
  if (updateError) throw updateError;
}

export async function getQuizResults() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("quiz_results")
    .select("id, track, level, score, total_questions, completed_at")
    .order("completed_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as QuizResult[];
}

export async function saveQuizResult(track: Track, level: Level, questionIds: string[]) {
  const response = await postAccountProgress({
    action: "save-quiz-result",
    track,
    level,
    questionIds,
  });
  return response !== null;
}

export async function getChallengeResults() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("challenge_results")
    .select("challenge_id, completed_at")
    .order("completed_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as ChallengeResult[];
}

export async function getSavedItems() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("saved_items")
    .select("item_type, item_id, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as SavedItemRecord[];
}

export async function saveSavedItem(itemType: SavedItemType, itemId: string) {
  const client = requireSupabase();
  const { data, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!data.user) throw new Error("Sign in to save items to your account.");

  const { error } = await client
    .from("saved_items")
    .upsert(
      { user_id: data.user.id, item_type: itemType, item_id: itemId },
      { onConflict: "user_id,item_type,item_id", ignoreDuplicates: true },
    );
  if (error) throw error;
}

export async function removeSavedItem(itemType: SavedItemType, itemId: string) {
  const client = requireSupabase();
  const { data, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!data.user) throw new Error("Sign in to manage items saved to your account.");

  const { error } = await client
    .from("saved_items")
    .delete()
    .eq("user_id", data.user.id)
    .eq("item_type", itemType)
    .eq("item_id", itemId);
  if (error) throw error;
}

export async function getLearningPathProgress() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("learning_path_progress")
    .select("track, milestone_id")
    .eq("completed", true);
  if (error) throw error;
  return (data ?? []) as LearningPathProgressRecord[];
}

export async function saveLearningPathProgress(track: Track, milestoneId: string, completed: boolean) {
  const response = await postAccountProgress({
    action: "set-learning-path-progress",
    track,
    milestoneId,
    completed,
  });
  if (!response) throw new Error("Sign in to see your progress on other devices.");
}

export async function saveChallengeResult(challengeId: string) {
  const response = await postAccountProgress({ action: "save-challenge-result", challengeId });
  return response !== null;
}

export async function signOut() {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}