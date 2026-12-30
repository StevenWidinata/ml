import { readFile } from "node:fs/promises";
import path from "node:path";
import { notebooks } from "@/content/playbook/notebooks";
import { hasSession } from "@/lib/auth/require-session";
import { getLang } from "@/lib/i18n/server";
import { toNotebook } from "@/lib/notebook";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await hasSession())) return Response.json({ code: "session" }, { status: 401 });
  const { name } = await params;
  // Checked against a fixed list, so a request can never reach another file.
  const found = notebooks.find((n) => `${n.slug}.ipynb` === name);
  if (!found) return Response.json({ code: "missing" }, { status: 404 });
  const script = await readFile(path.join(process.cwd(), "data", "notebooks", `${found.slug}.py`), "utf8");
  return new Response(JSON.stringify(toNotebook(script, await getLang()), null, 1), {
    headers: { "Content-Type": "application/x-ipynb+json", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "private, no-store" },
  });
}
