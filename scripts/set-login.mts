// Writes the login to .env.local (gitignored). Only a hash of the password is stored.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { hashPassword } from "../lib/auth/password.ts";

const input = createInterface({ input: process.stdin, output: process.stdout });
const lines = input[Symbol.asyncIterator]();
process.stdout.write("Username: ");
const username = ((await lines.next()).value ?? "").trim();
process.stdout.write("Password (shown while typing): ");
const password = (await lines.next()).value ?? "";
input.close();
if (!/^[\w.@-]+$/.test(username) || password.length < 8) {
  console.error("\nUse letters, numbers and . _ - @ in the username, and 8 or more characters in the password.");
  process.exit(1);
}

const file = ".env.local";
const ours = /^(APP_USERNAME|APP_PASSWORD_HASH|SESSION_SECRET)=/;
const kept = existsSync(file)
  ? readFileSync(file, "utf8").split(/\r?\n/).filter((line) => line && !ours.test(line))
  : [];
writeFileSync(
  file,
  [
    ...kept,
    `APP_USERNAME=${username}`,
    `APP_PASSWORD_HASH=${await hashPassword(password)}`,
    `SESSION_SECRET=${randomBytes(32).toString("base64url")}`,
    "",
  ].join("\n"),
);
console.log("\nSaved to .env.local");
