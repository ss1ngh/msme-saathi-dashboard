import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/login/route";

function loginRequest(password: unknown) {
  return new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

describe("dashboard login route", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("denies login when DASHBOARD_PASSWORD is unset", async () => {
    vi.stubEnv("DASHBOARD_PASSWORD", "");
    const response = await POST(loginRequest("anything"));
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("rejects a wrong password and sets an HttpOnly cookie for the right one", async () => {
    vi.stubEnv("DASHBOARD_PASSWORD", "secret-pass");
    const wrong = await POST(loginRequest("nope"));
    expect(wrong.status).toBe(401);
    expect(wrong.headers.get("set-cookie")).toBeNull();

    const ok = await POST(loginRequest("secret-pass"));
    expect(ok.status).toBe(200);
    const cookie = ok.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("saathi_dashboard_session=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=lax");
  });
});
