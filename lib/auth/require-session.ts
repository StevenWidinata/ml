import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, isValidSession } from "./session";

/** Every gated page, action and route checks this itself; the proxy is only the first gate. */
export async function hasSession() {
  return isValidSession((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function requireSession() {
  if (!(await hasSession())) redirect("/login");
}
