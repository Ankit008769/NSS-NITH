import { gzipSync } from "node:zlib";
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

/**
 * Route-level bundle budget.
 *
 * Numbers are gzipped, because that is what actually crosses the wire. The
 * baselines below were measured on 3 August 2026 with headroom added — they are
 * a ratchet against regression, not an aspiration. If a change pushes past one,
 * the right response is usually to ask why, not to raise the number.
 *
 * Context: this site is read on cheap phones over campus Wi-Fi and rural mobile
 * data. A megabyte of JavaScript is a page nobody in Hamirpur waits for.
 */

const BUDGETS = {
  /** All client chunks together, gzipped. Measured 300 KB. */
  totalJsKb: 340,
  /** The single largest chunk, gzipped. Measured 69 KB. */
  largestChunkKb: 85,
  /** Font files on disk. Measured 903 KB across 17 files. */
  fontsKb: 1000,
  /** CSS, gzipped. */
  cssKb: 40,
};

const kb = (bytes: number) => bytes / 1024;

async function gzippedSize(path: string): Promise<number> {
  return gzipSync(await readFile(path)).byteLength;
}

async function filesIn(dir: string, ext: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { withFileTypes: true, recursive: true });
    return entries
      .filter((e) => e.isFile() && e.name.endsWith(ext))
      .map((e) => join(e.parentPath, e.name));
  } catch {
    return [];
  }
}

async function main(): Promise<void> {
  const staticDir = join(process.cwd(), ".next", "static");

  try {
    await stat(staticDir);
  } catch {
    throw new Error("No build found. Run `pnpm build` first.");
  }

  const jsFiles = await filesIn(join(staticDir, "chunks"), ".js");
  const cssFiles = await filesIn(staticDir, ".css");
  const fontFiles = await filesIn(join(staticDir, "media"), ".woff2");

  const jsSizes = await Promise.all(jsFiles.map(gzippedSize));
  const cssSizes = await Promise.all(cssFiles.map(gzippedSize));
  const fontSizes = await Promise.all(
    fontFiles.map(async (f) => (await stat(f)).size),
  );

  const measured = {
    totalJsKb: kb(jsSizes.reduce((a, b) => a + b, 0)),
    largestChunkKb: kb(Math.max(0, ...jsSizes)),
    fontsKb: kb(fontSizes.reduce((a, b) => a + b, 0)),
    cssKb: kb(cssSizes.reduce((a, b) => a + b, 0)),
  };

  const labels: Record<keyof typeof BUDGETS, string> = {
    totalJsKb: `client JS, gzipped (${jsFiles.length} chunks)`,
    largestChunkKb: "largest single chunk, gzipped",
    fontsKb: `fonts on disk (${fontFiles.length} files)`,
    cssKb: `CSS, gzipped (${cssFiles.length} files)`,
  };

  let failed = 0;
  console.log("Bundle budget\n");

  for (const key of Object.keys(BUDGETS) as (keyof typeof BUDGETS)[]) {
    const actual = measured[key];
    const budget = BUDGETS[key];
    const ok = actual <= budget;
    if (!ok) failed += 1;
    const headroom = (((budget - actual) / budget) * 100).toFixed(0);
    console.log(
      `  ${ok ? "PASS" : "FAIL"}  ${actual.toFixed(1).padStart(7)} KB / ` +
        `${String(budget).padStart(4)} KB  ${labels[key]}` +
        (ok ? `  (${headroom}% headroom)` : ""),
    );
  }

  console.log(
    failed === 0
      ? "\nAll budgets met."
      : `\n${failed} budget${failed === 1 ? "" : "s"} exceeded.`,
  );
  if (failed > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
