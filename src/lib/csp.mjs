import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const GOOGLE_ANALYTICS = "https://*.google-analytics.com https://*.googletagmanager.com";
const DATA_BLOCK = /type="application\/(ld\+)?json"/;

function policy(html) {
  const hashes = new Set();
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attributes) || DATA_BLOCK.test(attributes)) continue;
    hashes.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  }
  return [
    "default-src 'self'",
    `script-src 'self' https://*.googletagmanager.com ${[...hashes].join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' ${GOOGLE_ANALYTICS}`,
    `connect-src 'self' https://api.web3forms.com ${GOOGLE_ANALYTICS} https://*.analytics.google.com`,
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join("; ");
}

/**
 * Writes the CSP of every built page. Astro's own `security.csp` leaves out
 * `is:inline` scripts, which would block the theme and the cookie banner.
 */
export default function csp() {
  return {
    name: "csp",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        const paginas = (await readdir(raiz, { recursive: true })).filter((f) => f.endsWith(".html"));
        for (const pagina of paginas) {
          const ruta = join(raiz, pagina);
          const html = await readFile(ruta, "utf8");
          const partes = html.split(/(<meta charset="utf-8"\s*\/?>)/i);
          if (partes.length !== 3) throw new Error(`${pagina}: expected one <meta charset>`);
          const [inicio, charset, resto] = partes;
          const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(html)}">`;
          await writeFile(ruta, inicio + charset + meta + resto);
        }
        logger.info(`policy written to ${paginas.length} pages`);
      },
    },
  };
}
