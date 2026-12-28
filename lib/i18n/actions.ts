"use server";

import { cookies } from "next/headers";
import { LANGS, LANG_COOKIE, type Lang } from ".";

export async function setLang(form: FormData) {
  const lang = form.get("lang");
  if (!LANGS.includes(lang as Lang)) return;
  (await cookies()).set(LANG_COOKIE, lang as Lang, { path: "/", maxAge: 31536000, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
}
