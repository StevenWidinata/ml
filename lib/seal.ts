import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

/** Hides a private score inside a text only this server can open, so the browser can keep it until the run ends. */
const key = (secret = process.env.SESSION_SECRET) => {
  if (!secret || secret.length < 32) throw new Error("Login is not configured. Run: npm run login:set");
  return createHmac("sha256", secret).update("ml:private-score").digest();
};

/** The case name is checked on opening, so a sealed score cannot be moved to another case. */
export function seal(slug: string, value: number, secret?: string) {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key(secret), iv).setAAD(Buffer.from(slug));
  const body = Buffer.alloc(8);
  body.writeDoubleBE(value);
  return Buffer.concat([iv, cipher.update(body), cipher.final(), cipher.getAuthTag()]).toString("base64url");
}

export function unseal(slug: string, sealed: unknown, secret?: string): number | null {
  if (typeof sealed !== "string" || sealed.length !== 48) return null;
  const raw = Buffer.from(sealed, "base64url");
  if (raw.length !== 36) return null;
  try {
    const open = createDecipheriv("aes-256-gcm", key(secret), raw.subarray(0, 12), { authTagLength: 16 }).setAAD(Buffer.from(slug)).setAuthTag(raw.subarray(20));
    return Buffer.concat([open.update(raw.subarray(12, 20)), open.final()]).readDoubleBE();
  } catch {
    return null;
  }
}
