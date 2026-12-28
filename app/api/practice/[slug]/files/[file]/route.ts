import { hasSession } from "@/lib/auth/require-session";
import { practiceFile } from "@/lib/practice";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  if (!(await hasSession())) return Response.json({ code: "session" }, { status: 401 });
  const { slug, file } = await params;
  const body = await practiceFile(slug, file);
  if (body === null) return Response.json({ code: "missing" }, { status: 404 });
  return new Response(body, {
    headers: {
      "Content-Type": file.endsWith(".csv") ? "text/csv; charset=utf-8" : "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-${file}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
