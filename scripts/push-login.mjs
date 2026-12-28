// Copies the login from .env.local to the linked Vercel project, without printing it.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const values = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((line) => line.includes("="))
    .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
);
for (const name of ["APP_USERNAME", "APP_PASSWORD_HASH", "SESSION_SECRET"]) {
  if (!values[name]) throw new Error(`${name} is missing. Run: npm run login:set`);
  const result = spawnSync(`vercel env add ${name} production --force --sensitive`, {
    input: values[name],
    shell: true,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    console.error(result.stderr);
    process.exit(1);
  }
  console.log(`${name} saved to Vercel`);
}
console.log("Deploying...");
const deploy = spawnSync("vercel deploy --prod --yes", { shell: true, stdio: "inherit" });
process.exit(deploy.status ?? 1);
