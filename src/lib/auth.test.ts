import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SESSION_TTL_SECONDS,
  createSessionToken,
  isPasswordConfigured,
  safeNextPath,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";

describe("dashboard password auth", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("denies access when DASHBOARD_PASSWORD is unset", () => {
    vi.stubEnv("DASHBOARD_PASSWORD", "");
    expect(isPasswordConfigured()).toBe(false);
    expect(verifyPassword("anything")).toBe(false);
    expect(createSessionToken()).toBeNull();
    expect(verifySessionToken("anything")).toBe(false);
  });

  it("accepts only the configured password and rejects tampered or expired tokens", () => {
    vi.stubEnv("DASHBOARD_PASSWORD", "correct horse battery staple");
    expect(isPasswordConfigured()).toBe(true);
    expect(verifyPassword("correct horse battery staple")).toBe(true);
    expect(verifyPassword("wrong")).toBe(false);

    const now = 1_700_000_000_000;
    const token = createSessionToken(now);
    expect(token).toBeTruthy();
    expect(verifySessionToken(token, now)).toBe(true);
    expect(verifySessionToken(`${token}x`, now)).toBe(false);
    expect(verifySessionToken(token, now + SESSION_TTL_SECONDS * 1000 + 1)).toBe(false);
  });

  it("only allows relative post-login redirects", () => {
    expect(safeNextPath("/history?page=2")).toBe("/history?page=2");
    expect(safeNextPath("https://evil.example")).toBe("/");
    expect(safeNextPath("//evil.example")).toBe("/");
    expect(safeNextPath(null)).toBe("/");
  });
});
