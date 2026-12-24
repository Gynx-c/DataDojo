import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { mockAuth, mockCreateClient } = vi.hoisted(() => {
  const auth = {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signInWithOAuth: vi.fn(),
    signOut: vi.fn(),
  };
  return {
    mockAuth: auth,
    mockCreateClient: vi.fn(() => ({ auth })),
  };
});

vi.mock("@supabase/supabase-js", () => ({ createClient: mockCreateClient }));

type AuthService = typeof import("@/lib/supabase");
let authService: AuthService;
const testUser = {
  id: "test-user",
  email: "learner@example.invalid",
  user_metadata: { full_name: "Test Learner" },
  created_at: "2026-01-01T00:00:00.000Z",
};

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://datadojo-test.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-only-public-key";
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
  authService = await import("@/lib/supabase");
});

afterAll(() => {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.NEXT_PUBLIC_APP_URL;
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
});

describe("mocked Supabase auth flow", () => {
  it("signs up without contacting a Supabase project", async () => {
    mockAuth.signUp.mockResolvedValue({
      data: { user: testUser, session: null },
      error: null,
    });

    const result = await authService.createAccount({
      email: testUser.email,
      password: "test-password",
      full_name: "Test Learner",
      bio: "",
      avatar_url: "",
      emailRedirectTo: "https://datadojo-test.invalid/auth/callback",
    });

    expect(result.profile.id).toBe(testUser.id);
    expect(result.needsEmailConfirmation).toBe(true);
    expect(mockAuth.signUp).toHaveBeenCalledOnce();
  });

  it("prefers the current origin for auth callbacks and strips data-URL avatars", async () => {
    expect(
      authService.resolveAuthCallbackUrl("https://learn.example", "http://localhost:3000"),
    ).toBe("https://learn.example/auth/callback");
    expect(authService.sanitizeAvatarUrlForAuthMetadata("data:image/png;base64,abc")).toBe("");
    expect(authService.sanitizeAvatarUrlForAuthMetadata("https://cdn.example/avatar.png")).toBe(
      "https://cdn.example/avatar.png",
    );

    mockAuth.signUp.mockResolvedValue({
      data: { user: testUser, session: null },
      error: null,
    });
    await authService.createAccount({
      email: testUser.email,
      password: "test-password",
      full_name: "Test Learner",
      bio: "",
      avatar_url: `data:image/png;base64,${"a".repeat(10000)}`,
      emailRedirectTo: "https://learn.example/auth/callback",
    });
    expect(mockAuth.signUp.mock.calls.at(-1)?.[0].options.data.avatar_url).toBe("");
  });

  it("starts Google and Apple OAuth with the current-origin callback", async () => {
    vi.stubGlobal("window", { location: { origin: "https://learn.example" } });
    mockAuth.signInWithOAuth.mockResolvedValue({
      data: { provider: "google", url: "https://provider.example" },
      error: null,
    });

    await authService.signInWithOAuthProvider("google");
    expect(mockAuth.signInWithOAuth).toHaveBeenLastCalledWith({
      provider: "google",
      options: {
        redirectTo: "https://learn.example/auth/callback",
        queryParams: { prompt: "select_account" },
      },
    });

    await authService.signInWithOAuthProvider("apple");
    expect(mockAuth.signInWithOAuth).toHaveBeenLastCalledWith({
      provider: "apple",
      options: {
        redirectTo: "https://learn.example/auth/callback",
        scopes: "name email",
      },
    });
  });

  it("signs in and maps the returned profile", async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      data: { user: testUser, session: { access_token: "mock-access-token" } },
      error: null,
    });

    await expect(authService.signInToAccount(testUser.email, "test-password")).resolves.toMatchObject({
      id: testUser.id,
      email: testUser.email,
      full_name: "Test Learner",
    });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledOnce();
  });

  it("signs out the current mocked session", async () => {
    mockAuth.signOut.mockResolvedValue({ error: null });

    await expect(authService.signOut()).resolves.toBeUndefined();
    expect(mockAuth.signOut).toHaveBeenCalledOnce();
  });
});
