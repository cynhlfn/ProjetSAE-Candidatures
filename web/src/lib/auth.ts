const TOKEN_KEY = "sae_auth_token";
const COOKIE_NAME = "sae_token";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getAuthToken(): string | null {
  if (!isBrowser()) return null;

  const localToken = window.localStorage.getItem(TOKEN_KEY);
  if (localToken) return localToken;

  const cookieMatch = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${COOKIE_NAME}=`));

  return cookieMatch ? decodeURIComponent(cookieMatch.split("=")[1]) : null;
}

export function setAuthToken(
  token: string,
  maxAgeSeconds = 60 * 60 * 24 * 7,
): void {
  if (!isBrowser()) return;

  window.localStorage.setItem(TOKEN_KEY, token);

  const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

export function clearAuthToken(): void {
  if (!isBrowser()) return;

  window.localStorage.removeItem(TOKEN_KEY);
  document.cookie = `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}
