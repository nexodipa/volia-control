import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;

test("el Atlas aparte se compila y su catálogo público no lleva precios, cantidades ni contratistas", () => {
  const res = spawnSync(process.execPath, ["scripts/build-atlas.mjs"], { cwd: root, encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const dataPath = `${root}atlas-aparte/dist/data/hecam-catalogo.json`;
  assert.ok(existsSync(dataPath), "falta el catálogo público");
  const data = JSON.parse(readFileSync(dataPath, "utf8"));
  assert.ok(data.items.length > 1000);
  for (const item of data.items) {
    assert.deepEqual(Object.keys(item).filter((k) => !["c", "n", "u", "e"].includes(k)), [], `campos de más en ${item.c}`);
  }
  // El catálogo con precios no debe viajar dentro del Atlas aparte.
  assert.ok(!existsSync(`${root}atlas-aparte/dist/data/hecam-2026.json`));
  assert.ok(existsSync(`${root}atlas-aparte/dist/index.html`));
  assert.ok(existsSync(`${root}atlas-aparte/dist/manifest.webmanifest`));
  const payload = readFileSync(`${root}atlas-aparte/dist/atlas-precache.js`, "utf8");
  const precache = JSON.parse(payload.match(/^self\.ATLAS_PRECACHE = (.+);\s*$/)[1]);
  assert.match(precache.release, /^[a-f0-9]{16}$/);
  assert.ok(precache.files.includes("/"));
  assert.ok(precache.files.includes("/data/hecam-catalogo.json"));
  assert.ok(precache.files.some((f) => /^\/assets\/.*\.js$/.test(f)));
  assert.ok(precache.files.some((f) => /^\/assets\/.*\.css$/.test(f)));
  assert.ok(!precache.files.some((f) => /hecam-2026|osteo-scene|three\.module/.test(f)), "no precargar precios ni escenas 3D");
  for (const file of precache.files.filter((x) => x !== "/")) assert.ok(existsSync(`${root}atlas-aparte/dist${file}`), file);
  assert.ok(readdirSync(`${root}atlas-aparte/dist/assets`).some((f) => /^osteo-scene-femur/.test(f)), "falta la escena del fémur");
});

test("el Worker del Atlas aparte solo sirve archivos estáticos y es independiente de Volia Control", () => {
  const cfg = readFileSync(`${root}wrangler.atlas.jsonc`, "utf8");
  assert.match(cfg, /"name":\s*"volia-atlas"/);
  assert.match(cfg, /"directory":\s*"\.\/atlas-aparte\/dist"/);
  assert.doesNotMatch(cfg, /d1_databases|r2_buckets|"main"|triggers/);
});
