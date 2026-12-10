// Texturas procedurales, UVs triplanares, suavizado de costuras y clasificación tisular para los huesos 3D de Volia Labs.
// Las funciones geométricas/matemáticas son puras (sin DOM) para poder probarlas directamente en Node.
import type * as T from "three";

export type Three = typeof T;
export type BoneSurfaceKind = "cartilage" | "trabecular" | "metaphysis" | "cortex";

const CARTILAGE_ZONES = new Set([
  "radius-articular",
  "femur-head",
  "humerus-head",
  "hip-head",
  "ankle-talus",
  "ankle-plafond",
  "mc-head",
  "tibia-plateau",
  "clavicle-ac",
]);

const METAPHYSIS_ZONES = new Set([
  "radius-metaphysis",
  "radius-lister",
  "radius-styloid",
  "radius-sigmoid",
  "radius-volar-rim",
  "ulna-head",
  "ulna-styloid",
  "femur-trochanter-greater",
  "femur-trochanter-lesser",
  "femur-intertrochanteric",
  "humerus-greater-tub",
  "humerus-lesser-tub",
  "humerus-calcar",
  "humerus-surgical-neck",
  "hip-calcar",
  "hip-trochanter",
  "ankle-lateral-malleolus",
  "ankle-medial-malleolus",
  "ankle-syndesmosis",
  "mc-neck",
  "mc-base",
]);

