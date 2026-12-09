// Geometría procedural de la cadera derecha para Artroplastia (acetábulo, fémur proximal y prótesis) en Volia Labs.
// Escala: 1 unidad = 2 cm. Ejes: x = medial (+) / lateral (−), y = proximal (+), z = anterior (+) / posterior (−).
import {
  IDENTITY_POSE, ellipsoid, loft, mergeMeshData,
  type MeshData, type Pose,
} from "./osteo-geometry.ts";
import {
  FEMUR_BOTTOM, FEMUR_SECTIONS, FEMUR_TOP, NECK,
  femoralHead, femoralNeck, lesserTrochanter, neckPoint, obliqueTube,
} from "./osteo-femur-geometry.ts";

const DEG = Math.PI / 180;
export const HIP_HEAD_CENTER = NECK.headCenter;

export type HipBoneZone =
  | "hip-acetabulum"
  | "hip-head"
  | "hip-neck"
  | "hip-calcar"
  | "hip-trochanter"
  | "hip-canal";

export function hipZoneAt(x: number, y: number, z: number): HipBoneZone {
  const hc = HIP_HEAD_CENTER;
  const distHead = Math.hypot(x - hc[0], y - hc[1], z - hc[2]);
  if (distHead <= NECK.headRadius + 0.16) return "hip-head";
  if (y < 4.5) return "hip-canal";
  if (y >= 5.2 && y <= 6.8 && x > 0.25) return "hip-calcar";
  if (y >= 7.0 && x < 0.25) return "hip-trochanter";
  return "hip-neck";
}

/** Cúpula acetabular esquemática orientada a ~40° de inclinación y ~15° de anteversión sobre la cabeza femoral. */
export function acetabulumDome(radius = 1.62, thickness = 0.28): MeshData {
  const [cx, cy, cz] = HIP_HEAD_CENTER;
  // Normal de apertura apuntando hacia lateral/inferior/anterior (como acetábulo derecho).
  const openDir: [number, number, number] = [-0.64, -0.74, 0.20];
  const len = Math.hypot(...openDir);
  const od = openDir.map((v) => v / len) as [number, number, number];
  const seg = 20;
  const positions: number[] = [];
  const indices: number[] = [];
  const rInner = radius;
  const rOuter = radius + thickness;

  const buildShell = (rad: number, flip: boolean) => {
    const base = positions.length / 3;
    const cols = seg * 2 + 1;
    for (let i = 0; i <= seg; i++) {
      const phi = (Math.PI * i) / seg;
      for (let j = 0; j <= seg * 2; j++) {
        const th = (Math.PI * j) / seg;
        const nx = Math.sin(phi) * Math.cos(th);
        const ny = Math.cos(phi);
        const nz = Math.sin(phi) * Math.sin(th);
        // Aplastar ligeramente los vértices que quedan en el hemisferio abierto para formar una copa abierta.
        const dot = nx * od[0] + ny * od[1] + nz * od[2];
        const pull = dot > 0.15 ? 0.15 - dot : 0;
        positions.push(
          cx + (nx + od[0] * pull) * rad,
          cy + (ny + od[1] * pull) * rad,
          cz + (nz + od[2] * pull) * rad,
        );
      }
    }
    for (let i = 0; i < seg; i++) {
      for (let j = 0; j < seg * 2; j++) {
        const a = base + i * cols + j;
        if (flip) indices.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols);
        else indices.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
      }
    }
  };
  buildShell(rOuter, false);
  buildShell(rInner, true);
  return { positions, indices };
}

const shaftLoft = (y0: number, y1: number): MeshData =>
  loft(FEMUR_SECTIONS, y0, y1, { cap0: "flat", cap1: "flat", rings: Math.max(2, Math.ceil((y1 - y0) / 0.5)) });

export function hipProximalShaft(): MeshData {
  return mergeMeshData(shaftLoft(FEMUR_BOTTOM, FEMUR_TOP), lesserTrochanter());
}

export function hipNativeHeadNeck(): MeshData {
  return mergeMeshData(femoralNeck(), femoralHead());
}

// ---------- Patrones de cadera para artroplastia ----------

export type HipPatternId = "none" | "b1" | "b2" | "oa";
export type HipPiece = { id: string; kind: "acetabulum" | "head-neck" | "shaft"; mesh: MeshData; displaced: Pose };
export type HipPatternModel = { id: HipPatternId; pieces: HipPiece[] };

