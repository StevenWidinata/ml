import { cookies } from "next/headers";
import { LANG_COOKIE, type Lang } from ".";

export async function getLang(): Promise<Lang> {
  return (await cookies()).get(LANG_COOKIE)?.value === "id" ? "id" : "en";
}