function hash3(ix: number, iy: number, iz: number): number {
  let h = (ix * 374761393 + iy * 668265263 + iz * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const c000 = hash3(ix, iy, iz), c100 = hash3(ix + 1, iy, iz);
  const c010 = hash3(ix, iy + 1, iz), c110 = hash3(ix + 1, iy + 1, iz);
  const c001 = hash3(ix, iy, iz + 1), c101 = hash3(ix + 1, iy, iz + 1);
  const c011 = hash3(ix, iy + 1, iz + 1), c111 = hash3(ix + 1, iy + 1, iz + 1);
  const x00 = lerp(c000, c100, ux), x10 = lerp(c010, c110, ux);
  const x01 = lerp(c001, c101, ux), x11 = lerp(c011, c111, ux);
  return lerp(lerp(x00, x10, uy), lerp(x01, x11, uy), uz);
}

/** Ruido 3D multifrecuencia determinista en [0, 1] para variación cortical orgánica continua sin costuras. */
export function boneNoise3D(x: number, y: number, z: number): number {
  const n1 = valueNoise3D(x * 1.45, y * 1.15, z * 1.45);
  const n2 = valueNoise3D(x * 3.3 + 11.7, y * 2.7 + 5.3, z * 3.3 + 19.1);
  const n3 = valueNoise3D(x * 7.5 + 31.2, y * 6.4 + 17.8, z * 7.5 + 43.6);
  const v = n1 * 0.54 + n2 * 0.30 + n3 * 0.16;
  return Math.max(0, Math.min(1, v));
}

/** Proyección UV triplanar según el eje dominante de la normal para evitar estiramiento en huesos verticales u horizontales. */
export function computeBoneUVs(positions: Float32Array | number[], normals: Float32Array | number[]): Float32Array {
  const count = Math.floor(positions.length / 3);
  const uvs = new Float32Array(count * 2);
  const scale = 0.24;
  for (let i = 0; i < count; i++) {
    const p = i * 3;
    const x = positions[p], y = positions[p + 1], z = positions[p + 2];
    const ax = Math.abs(normals[p] ?? 0);
    const ay = Math.abs(normals[p + 1] ?? 0);
    const az = Math.abs(normals[p + 2] ?? 1);
    let u: number, v: number;
    if (ax >= ay && ax >= az) {
      u = z * scale;
      v = y * scale;
    } else if (ay >= ax && ay >= az) {
      u = x * scale;
      v = z * scale;
    } else {
      u = x * scale;
      v = y * scale;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  return uvs;
}

/**
 * Unifica las normales de vértices coincidentes (como la costura θ = 0 / 2π en mallas `loft`) cuando sus normales
 * originales apuntan en dirección compatible (`dot > 0.55`), preservando aristas agudas en cortes de fractura.
 */
export function weldSmoothNormals(positions: Float32Array | number[], normals: Float32Array): Float32Array {
  const count = Math.floor(positions.length / 3);
  const out = new Float32Array(normals.length);
  const buckets = new Map<number | string, number[]>();

  for (let i = 0; i < count; i++) {
    const p = i * 3;
    const ix = Math.round(positions[p] * 1000);
    const iy = Math.round(positions[p + 1] * 1000);
    const iz = Math.round(positions[p + 2] * 1000);
    const key: number | string =
      Math.abs(ix) < 60000 && Math.abs(iy) < 60000 && Math.abs(iz) < 60000
        ? ((ix + 65536) * 131072 + (iy + 65536)) * 131072 + (iz + 65536)
        : `${ix},${iy},${iz}`;
    const list = buckets.get(key);
    if (list) list.push(i);
    else buckets.set(key, [i]);
  }

  for (const list of buckets.values()) {
    if (list.length === 1) {
      const i = list[0] * 3;
      out[i] = normals[i];
      out[i + 1] = normals[i + 1];
      out[i + 2] = normals[i + 2];
      continue;
    }
    for (const idx of list) {
      const a = idx * 3;
      const nax = normals[a], nay = normals[a + 1], naz = normals[a + 2];
      let sx = 0, sy = 0, sz = 0;
      for (const other of list) {
        const b = other * 3;
        const nbx = normals[b], nby = normals[b + 1], nbz = normals[b + 2];
        if (nax * nbx + nay * nby + naz * nbz > 0.55) {
          sx += nbx;
          sy += nby;
          sz += nbz;
        }
      }
      const len = Math.hypot(sx, sy, sz);
      if (len > 1e-6) {
        out[a] = sx / len;
        out[a + 1] = sy / len;
        out[a + 2] = sz / len;
      } else {
        out[a] = nax;
        out[a + 1] = nay;
        out[a + 2] = naz;
      }
    }
  }
  return out;
}

/** Clasifica cada vértice óseo según zona anatómica y orientación normal para distinguir cartílago, esponjosa, metáfisis y cortical. */
export function classifyBoneSurface(zone: string, nx: number, ny: number): BoneSurfaceKind {
  if (CARTILAGE_ZONES.has(zone)) return "cartilage";
  if (Math.abs(ny) > 0.94 || Math.abs(nx) > 0.96) return "trabecular";
  if (METAPHYSIS_ZONES.has(zone)) return "metaphysis";
  return "cortex";
}

// ---------- Generación de texturas Canvas en navegador ----------

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawToCanvas(size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size);
  return canvas;
}

function wrapCanvasTexture(THREE: Three, canvas: HTMLCanvasElement, srgb: boolean): T.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let cachedCanvases: {
  boneAlbedo: HTMLCanvasElement;
  boneBump: HTMLCanvasElement;
  boneRoughness: HTMLCanvasElement;
  metalBump: HTMLCanvasElement;
} | null = null;

export type SurgicalTextures = {
  boneAlbedoMap: T.CanvasTexture;
  boneBumpMap: T.CanvasTexture;
  boneRoughnessMap: T.CanvasTexture;
  metalBumpMap: T.CanvasTexture;
  dispose(): void;
};

/** Crea mapas procedurales de periostio/cortical, microporos y metal cepillado para iluminación PBR realista (con caché de lienzos). */
export function createSurgicalTextures(THREE: Three): SurgicalTextures {
  if (!cachedCanvases) {
    const boneAlbedo = drawToCanvas(512, (ctx, size) => {
      const rng = createRng(4019);
      ctx.fillStyle = "#faf7f0";
      ctx.fillRect(0, 0, size, size);

      // Suaves manchas orgánicas periósticas (valor alto y neutro para no oscurecer la selección roja).
      for (let i = 0; i < 180; i++) {
        const x = rng() * size, y = rng() * size, r = 14 + rng() * 36;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const tone = rng() > 0.5 ? "rgba(235,224,204,0.12)" : "rgba(255,253,248,0.12)";
        g.addColorStop(0, tone);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Finas estrías longitudinales del hueso cortical (líneas haversianas).
      for (let i = 0; i < 420; i++) {
        const x = rng() * size, y = rng() * size, len = 24 + rng() * 90;
        ctx.strokeStyle = rng() > 0.4 ? "rgba(214,200,176,0.16)" : "rgba(255,252,245,0.16)";
        ctx.lineWidth = 0.6 + rng() * 1.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rng() - 0.5) * 4, y + len);
        ctx.stroke();
      }

      // Microporos y canales vasculares discretos.
      for (let i = 0; i < 650; i++) {
        const x = rng() * size, y = rng() * size, r = 0.4 + rng() * 1.1;
        ctx.fillStyle = "rgba(182,164,136,0.22)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const boneBump = drawToCanvas(512, (ctx, size) => {
      const rng = createRng(9923);
      ctx.fillStyle = "#888888";
      ctx.fillRect(0, 0, size, size);

      for (let i = 0; i < 260; i++) {
        const x = rng() * size, y = rng() * size, r = 10 + rng() * 28;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const val = rng() > 0.5 ? "rgba(170,170,170,0.16)" : "rgba(95,95,95,0.16)";
        g.addColorStop(0, val);
        g.addColorStop(1, "rgba(136,136,136,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 520; i++) {
        const x = rng() * size, y = rng() * size, len = 18 + rng() * 80;
        ctx.strokeStyle = rng() > 0.5 ? "rgba(175,175,175,0.22)" : "rgba(92,92,92,0.22)";
        ctx.lineWidth = 0.6 + rng() * 1.0;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rng() - 0.5) * 3, y + len);
        ctx.stroke();
      }

      for (let i = 0; i < 950; i++) {
        const x = rng() * size, y = rng() * size, r = 0.5 + rng() * 1.4;
        ctx.fillStyle = rng() > 0.25 ? "rgba(62,62,62,0.34)" : "rgba(188,188,188,0.22)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const boneRoughness = drawToCanvas(512, (ctx, size) => {
      const rng = createRng(7311);
      ctx.fillStyle = "#b8b8b8";
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 240; i++) {
        const x = rng() * size, y = rng() * size, r = 12 + rng() * 34;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const val = rng() > 0.5 ? "rgba(218,218,218,0.24)" : "rgba(138,138,138,0.24)";
        g.addColorStop(0, val);
        g.addColorStop(1, "rgba(184,184,184,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const metalBump = drawToCanvas(256, (ctx, size) => {
      const rng = createRng(5521);
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y++) {
        const shade = 114 + Math.floor(rng() * 28);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y, size, 1);
      }
    });

    cachedCanvases = { boneAlbedo, boneBump, boneRoughness, metalBump };
  }

  const boneAlbedoMap = wrapCanvasTexture(THREE, cachedCanvases.boneAlbedo, true);
  const boneBumpMap = wrapCanvasTexture(THREE, cachedCanvases.boneBump, false);
  const boneRoughnessMap = wrapCanvasTexture(THREE, cachedCanvases.boneRoughness, false);
  const metalBumpMap = wrapCanvasTexture(THREE, cachedCanvases.metalBump, false);

  return {
    boneAlbedoMap,
    boneBumpMap,
    boneRoughnessMap,
    metalBumpMap,
    dispose() {
      boneAlbedoMap.dispose();
      boneBumpMap.dispose();
      boneRoughnessMap.dispose();
      metalBumpMap.dispose();
    },
  };
}
