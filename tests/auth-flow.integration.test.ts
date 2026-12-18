import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { mockAuth, mockCreateClient } = vi.hoisted(() => {
  const auth = {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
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
  authService = await import("@/lib/supabase");
});

afterAll(() => {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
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
