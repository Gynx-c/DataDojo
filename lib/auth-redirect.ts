/** Only same-site paths may be used as a post-login destination. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  if (value.startsWith("/login") || value.startsWith("/signup") || value.startsWith("/auth/")) return "/";
  return value;
}

export function loginHref(currentPath: string | null | undefined): string {
  const next = safeNextPath(currentPath);
  return next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`;
}
