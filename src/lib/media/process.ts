import "server-only";

import sharp, { type Metadata } from "sharp";

/**
 * Image processing.
 *
 * Uploads are re-encoded rather than stored as received. That is deliberate:
 * re-encoding strips EXIF (which routinely carries GPS coordinates — a real
 * privacy problem for photographs of volunteers in villages), normalises
 * orientation, and guarantees the bytes we serve are an image rather than
 * something that merely claimed to be one.
 */

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_DIMENSION = 2400;

/**
 * SVG is not accepted. It is a document format that can carry script, and an
 * uploaded SVG served from our own origin is stored XSS.
 */
export const ACCEPTED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/tiff",
]);

export type ProcessedImage = {
  avif: Buffer;
  webp: Buffer;
  width: number;
  height: number;
};

/**
 * An image problem worth showing to the person uploading.
 *
 * Everything else — decoder internals, buffer errors, libvips messages — is
 * logged and replaced with a generic line. "Input buffer has corrupt header:
 * svgload_buffer: bad dimensions" tells an editor nothing and tells an attacker
 * which library and code path they reached.
 */
export class ImageRejected extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageRejected";
  }
}

/**
 * Sniffs the real format from the bytes rather than trusting the browser's
 * Content-Type, then re-encodes to AVIF and WebP.
 */
export async function processImage(input: Buffer): Promise<ProcessedImage> {
  let meta;
  try {
    meta = await sharp(input, { failOn: "error" }).metadata();
  } catch (error) {
    // A file sharp cannot even open. Log the real reason, tell the user
    // something they can act on.
    console.error("[media] could not read upload", error);
    throw new ImageRejected(
      "That file could not be read as an image. Use JPEG, PNG, WebP or AVIF.",
    );
  }

  if (!meta.format || !ACCEPTED_MIME.has(`image/${meta.format}`)) {
    throw new ImageRejected(
      "That file is not an image we can accept. Use JPEG, PNG, WebP or AVIF.",
    );
  }
  if (!meta.width || !meta.height) {
    throw new ImageRejected("That image appears to be corrupt.");
  }

  const base = sharp(input, { failOn: "error" })
    // Applies the EXIF orientation, then drops the metadata entirely.
    .rotate()
    .resize({
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    });

  let avif: Buffer;
  let webp: Buffer;
  let resized: Metadata;
  try {
    [avif, webp, resized] = await Promise.all([
      base.clone().avif({ quality: 55 }).toBuffer(),
      base.clone().webp({ quality: 78 }).toBuffer(),
      base.clone().metadata(),
    ]);
  } catch (error) {
    console.error("[media] re-encode failed", error);
    throw new ImageRejected("That image could not be processed. Try a different file.");
  }

  return {
    avif,
    webp,
    width: resized.width ?? meta.width,
    height: resized.height ?? meta.height,
  };
}
