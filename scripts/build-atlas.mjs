// Compila el Atlas aparte (atlas-aparte/dist). Prepara tres cosas antes de llamar a Vite:
//  1. los estilos del atlas, tomados de app/globals.css (así hay una sola fuente de verdad);
//  2. una copia del catálogo HECAM SIN precios, cantidades, presupuestos ni contratistas;
//  3. los íconos y la fuente que ya usa Volia Control.
// Uso: node scripts/build-atlas.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const root = resolve(import.meta.dirname, "..");
const app = join(root, "atlas-aparte");
const fail = (m) => { console.error(`\n✖ ${m}`); process.exit(1); };

// 1. Estilos del atlas: desde el comentario de encabezado hasta el final de globals.css.
const css = readFileSync(join(root, "app", "globals.css"), "utf8");
const marker = "/* ---------- Atlas de osteosíntesis ---------- */";
const at = css.indexOf(marker);
if (at < 0) fail("No se encontró el bloque de estilos del atlas en app/globals.css.");
writeFileSync(join(app, "src", "atlas.generated.css"), `${css.slice(at)}\n`);

// 2. Catálogo público: solo código, nombre, presentación y especialidad (el atlas la usa para elegir los ítems de Traumatología).
const hecam = JSON.parse(readFileSync(join(root, "public", "data", "hecam-2026.json"), "utf8"));
const items = hecam.items.map((i) => ({ c: i.c, n: i.n, ...(i.u ? { u: i.u } : {}), ...(i.e ? { e: i.e } : {}) }));
const outData = join(app, "public", "data");
mkdirSync(outData, { recursive: true });
writeFileSync(join(outData, "hecam-catalogo.json"), JSON.stringify({ fuente: hecam.fuente, items }));
const sensible = /"(pur|prt|pua|q|cm|g)":/;
if (sensible.test(readFileSync(join(outData, "hecam-catalogo.json"), "utf8"))) fail("El catálogo público conserva campos con precios o contratistas.");

// 3. Íconos y fuente.
mkdirSync(join(app, "public", "fonts"), { recursive: true });
for (const f of ["app-icon-192.png", "app-icon-512.png", "app-icon-maskable-512.png", "app-icon.svg", "apple-touch-icon.png", "favicon.svg"]) {
  copyFileSync(join(root, "public", f), join(app, "public", f));
}
const font = "figtree-latin-wght-normal.woff2";
if (existsSync(join(root, "public", "fonts", font))) copyFileSync(join(root, "public", "fonts", font), join(app, "public", "fonts", font));

// 4. Vite.
const isWin = process.platform === "win32";
const res = spawnSync(isWin ? "npx.cmd" : "npx", ["vite", "build", "--config", join(app, "vite.config.ts")], { cwd: root, stdio: "inherit", shell: isWin });
if (res.status !== 0) fail("Falló la compilación del Atlas.");
// 5. Guardar en la primera visita los recursos necesarios para arrancar sin conexión.
// La escena 3D sigue siendo opcional y se descarga bajo demanda.
const dist = join(app, "dist");
const html = readFileSync(join(dist, "index.html"), "utf8");
const staticAssets = Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g), (m) => m[1]);
if (!staticAssets.some((url) => url.endsWith(".js")) || !staticAssets.some((url) => url.endsWith(".css"))) {
  fail("No se encontraron los recursos de entrada del Atlas.");
}
const files = [...new Set(["/", "/index.html", "/manifest.webmanifest", "/favicon.svg", "/app-icon-192.png", "/app-icon-512.png", "/app-icon-maskable-512.png", "/apple-touch-icon.png", "/data/hecam-catalogo.json", ...staticAssets])];
const localPath = (url) => join(dist, url === "/" ? "index.html" : url.slice(1));
const fontUrl = "/fonts/figtree-latin-wght-normal.woff2";
if (existsSync(localPath(fontUrl))) files.push(fontUrl);
const rev = createHash("sha256");
for (const url of [...files, "/service-worker.js"]) rev.update(url).update(readFileSync(localPath(url)));
writeFileSync(join(dist, "atlas-precache.js"), `self.ATLAS_PRECACHE = ${JSON.stringify({ release: rev.digest("hex").slice(0, 16), files })};\n`);
console.log(`\n✔ Atlas compilado en ${join(app, "dist")} (${items.length} ítems en el catálogo público, sin precios).`);
