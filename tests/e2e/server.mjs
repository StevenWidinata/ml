// Starts the production build with a throwaway login, so tests never use the real one.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { hashPassword } from "../../lib/auth/password.ts";

const env = {
  ...process.env,
  APP_USERNAME: "tester",
  APP_PASSWORD_HASH: await hashPassword("throwaway-pass"),
  SESSION_SECRET: randomBytes(32).toString("hex"),
};
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3210"], { env, stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill());
child.on("exit", (code) => process.exit(code ?? 0));
