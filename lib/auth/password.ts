import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 2 ** 15;
const R = 8;
const P = 1;
const KEY_LENGTH = 32;
const MAX_MEMORY = 64 * 1024 * 1024;

function derive(password: string, salt: Buffer, n: number, r: number, p: number) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, { N: n, r, p, maxmem: MAX_MEMORY }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

/** Format: scrypt:N:r:p:salt:key (base64url). No "$", which dotenv would expand. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, R, P);
  return ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join(":");
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, n, r, p, salt, key] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !key) throw new Error("APP_PASSWORD_HASH is malformed");
  const expected = Buffer.from(key, "base64url");
  const actual = await derive(password, Buffer.from(salt, "base64url"), +n, +r, +p);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function sameText(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** Always does the slow password check, so timing never reveals a correct username. */
export async function verifyLogin(
  username: string,
  password: string,
  expected: { username: string; passwordHash: string },
) {
  const passwordOk = await verifyPassword(password, expected.passwordHash);
  const usernameOk = sameText(username, expected.username);
  return passwordOk && usernameOk;
}
