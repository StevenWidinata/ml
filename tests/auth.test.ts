import { describe, expect, it } from "vitest";
import { hashPassword, verifyLogin } from "../lib/auth/password";
import { SESSION_SECONDS, createSession, isValidSession } from "../lib/auth/session";
import { clearAttempts, lockedFor, recordAttempt } from "../lib/auth/throttle";

const env = { username: "tester", passwordHash: "scrypt:x", secret: "s".repeat(40) };

describe("password", () => {
  it("accepts only the exact username and password", async () => {
    const expected = { username: "tester", passwordHash: await hashPassword("correct horse") };
    expect(expected.passwordHash).not.toContain("$");
    expect(await verifyLogin("tester", "correct horse", expected)).toBe(true);
    expect(await verifyLogin("Tester", "correct horse", expected)).toBe(false);
    expect(await verifyLogin("tester", "correct horsE", expected)).toBe(false);
    expect(await verifyLogin("", "", expected)).toBe(false);
  });
});

describe("session", () => {
  it("accepts its own token and rejects tampering, expiry and changed credentials", () => {
    const token = createSession(env, 1000);
    const [body, signature] = token.split(".");
    const longer = Buffer.from(JSON.stringify({ exp: 9e15 })).toString("base64url");
    expect(isValidSession(token, env, 2000)).toBe(true);
    expect(isValidSession(`${longer}.${signature}`, env, 2000)).toBe(false);
    expect(isValidSession(body, env, 2000)).toBe(false);
    expect(isValidSession(`${token}.x`, env, 2000)).toBe(false);
    expect(isValidSession(undefined, env)).toBe(false);
    expect(isValidSession(token, env, 1000 + SESSION_SECONDS * 1000)).toBe(false);
    expect(isValidSession(token, { ...env, passwordHash: "scrypt:new" }, 2000)).toBe(false);
  });
});

describe("throttle", () => {
  it("locks on the fifth attempt, grows, stays per visitor and clears", () => {
    for (let i = 0; i < 4; i++) recordAttempt("a", 0);
    expect(lockedFor("a", 0)).toBe(0);
    recordAttempt("a", 0);
    expect(lockedFor("a", 0)).toBe(30_000);
    recordAttempt("a", 30_000);
    expect(lockedFor("a", 30_000)).toBe(60_000);
    expect(lockedFor("b", 0)).toBe(0);
    clearAttempts("a");
    expect(lockedFor("a", 0)).toBe(0);
  });
});
