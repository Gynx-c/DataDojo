const PENDING_SIGNUP_EMAIL_KEY = "datadojo-pending-signup-email";
const PENDING_EMAIL_CHANGE_KEY = "datadojo-pending-email-change";

export function getPendingSignupEmail() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(PENDING_SIGNUP_EMAIL_KEY);
}

export function savePendingSignupEmail(email: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PENDING_SIGNUP_EMAIL_KEY, email.trim());
}

export function clearPendingSignupEmail() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PENDING_SIGNUP_EMAIL_KEY);
}

export function getPendingEmailChange() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(PENDING_EMAIL_CHANGE_KEY);
}

export function savePendingEmailChange(email: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PENDING_EMAIL_CHANGE_KEY, email.trim());
}

export function clearPendingEmailChange() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PENDING_EMAIL_CHANGE_KEY);
}
