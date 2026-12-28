import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "ml_session";
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

type AuthEnv = { username: string; passwordHash: string; secret: string };

export function authEnv(): AuthEnv {
  const username = process.env.APP_USERNAME;
  const passwordHash = process.env.APP_PASSWORD_HASH;
  const secret = process.env.SESSION_SECRET;
  if (!username || !passwordHash || !secret || secret.length < 32) {
    throw new Error("Login is not configured. Run: npm run login:set");
  }
  return { username, passwordHash, secret };
}

// The credentials are part of the key, so changing them signs out every device.
function sign(body: string, env: AuthEnv) {
  const key = createHmac("sha256", env.secret).update(`${env.username}\n${env.passwordHash}`).digest();
  return createHmac("sha256", key).update(body).digest();
}

export function createSession(env = authEnv(), now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ exp: now + SESSION_SECONDS * 1000 })).toString("base64url");
  return `${body}.${sign(body, env).toString("base64url")}`;
}

export function isValidSession(token: string | undefined, env = authEnv(), now = Date.now()) {
  if (!token || token.length > 512) return false;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return false;
  const actual = Buffer.from(signature, "base64url");
  const expected = sign(body, env);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return typeof exp === "number" && exp > now;
  } catch {
    return false;
  }
}
