import { getStorage } from "@/lib/media/storage";

/**
 * Serves uploaded media.
 *
 * Uploads live outside `public/`, so they are served here instead of statically.
 * That keeps a single code path across hosting choices and leaves room for
 * access control later (draft galleries, for instance) without moving files.
 */
export async function GET(
  _request: Request,
  context: RouteContext<"/media/[...path]">,
): Promise<Response> {
  const { path } = await context.params;
  const key = path.join("/");

  const ext = key.split(".").pop()?.toLowerCase();
  const contentType =
    ext === "avif"
      ? "image/avif"
      : ext === "webp"
        ? "image/webp"
        : ext === "jpg" || ext === "jpeg"
          ? "image/jpeg"
          : ext === "png"
            ? "image/png"
            : ext === "pdf"
              ? "application/pdf"
              : null;

  // Only formats we ourselves write are servable. Anything else is not ours.
  if (!contentType) return new Response("Not found", { status: 404 });

  try {
    const body = await getStorage().read(key);
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": contentType,
        // Content is immutable: a new upload gets a new UUID key.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // A PDF is an active-content format. Serving it from our own origin
        // means a malicious one could script against the site, so it is handed
        // over as a download and sandboxed rather than rendered in place.
        ...(contentType === "application/pdf"
          ? {
              "Content-Disposition": "attachment",
              "Content-Security-Policy": "sandbox; default-src 'none'",
            }
          : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
