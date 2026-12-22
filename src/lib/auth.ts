import crypto from "node:crypto";

export const SESSION_COOKIE_NAME = "saathi_dashboard_session";
export const SESSION_TTL_SECONDS = 12 * 60 * 60;

function configuredPassword(): string | null {
  const password = process.env.DASHBOARD_PASSWORD?.trim();
  return password ? password : null;
}

export function isPasswordConfigured(): boolean {
  return configuredPassword() !== null;
}

function signingKey(password: string): Buffer {
  return crypto.createHash("sha256").update(`saathi-dashboard-session:${password}`).digest();
}

function sign(value: string, password: string): string {
  return crypto.createHmac("sha256", signingKey(password)).update(value).digest("base64url");
}

function safeStringEqual(a: string, b: string): boolean {
  const left = crypto.createHash("sha256").update(a).digest();
  const right = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(left, right);
}

export function verifyPassword(input: string): boolean {
  const password = configuredPassword();
  if (!password) return false;
  return safeStringEqual(input, password);
}

export function createSessionToken(now = Date.now()): string | null {
  const password = configuredPassword();
  if (!password) return null;
  const expiresAt = now + SESSION_TTL_SECONDS * 1000;
  return `${expiresAt}.${sign(String(expiresAt), password)}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): boolean {
  const password = configuredPassword();
  if (!password || !token) return false;
  const index = token.indexOf(".");
  if (index <= 0) return false;
  const expiresRaw = token.slice(0, index);
  const signature = token.slice(index + 1);
  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return false;
  return safeStringEqual(signature, sign(expiresRaw, password));
}

/** Safe post-login redirect target: relative paths only. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
