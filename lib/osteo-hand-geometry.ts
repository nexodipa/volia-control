// Geometría procedural de mano derecha (5.º metacarpiano, falange proximal y 4.º metacarpiano de referencia) para Volia Labs.
// Escala: 1 unidad = 1 cm. Ejes: x = cubital (+) / radial (−), y = distal (+) / proximal (−), z = dorsal (+) / palmar (−).
import {
  IDENTITY_POSE, interpolateSection, loft,
  type MeshData, type Pose, type Section,
} from "./osteo-geometry.ts";

const DEG = Math.PI / 180;
export const UNIT_CM = 1;
export const MC_BASE_Y = -3.6;
export const MC_HEAD_Y = 2.9;

export const MC5_SECTIONS: Section[] = [
  { y: MC_BASE_Y, rx: 0.56, rz: 0.52, cx: 0, cz: 0 },
  { y: -2.4, rx: 0.42, rz: 0.40, cx: 0, cz: 0.05 },
  { y: -0.4, rx: 0.34, rz: 0.34, cx: 0, cz: 0.12 },
  { y: 1.7, rx: 0.40, rz: 0.38, cx: 0, cz: 0.04 },
  { y: MC_HEAD_Y, rx: 0.54, rz: 0.52, cx: 0, cz: -0.05 },
];

export const MC4_SECTIONS: Section[] = [
  { y: MC_BASE_Y, rx: 0.50, rz: 0.48, cx: -1.65, cz: 0 },
  { y: -0.4, rx: 0.33, rz: 0.33, cx: -1.65, cz: 0.12 },
  { y: 3.1, rx: 0.52, rz: 0.50, cx: -1.65, cz: -0.04 },
];

export const PHALANX5_SECTIONS: Section[] = [
  { y: 3.35, rx: 0.46, rz: 0.42, cx: 0, cz: -0.04 },
  { y: 4.9, rx: 0.31, rz: 0.29, cx: 0, cz: 0.04 },
  { y: 6.7, rx: 0.39, rz: 0.34, cx: 0, cz: 0 },
];

export type HandBoneZone =
  | "mc-head"
  | "mc-neck"
  | "mc-shaft"
  | "mc-base"
  | "phalanx-prox"
  | "mc-adjacent";

export function handZoneAt(_x: number, y: number): HandBoneZone {
  if (y > 3.1) return "phalanx-prox";
  if (y >= 2.05) return "mc-head";
  if (y >= 1.25) return "mc-neck";
  if (y <= -2.1) return "mc-base";
  return "mc-shaft";
}

// ---------- Huesos ----------

const mc5Loft = (y0: number, y1: number) =>
  loft(MC5_SECTIONS, y0, y1, { cap0: "flat", cap1: "flat", rings: Math.max(2, Math.ceil((y1 - y0) / 0.32)) });

export function mc5Whole(): MeshData {
  return mc5Loft(MC_BASE_Y, MC_HEAD_Y);
}

export function phalanx5Whole(): MeshData {
  return loft(PHALANX5_SECTIONS, 3.35, 6.7, { cap0: "flat", cap1: "flat", rings: 12 });
}

export function mc4Reference(): MeshData {
  return loft(MC4_SECTIONS, MC_BASE_Y, 3.1, { cap0: "flat", cap1: "flat", rings: 14 });
}

// ---------- Fracturas (AO/OTA 77.5) ----------

export type HandFractureId = "none" | "neck" | "shaft" | "base";
export type HandPiece = { id: string; kind: "mc5" | "phalanx"; mesh: MeshData; displaced: Pose };
export type HandFractureModel = { id: HandFractureId; pieces: HandPiece[] };

export const HAND_BREAKS = {
  neckY: 1.75,
  shaftY: -0.35,
  baseY: -2.25,
};

