import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

test("la versión Windows tiene lanzador C#, instalador/desinstalador y script de empaquetado sin precios", () => {
  const cs = readFileSync(join(root, "atlas-windows", "Program.cs"), "utf8");
  const installPs = readFileSync(join(root, "atlas-windows", "install.ps1"), "utf8");
  const uninstallPs = readFileSync(join(root, "atlas-windows", "uninstall.ps1"), "utf8");
  const buildScript = readFileSync(join(root, "scripts", "build-atlas-windows.mjs"), "utf8");

  assert.match(cs, /LocalStaticServer/);
  assert.match(cs, /--smoke-test/);
  assert.match(cs, /hecam-catalogo\.json/);
  assert.doesNotMatch(cs, /hecam-2026\.json/);

  assert.match(installPs, /VoliaAtlasOsteosintesis/);
  assert.match(installPs, /WScript\.Shell/);
  assert.match(uninstallPs, /VoliaAtlasOsteosintesis/);

  assert.match(buildScript, /build-atlas\.mjs/);
  assert.match(buildScript, /hecam-2026\.json/);
  assert.ok(existsSync(join(root, "public", "app-icon-512.png")));
});
