import { serveImage } from "@/lib/services/image-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ filename: string }> };

async function respond(context: Context, head: boolean) {
  const { filename } = await context.params;
  try {
    return await serveImage(filename, head);
  } catch (error) {
    console.error("Image delivery failed", { code: error && typeof error === "object" && "code" in error ? error.code : "UNKNOWN" });
    return new Response(null, { status: 503 });
  }
}

export function GET(_request: Request, context: Context) { return respond(context, false); }
export function HEAD(_request: Request, context: Context) { return respond(context, true); }
