import type { Metadata } from "next";
import { LampLogin } from "@/components/lamp-login/lamp-login";
import { getLang } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  return <LampLogin lang={await getLang()} />;
}
