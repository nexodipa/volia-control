import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

test("el Atlas aparte se compila, incluye las 5 escenas e imágenes y su catálogo público no lleva precios", () => {
  const res = spawnSync(process.execPath, ["scripts/build-atlas.mjs"], { cwd: root, encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const dataPath = join(root, "atlas-aparte", "dist", "data", "hecam-catalogo.json");
  assert.ok(existsSync(dataPath), "falta el catálogo público");
  const data = JSON.parse(readFileSync(dataPath, "utf8"));
  assert.ok(data.items.length > 1000);
  for (const item of data.items) {
    assert.deepEqual(Object.keys(item).filter((k) => !["c", "n", "u", "e"].includes(k)), [], `campos de más en ${item.c}`);
  }
  // El catálogo con precios no debe viajar dentro del Atlas aparte.
  assert.ok(!existsSync(join(root, "atlas-aparte", "dist", "data", "hecam-2026.json")));
  assert.ok(existsSync(join(root, "atlas-aparte", "dist", "index.html")));
  assert.ok(existsSync(join(root, "atlas-aparte", "dist", "manifest.webmanifest")));

  const assets = readdirSync(join(root, "atlas-aparte", "dist", "assets"));
  for (const scenePrefix of [
    "osteo-scene-",
    "osteo-scene-tibia",
    "osteo-scene-femur",
    "osteo-scene-humerus",
    "osteo-scene-clavicle",
    "osteo-scene-ankle",
    "osteo-scene-hand",
    "osteo-scene-hip",
    "volia-portfolio",
  ]) {
    assert.ok(assets.some((f) => f.startsWith(scenePrefix)), `falta ${scenePrefix}`);
  }
  const atlasImgs = readdirSync(join(root, "atlas-aparte", "dist", "atlas"));
  for (const img of [
    "hero-osteosintesis.webp",
    "linea-placas.webp",
    "linea-clavos.webp",
    "linea-miniplacas.webp",
    "linea-protesis-cadera.webp",
    "linea-fijacion-externa.webp",
  ]) {
    assert.ok(atlasImgs.includes(img), `falta imagen ${img}`);
  }
  assert.ok(!atlasImgs.some((f) => f.endsWith(".png")), "no deben quedar PNG obsoletos en atlas/");
});

test("el Worker del Atlas aparte solo sirve archivos estáticos y es independiente de Volia Control", () => {
  const cfg = readFileSync(join(root, "wrangler.atlas.jsonc"), "utf8");
  assert.match(cfg, /"name":\s*"volia-atlas"/);
  assert.match(cfg, /"directory":\s*"\.\/atlas-aparte\/dist"/);
  assert.doesNotMatch(cfg, /d1_databases|r2_buckets|"main"|triggers/);
});
