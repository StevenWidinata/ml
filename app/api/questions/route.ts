import { toPlay } from "@/content/quiz";
import { hasSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";

const MOST = 20;

/** The questions a browser wants to see again. Only the browser knows which ones were missed. */
export async function GET(request: Request) {
  if (!(await hasSession())) return Response.json({ code: "session" }, { status: 401 });
  const ids = [...new Set((new URL(request.url).searchParams.get("ids") ?? "").slice(0, 2000).split(","))].slice(0, MOST);
  const lang = await getLang();
  // Unknown ids are left out, so an old saved answer can never break the page.
  return Response.json(ids.flatMap((id) => toPlay(id, lang) ?? []), { headers: { "Cache-Control": "private, no-store" } });
}
