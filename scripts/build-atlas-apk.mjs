// Compila el Atlas aparte y empaqueta la APK Android offline (Atlas-Volia-Osteosintesis-1.2.0-debug.apk).
// Uso: node scripts/build-atlas-apk.mjs
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const androidDir = join(root, "atlas-android");
const distDir = join(root, "atlas-aparte", "dist");
const wwwDir = join(androidDir, "app", "src", "main", "assets", "www");
const resDir = join(androidDir, "app", "src", "main", "res");
const outDir = join(androidDir, "out");
const fail = (m) => { console.error(`\n✖ ${m}`); process.exit(1); };

// 1. Compilar la web estática del Atlas (sin precios ni datos sensibles).
console.log("1/4 Compilando Atlas estático...");
const buildWeb = spawnSync(process.execPath, [join(root, "scripts", "build-atlas.mjs")], { cwd: root, stdio: "inherit" });
if (buildWeb.status !== 0 || !existsSync(join(distDir, "index.html"))) fail("Falló la compilación web del Atlas.");

// 2. Copiar assets/www limpios.
console.log("2/4 Sincronizando assets/www...");
rmSync(wwwDir, { recursive: true, force: true });
mkdirSync(wwwDir, { recursive: true });
cpSync(distDir, wwwDir, { recursive: true });

// 3. Generar iconos mipmap desde public/app-icon-512.png.
console.log("3/4 Generando iconos Android...");
const iconSrc = readFileSync(join(root, "public", "app-icon-512.png"));
const densities = [
  ["mipmap-mdpi", 48],
  ["mipmap-hdpi", 72],
  ["mipmap-xhdpi", 96],
  ["mipmap-xxhdpi", 144],
  ["mipmap-xxxhdpi", 192],
];
for (const [folder, size] of densities) {
  const dir = join(resDir, folder);
  mkdirSync(dir, { recursive: true });
  await sharp(iconSrc).resize(size, size).png({ compressionLevel: 9 }).toFile(join(dir, "ic_launcher.png"));
}

// 4. Localizar Android SDK y Gradle y compilar APK debug.
const sdkCandidates = [
  process.env.ANDROID_HOME,
  process.env.ANDROID_SDK_ROOT,
  process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Android", "Sdk") : "",
].filter(Boolean);
const sdkDir = sdkCandidates.find((d) => existsSync(d));
if (!sdkDir) fail("No se encontró Android SDK (defina ANDROID_HOME o instale el SDK en LocalAppData/Android/Sdk).");
writeFileSync(join(androidDir, "local.properties"), `sdk.dir=${sdkDir.replace(/\\/g, "\\\\")}\n`);

const findGradle = () => {
  const isWin = process.platform === "win32";
  const binName = isWin ? "gradle.bat" : "gradle";
  const distsDir = join(homedir(), ".gradle", "wrapper", "dists");
  if (existsSync(distsDir)) {
    const versions = readdirSync(distsDir).sort().reverse();
    for (const v of versions) {
      const vPath = join(distsDir, v);
      for (const hash of readdirSync(vPath)) {
        const hashPath = join(vPath, hash);
        for (const sub of readdirSync(hashPath)) {
          const candidate = join(hashPath, sub, "bin", binName);
          if (existsSync(candidate)) return candidate;
        }
      }
    }
  }
  return binName;
};

const gradleBin = findGradle();
console.log(`4/4 Compilando APK con ${gradleBin}...`);
const isWin = process.platform === "win32";
const res = spawnSync(gradleBin, ["assembleDebug", "--no-daemon"], { cwd: androidDir, stdio: "inherit", shell: isWin });
if (res.status !== 0) fail("Falló Gradle assembleDebug.");

const gradleCfg = readFileSync(join(androidDir, "app", "build.gradle"), "utf8");
const verMatch = gradleCfg.match(/versionName\s*=\s*"([^"]+)"/);
const versionName = verMatch ? verMatch[1] : "1.2.0";
const builtApk = join(androidDir, "app", "build", "outputs", "apk", "debug", "app-debug.apk");
if (!existsSync(builtApk)) fail(`No se encontró ${builtApk}`);

mkdirSync(outDir, { recursive: true });
const outApk = join(outDir, `Atlas-Volia-Osteosintesis-${versionName}-debug.apk`);
copyFileSync(builtApk, outApk);
const mb = (statSync(outApk).size / (1024 * 1024)).toFixed(2);
console.log(`\n✔ APK generada: ${outApk} (${mb} MB)`);
