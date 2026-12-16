import { describe, expect, it } from "vitest";
import { NextResponse } from "next/server";
import { loginSchema, registerSchema } from "../../src/modules/auth/schemas/auth-schemas";
import { setSessionCookie } from "../../src/lib/auth/session";
import { getSafeLoginRedirect } from "../../src/lib/auth/redirect";

describe("authentication input schemas", () => {
  it("accepts a valid registration payload", () => {
    const result = registerSchema.safeParse({
      name: "Aarav Sharma",
      email: "aarav@example.com",
      password: "secure-password",
    });

    expect(result.success).toBe(true);
  });

  it("rejects short passwords", () => {
    const result = registerSchema.safeParse({
      name: "Aarav Sharma",
      email: "aarav@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });

  it("normalizes whitespace around login email input", () => {
    const result = loginSchema.parse({ email: "  aarav@example.com ", password: "secure-password" });

    expect(result.email).toBe("aarav@example.com");
  });

  it("adds an HTTP-only session cookie to the auth response", () => {
    const response = NextResponse.json({ success: true });
    setSessionCookie(response, "session-token", new Date("2030-01-01T00:00:00.000Z"));

    expect(response.headers.get("set-cookie")).toContain("mmm_session=session-token");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
  });

  it("accepts safe internal login redirects", () => {
    expect(getSafeLoginRedirect("/dashboard/events?filter=upcoming")).toBe("/dashboard/events?filter=upcoming");
  });

  it("rejects external and backslash-normalized login redirects", () => {
    expect(getSafeLoginRedirect("//evil.com")).toBeUndefined();
    expect(getSafeLoginRedirect("/\\evil.com")).toBeUndefined();
    expect(getSafeLoginRedirect("/%5Cevil.com")).toBeUndefined();
    expect(getSafeLoginRedirect("https://evil.com")).toBeUndefined();
  });
});
