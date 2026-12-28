"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { verifyLogin } from "@/lib/auth/password";
import { SESSION_COOKIE, SESSION_SECONDS, authEnv, createSession } from "@/lib/auth/session";
import { clearAttempts, lockedFor, recordAttempt } from "@/lib/auth/throttle";

export type SignInResult = { status: "ok" } | { status: "rejected" } | { status: "locked"; seconds: number };

async function visitor() {
  // Vercel sets this header itself, so a visitor cannot forge it there.
  const list = (await headers()).get("x-vercel-forwarded-for");
  return list?.split(",")[0].trim() || "local";
}

export async function signIn(username: unknown, password: unknown): Promise<SignInResult> {
  const key = await visitor();
  const wait = lockedFor(key);
  if (wait > 0) return { status: "locked", seconds: Math.ceil(wait / 1000) };

  recordAttempt(key);
  const valid =
    typeof username === "string" &&
    typeof password === "string" &&
    username.length <= 200 &&
    password.length <= 200 &&
    (await verifyLogin(username, password, authEnv()));
  if (!valid) return { status: "rejected" };

  clearAttempts(key);
  (await cookies()).set(SESSION_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return { status: "ok" };
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