export function buildHandFracture(id: HandFractureId): HandFractureModel {
  if (id === "none") {
    return {
      id,
      pieces: [
        { id: "mc5", kind: "mc5", mesh: mc5Whole(), displaced: IDENTITY_POSE },
        { id: "phalanx", kind: "phalanx", mesh: phalanx5Whole(), displaced: IDENTITY_POSE },
      ],
    };
  }

  if (id === "neck") {
    // 77.5.3A: fractura del cuello del 5.º MC («del boxeador») con angulación volar de la cabeza (~45°).
    const y = HAND_BREAKS.neckY;
    const headPose: Pose = { dx: 0, dy: -0.18, dz: -0.34, rx: 42 * DEG, ry: 0, rz: 0, pivot: [0, y, 0] };
    return {
      id,
      pieces: [
        { id: "mc5-prox", kind: "mc5", mesh: mc5Loft(MC_BASE_Y, y), displaced: IDENTITY_POSE },
        { id: "mc5-head", kind: "mc5", mesh: mc5Loft(y, MC_HEAD_Y), displaced: headPose },
        { id: "phalanx", kind: "phalanx", mesh: phalanx5Whole(), displaced: headPose },
      ],
    };
  }

  if (id === "shaft") {
    // 77.5.2A: diafisaria con acortamiento y malrotación (tijera hacia el 4.º dedo).
    const y = HAND_BREAKS.shaftY;
    const distPose: Pose = { dx: -0.24, dy: -0.34, dz: 0.1, rx: 6 * DEG, ry: -20 * DEG, rz: 14 * DEG, pivot: [0, y, 0.1] };
    return {
      id,
      pieces: [
        { id: "mc5-prox", kind: "mc5", mesh: mc5Loft(MC_BASE_Y, y), displaced: IDENTITY_POSE },
        { id: "mc5-dist", kind: "mc5", mesh: mc5Loft(y, MC_HEAD_Y), displaced: distPose },
        { id: "phalanx", kind: "phalanx", mesh: phalanx5Whole(), displaced: distPose },
      ],
    };
  }

  // base: 77.5.1A fractura de base del 5.º metacarpiano traccionada por el extensor cubital del carpo.
  const y = HAND_BREAKS.baseY;
  const distPose: Pose = { dx: 0.28, dy: -0.22, dz: 0.22, rx: -10 * DEG, ry: 0, rz: -12 * DEG, pivot: [0, y, 0] };
  return {
    id,
    pieces: [
      { id: "mc5-base", kind: "mc5", mesh: mc5Loft(MC_BASE_Y, y), displaced: IDENTITY_POSE },
      { id: "mc5-dist", kind: "mc5", mesh: mc5Loft(y, MC_HEAD_Y), displaced: distPose },
      { id: "phalanx", kind: "phalanx", mesh: phalanx5Whole(), displaced: distPose },
    ],
  };
}

// ---------- Implantes (Miniplacas 1.5 / 2.0 mm y agujas K) ----------

export function dorsalCortexZ(y: number): number {
  const s = interpolateSection(MC5_SECTIONS, y);
  return (s.cz ?? 0) + s.rz;
}

export function palmarCortexZ(y: number): number {
  const s = interpolateSection(MC5_SECTIONS, y);
  return (s.cz ?? 0) - s.rz;
}

function dorsalMiniplateMesh(y0: number, y1: number, thickness: number, halfWidth: (y: number) => number): MeshData {
  const rows = Math.max(8, Math.round((y1 - y0) / 0.14));
  const cols = 4;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i <= rows; i++) {
      const y = y0 + ((y1 - y0) * i) / rows;
      const z = dorsalCortexZ(y) + 0.015 + (layer === 0 ? thickness : 0);
      const hw = halfWidth(y);
      for (let j = 0; j <= cols; j++) {
        positions.push(-hw + (2 * hw * j) / cols, y, z);
      }
    }
  }
  const per = (rows + 1) * (cols + 1);
  const at = (layer: number, i: number, j: number) => layer * per + i * (cols + 1) + j;
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = at(layer, i, j), b = at(layer, i, j + 1), c = at(layer, i + 1, j), d = at(layer, i + 1, j + 1);
        indices.push(a, b, c, b, d, c);
      }
    }
  }
  for (let i = 0; i < rows; i++) {
    for (const j of [0, cols]) {
      const a = at(0, i, j), b = at(0, i + 1, j), c = at(1, i, j), d = at(1, i + 1, j);
      indices.push(a, c, b, c, d, b);
    }
  }
  for (const i of [0, rows]) {
    for (let j = 0; j < cols; j++) {
      const a = at(0, i, j), b = at(0, i, j + 1), c = at(1, i, j), d = at(1, i, j + 1);
      indices.push(a, c, b, c, d, b);
    }
  }
  return { positions, indices };
}

export const MINIPLATE_T = {
  y: [-0.6, 2.55] as [number, number],
  thickness: 0.08,
  headScrews: [
    { x: -0.22, y: 2.28 },
    { x: 0.22, y: 2.28 },
  ],
  shaftScrews: [1.1, 0.35, -0.3] as number[],
  screwRadius: 0.055,
};

export function miniplateTMesh(): MeshData {
  return dorsalMiniplateMesh(MINIPLATE_T.y[0], MINIPLATE_T.y[1], MINIPLATE_T.thickness, (y) => (y > 1.85 ? 0.42 : 0.2));
}

export const MINIPLATE_STRAIGHT = {
  y: [-3.05, 1.45] as [number, number],
  thickness: 0.075,
  halfWidth: 0.19,
  screws: [-2.75, -1.85, 0.45, 1.15] as number[],
  screwRadius: 0.052,
};

export function miniplateStraightMesh(): MeshData {
  return dorsalMiniplateMesh(MINIPLATE_STRAIGHT.y[0], MINIPLATE_STRAIGHT.y[1], MINIPLATE_STRAIGHT.thickness, () => MINIPLATE_STRAIGHT.halfWidth);
}

/** Agujas de Kirschner intramedulares / bouquet para cuello del 5.º metacarpiano. */
export const KWIRES_HAND = [
  { from: [0.22, -3.1, 0.18] as [number, number, number], to: [0.16, 2.55, 0.02] as [number, number, number] },
  { from: [-0.22, -3.1, 0.18] as [number, number, number], to: [-0.16, 2.55, 0.02] as [number, number, number] },
];
export const KWIRE_HAND_RADIUS = 0.055;
