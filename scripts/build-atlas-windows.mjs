// Compila e empaqueta el Atlas de osteosíntesis como aplicación de escritorio Windows offline.
// Uso: node scripts/build-atlas-windows.mjs [--install]
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import JSZip from "jszip";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const winDir = join(root, "atlas-windows");
const outDir = join(winDir, "out");
const bundleDir = join(outDir, "bundle");
const distDir = join(root, "atlas-aparte", "dist");
const fail = (m) => { console.error(`\n✖ ${m}`); process.exit(1); };

const shouldInstall = process.argv.includes("--install");

// Leer versión común desde atlas-android/app/build.gradle para alinear Android y Windows.
const gradleCfg = readFileSync(join(root, "atlas-android", "app", "build.gradle"), "utf8");
const verMatch = gradleCfg.match(/versionName\s*=\s*"([^"]+)"/);
const versionName = verMatch ? verMatch[1] : "1.7.0";

// 1. Compilar web estática del Atlas (sin precios ni datos sensibles).
console.log("1/5 Compilando Atlas estático...");
const buildWeb = spawnSync(process.execPath, [join(root, "scripts", "build-atlas.mjs")], { cwd: root, stdio: "inherit" });
if (buildWeb.status !== 0 || !existsSync(join(distDir, "index.html"))) fail("Falló la compilación web del Atlas.");

// Limpiar bundle anterior.
rmSync(bundleDir, { recursive: true, force: true });
mkdirSync(bundleDir, { recursive: true });

// 2. Generar archivo ICO multi-resolución desde public/app-icon-512.png (PNG embebido compatible con Windows Vista/10/11).
console.log("2/5 Generando icono Windows multi-resolución...");
const iconSrc = readFileSync(join(root, "public", "app-icon-512.png"));
const iconSizes = [16, 32, 48, 256];
const pngBuffers = [];
for (const sz of iconSizes) {
  pngBuffers.push({
    size: sz,
    buf: await sharp(iconSrc).resize(sz, sz).png({ compressionLevel: 9 }).toBuffer(),
  });
}

function buildIco(entries) {
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + entries.length * dirEntrySize;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: 1 = ICO
  header.writeUInt16LE(entries.length, 4);

  const dirs = [];
  for (const e of entries) {
    const d = Buffer.alloc(dirEntrySize);
    d.writeUInt8(e.size >= 256 ? 0 : e.size, 0);
    d.writeUInt8(e.size >= 256 ? 0 : e.size, 1);
    d.writeUInt8(0, 2);
    d.writeUInt8(0, 3);
    d.writeUInt16LE(1, 4);
    d.writeUInt16LE(32, 6);
    d.writeUInt32LE(e.buf.length, 8);
    d.writeUInt32LE(offset, 12);
    offset += e.buf.length;
    dirs.push(d);
  }
  return Buffer.concat([header, ...dirs, ...entries.map((e) => e.buf)]);
}

const icoPath = join(bundleDir, "volia-atlas.ico");
writeFileSync(icoPath, buildIco(pngBuffers));

// 3. Compilar Program.cs con csc.exe (.NET Framework 4.x).
console.log("3/5 Compilando ejecutable Windows...");
const winRoot = process.env.WINDIR || "C:\\Windows";
const cscCandidates = [
  join(winRoot, "Microsoft.NET", "Framework64", "v4.0.30319", "csc.exe"),
  join(winRoot, "Microsoft.NET", "Framework", "v4.0.30319", "csc.exe"),
];
const cscPath = cscCandidates.find((p) => existsSync(p));
if (!cscPath) fail("No se encontró csc.exe (.NET Framework 4.0) en Windows.");

const exePath = join(bundleDir, "VoliaAtlasOsteosintesis.exe");
const compileRes = spawnSync(
  cscPath,
  [
    "/nologo",
    "/target:winexe",
    "/optimize+",
    `/win32icon:${icoPath}`,
    `/out:${exePath}`,
    "/r:System.dll",
    "/r:System.Windows.Forms.dll",
    "/r:System.Drawing.dll",
    join(winDir, "Program.cs"),
  ],
  { cwd: root, stdio: "inherit" },
);
if (compileRes.status !== 0 || !existsSync(exePath)) fail("Falló la compilación de VoliaAtlasOsteosintesis.exe.");

// 4. Copiar archivos web e instaladores al bundle.
console.log("4/5 Armado del paquete e instalador...");
const bundleWww = join(bundleDir, "www");
cpSync(distDir, bundleWww, { recursive: true });
copyFileSync(join(winDir, "install.ps1"), join(bundleDir, "install.ps1"));
copyFileSync(join(winDir, "uninstall.ps1"), join(bundleDir, "uninstall.ps1"));
writeFileSync(join(bundleDir, "version.txt"), `${versionName}\n`, "utf8");
writeFileSync(
  join(bundleDir, "Instalar-Volia-Atlas.cmd"),
  `@echo off\r\npowershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"\r\nif %ERRORLEVEL% NEQ 0 (\r\n  pause\r\n  exit /b %ERRORLEVEL%\r\n)\r\n`,
  "utf8",
);

// Verificar explícitamente que no viaje hecam-2026.json ni precios dentro del bundle Windows.
if (existsSync(join(bundleWww, "data", "hecam-2026.json"))) {
  fail("Se detectó hecam-2026.json con precios dentro del paquete Windows.");
}

// 5. Empaquetar ZIP distribuible.
console.log("5/5 Empaquetando ZIP para Windows...");
const zip = new JSZip();
function addDirToZip(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      addDirToZip(full);
    } else {
      const rel = relative(bundleDir, full).replace(/\\/g, "/");
      zip.file(rel, readFileSync(full));
    }
  }
}
addDirToZip(bundleDir);
const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } });
const outZip = join(outDir, `Atlas-Volia-Osteosintesis-${versionName}-Windows.zip`);
writeFileSync(outZip, zipBuffer);

const mb = (statSync(outZip).size / (1024 * 1024)).toFixed(2);
console.log(`\n✔ Paquete Windows generado: ${outZip} (${mb} MB)`);

if (shouldInstall) {
  console.log("\nInstalando aplicación en el equipo local...");
  const inst = spawnSync(
    "powershell",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(bundleDir, "install.ps1")],
    { cwd: root, stdio: "inherit" },
  );
  if (inst.status !== 0) fail("Falló la instalación local de Atlas Windows.");
}
