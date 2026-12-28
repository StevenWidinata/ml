import { hasSession } from "@/lib/auth/require-session";
import { MAX_BYTES, scoreSubmission } from "@/lib/practice";

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await hasSession())) return reply({ code: "session" }, 401);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return reply({ code: "size" }, 413);
  const csv = await request.text();
  if (csv.length > MAX_BYTES) return reply({ code: "size" }, 413);
  const result = await scoreSubmission((await params).slug, csv);
  if (!result) return reply({ code: "missing" }, 404);
  return reply(result, "code" in result ? 422 : 200);
}
