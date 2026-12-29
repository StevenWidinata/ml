import { hasSession } from "@/lib/auth/require-session";
import { practiceFile } from "@/lib/practice";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  if (!(await hasSession())) return Response.json({ code: "session" }, { status: 401 });
  const { slug, file } = await params;
  const body = await practiceFile(slug, file);
  if (body === null) return Response.json({ code: "missing" }, { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": file.endsWith(".npz") ? "application/octet-stream" : file.endsWith(".csv") ? "text/csv; charset=utf-8" : "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-${file}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
