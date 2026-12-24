export const SUPPORT_EMAIL = "support.datadojo@gmail.com";

export function supportMailto(subject?: string, body?: string) {
  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${SUPPORT_EMAIL}${params.length ? `?${params.join("&")}` : ""}`;
}

export const ACCOUNT_DELETION_MAILTO = supportMailto(
  "Account deletion request",
  "Hello DataDojo Support,\n\nPlease delete my DataDojo account and associated account data.\n\nAccount email: \n\nI understand you may need to verify that I own this account before deletion.",
);