export function buildHipPattern(id: HipPatternId): HipPatternModel {
  if (id === "none") {
    return {
      id,
      pieces: [
        { id: "acetabulum", kind: "acetabulum", mesh: acetabulumDome(), displaced: IDENTITY_POSE },
        { id: "head-neck", kind: "head-neck", mesh: hipNativeHeadNeck(), displaced: IDENTITY_POSE },
        { id: "shaft", kind: "shaft", mesh: hipProximalShaft(), displaced: IDENTITY_POSE },
      ],
    };
  }

  if (id === "b1") {
    // 31B1: fractura subcapital con leve impactación/valgo.
    const splitT = NECK.tubeTo - 0.6;
    const headMesh = mergeMeshData(
      obliqueTube(NECK.origin, NECK.dir, splitT, NECK.tubeTo, { u: 0.82, v: 0.69 }, { u: 0.78, v: 0.66 }, 4, 20),
      femoralHead(),
    );
    const baseNeckMesh = obliqueTube(NECK.origin, NECK.dir, NECK.tubeFrom, splitT, { u: 1.05, v: 0.85 }, { u: 0.82, v: 0.69 }, 6, 20);
    return {
      id,
      pieces: [
        { id: "acetabulum", kind: "acetabulum", mesh: acetabulumDome(), displaced: IDENTITY_POSE },
        {
          id: "head-neck",
          kind: "head-neck",
          mesh: headMesh,
          displaced: { dx: -0.18, dy: -0.28, dz: 0.08, rx: 0, ry: 0, rz: 14 * DEG, pivot: HIP_HEAD_CENTER },
        },
        {
          id: "shaft",
          kind: "shaft",
          mesh: mergeMeshData(hipProximalShaft(), baseNeckMesh),
          displaced: { dx: 0, dy: 0.18, dz: 0, rx: 0, ry: -8 * DEG, rz: 0, pivot: [0, 4, 0] },
        },
      ],
    };
  }

  if (id === "b2") {
    // 31B2: fractura transcervical Garden IV completamente desplazada (acortamiento + rotación externa).
    const splitT = 2.3;
    const proxNeck = obliqueTube(NECK.origin, NECK.dir, splitT, NECK.tubeTo, { u: 0.90, v: 0.74 }, { u: 0.78, v: 0.66 }, 6, 20);
    const distNeck = obliqueTube(NECK.origin, NECK.dir, NECK.tubeFrom, splitT, { u: 1.05, v: 0.85 }, { u: 0.90, v: 0.74 }, 6, 20);
    return {
      id,
      pieces: [
        { id: "acetabulum", kind: "acetabulum", mesh: acetabulumDome(), displaced: IDENTITY_POSE },
        {
          id: "head-neck",
          kind: "head-neck",
          mesh: mergeMeshData(proxNeck, femoralHead()),
          displaced: { dx: 0.22, dy: -0.45, dz: 0.14, rx: 6 * DEG, ry: 0, rz: 18 * DEG, pivot: HIP_HEAD_CENTER },
        },
        {
          id: "shaft",
          kind: "shaft",
          mesh: mergeMeshData(hipProximalShaft(), distNeck),
          displaced: { dx: -0.18, dy: 0.68, dz: 0, rx: 0, ry: -22 * DEG, rz: 0, pivot: [0, 4, 0] },
        },
      ],
    };
  }

  // oa: artrosis avanzada de cadera con pinzamiento superior del espacio articular.
  return {
    id,
    pieces: [
      {
        id: "acetabulum",
        kind: "acetabulum",
        mesh: acetabulumDome(),
        displaced: { dx: 0, dy: -0.28, dz: 0, rx: 0, ry: 0, rz: 0, pivot: HIP_HEAD_CENTER },
      },
      { id: "head-neck", kind: "head-neck", mesh: hipNativeHeadNeck(), displaced: IDENTITY_POSE },
      { id: "shaft", kind: "shaft", mesh: hipProximalShaft(), displaced: IDENTITY_POSE },
    ],
  };
}

// ---------- Implantes protésicos (conectados a FICHAS_BASE) ----------

export const HIP_IMPLANT = {
  /** Vástago largo cementado con collar + cabeza bipolar (FICHAS_BASE: cabeza-bipolar + vastago-largo-cementado). */
  stemTop: [0.05, 7.25, 0.04] as [number, number, number],
  stemBottomLong: [0, -2.65, 0] as [number, number, number],
  stemBottomShort: [0, -0.95, 0] as [number, number, number],
  neckStart: [0.05, 7.15, 0.04] as [number, number, number],
  neckEnd: neckPoint(4.85),
  collarFrom: neckPoint(0.25),
  collarTo: neckPoint(0.55),
  bipolarRadius: 1.24,
  modularHeadRadius: 0.72,
  cupRadius: 1.46,
  cupThickness: 0.22,
  cupScrews: [
    {
      from: [HIP_HEAD_CENTER[0] + 0.55, HIP_HEAD_CENTER[1] + 1.15, HIP_HEAD_CENTER[2] - 0.35] as [number, number, number],
      to: [HIP_HEAD_CENTER[0] + 1.45, HIP_HEAD_CENTER[1] + 2.35, HIP_HEAD_CENTER[2] - 0.65] as [number, number, number],
    },
    {
      from: [HIP_HEAD_CENTER[0] + 0.2, HIP_HEAD_CENTER[1] + 1.28, HIP_HEAD_CENTER[2] - 0.15] as [number, number, number],
      to: [HIP_HEAD_CENTER[0] + 0.95, HIP_HEAD_CENTER[1] + 2.45, HIP_HEAD_CENTER[2] - 0.35] as [number, number, number],
    },
  ],
};

export function bipolarHeadMesh(): MeshData {
  const [cx, cy, cz] = HIP_HEAD_CENTER;
  return ellipsoid(cx, cy, cz, HIP_IMPLANT.bipolarRadius, HIP_IMPLANT.bipolarRadius, HIP_IMPLANT.bipolarRadius, 18);
}

export function modularHeadMesh(): MeshData {
  const [cx, cy, cz] = HIP_HEAD_CENTER;
  return ellipsoid(cx, cy, cz, HIP_IMPLANT.modularHeadRadius, HIP_IMPLANT.modularHeadRadius, HIP_IMPLANT.modularHeadRadius, 16);
}

export function acetabularCupMesh(radius = HIP_IMPLANT.cupRadius, thickness = HIP_IMPLANT.cupThickness): MeshData {
  return acetabulumDome(radius - 0.08, thickness);
}
