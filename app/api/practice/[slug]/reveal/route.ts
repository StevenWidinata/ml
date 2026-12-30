import { findCase } from "@/content/practice/cases";
import { rivals } from "@/content/practice/rivals";
import { hasSession } from "@/lib/auth/require-session";
import { unseal } from "@/lib/seal";

const MOST = 40;
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** Opens the private scores at the end of a run, together with what the other teams did. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await hasSession())) return reply({ code: "session" }, 401);
  const { slug } = await params;
  if (!findCase(slug)) return reply({ code: "missing" }, 404);
  const text = await request.text();
  if (text.length > 10_000) return reply({ code: "size" }, 413);
  let list: unknown;
  try {
    list = (JSON.parse(text) as { sealed?: unknown } | null)?.sealed;
  } catch {}
  if (!Array.isArray(list) || list.length > MOST) return reply({ code: "failed" }, 400);
  const mine = list.map((s) => unseal(slug, s));
  if (mine.includes(null)) return reply({ code: "seal" }, 422);
  return reply({ mine, rivals: rivals[slug].map((r) => ({ private: r.private, did: r.did })) });
}
