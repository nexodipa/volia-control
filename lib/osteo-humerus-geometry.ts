// Geometría procedural del húmero proximal derecho para el Atlas de osteosíntesis. Sin dependencias.
// Escala: 1 unidad = 2 cm. Ejes: x = medial (+) / lateral (−), y = hacia proximal (+), z = anterior (+) / posterior (−).
import {
  IDENTITY_POSE, ellipsoid, interpolateSection, loft, mergeMeshData,
  type MeshData, type Pose, type Section,
} from "./osteo-geometry.ts";
import { obliqueTube } from "./osteo-femur-geometry.ts";

const DEG = Math.PI / 180;
export const UNIT_CM = 2;
export const HUMERUS_BOTTOM = -3;
export const HUMERUS_TOP = 8.4;

export const HUMERUS_SECTIONS: Section[] = [
  { y: HUMERUS_BOTTOM, rx: 0.72, rz: 0.74 },
  { y: 1.5, rx: 0.73, rz: 0.75 },
  { y: 4.2, rx: 0.78, rz: 0.80, cx: -0.02 },
  { y: 5.5, rx: 0.92, rz: 0.88, cx: -0.08 },
  { y: 6.7, rx: 1.08, rz: 0.96, cx: -0.18 },
  { y: 7.7, rx: 0.96, rz: 0.88, cx: -0.25 },
  { y: HUMERUS_TOP, rx: 0.65, rz: 0.65, cx: -0.28 },
];

/** Eje del cuello anatómico: ángulo cervicodiafisario ~135° con leve retroversión. */
export const HUMERUS_HEAD = (() => {
  const raw: [number, number, number] = [Math.sin(45 * DEG), Math.cos(45 * DEG), -0.08];
  const len = Math.hypot(...raw);
  const dir = raw.map((v) => v / len) as [number, number, number];
  const origin: [number, number, number] = [0.05, 6.45, 0];
  const headT = 1.65;
  const center = origin.map((o, i) => o + dir[i] * headT) as [number, number, number];
  return { origin, dir, headT, center, radius: 1.32, tubeFrom: 0.15, tubeTo: 1.15 };
})();

export const GREATER_TUB = { center: [-0.82, 7.35, -0.08] as [number, number, number], r: [0.44, 0.78, 0.56] as [number, number, number] };
export const LESSER_TUB = { center: [0.22, 6.72, 0.76] as [number, number, number], r: [0.36, 0.50, 0.34] as [number, number, number] };

export type HumerusBoneZone =
  | "humerus-head" | "humerus-greater-tub" | "humerus-lesser-tub"
  | "humerus-surgical-neck" | "humerus-calcar" | "humerus-shaft";

export const HUMERUS_REGIONS_Y = { shaftTop: 3.6, surgicalNeckTop: 5.7 };

export function humerusZoneAt(x: number, y: number, z: number): HumerusBoneZone {
  const h = HUMERUS_HEAD.center;
  if (Math.hypot(x - h[0], y - h[1], z - h[2]) < HUMERUS_HEAD.radius + 0.14) return "humerus-head";
  const gt = GREATER_TUB;
  if (((x - gt.center[0]) / gt.r[0]) ** 2 + ((y - gt.center[1]) / gt.r[1]) ** 2 + ((z - gt.center[2]) / gt.r[2]) ** 2 < 1.35) {
    return "humerus-greater-tub";
  }
  const lt = LESSER_TUB;
  if (((x - lt.center[0]) / lt.r[0]) ** 2 + ((y - lt.center[1]) / lt.r[1]) ** 2 + ((z - lt.center[2]) / lt.r[2]) ** 2 < 1.4) {
    return "humerus-lesser-tub";
  }
  if (y >= HUMERUS_REGIONS_Y.shaftTop && y <= HUMERUS_REGIONS_Y.surgicalNeckTop + 0.4 && x > 0.35) {
    return "humerus-calcar";
  }
  if (y >= HUMERUS_REGIONS_Y.shaftTop && y < 6.4) return "humerus-surgical-neck";
  if (y >= 6.4 && x < 0.1) return "humerus-greater-tub";
  return "humerus-shaft";
}

// ---------- Huesos ----------

export function humeralHead(): MeshData {
  const h = HUMERUS_HEAD.center;
  return ellipsoid(h[0], h[1], h[2], HUMERUS_HEAD.radius, HUMERUS_HEAD.radius * 0.96, HUMERUS_HEAD.radius * 0.95, 18);
}

export function humeralNeck(): MeshData {
  return obliqueTube(
    HUMERUS_HEAD.origin, HUMERUS_HEAD.dir, HUMERUS_HEAD.tubeFrom, HUMERUS_HEAD.tubeTo,
    { u: 1.05, v: 0.92 }, { u: 1.15, v: 1.05 }, 8, 24,
  );
}

export function greaterTuberosity(): MeshData {
  const g = GREATER_TUB;
  return ellipsoid(g.center[0], g.center[1], g.center[2], g.r[0], g.r[1], g.r[2], 12);
}

export function lesserTuberosity(): MeshData {
  const l = LESSER_TUB;
  return ellipsoid(l.center[0], l.center[1], l.center[2], l.r[0], l.r[1], l.r[2], 10);
}

const shaftLoft = (y0: number, y1: number, opts: { a0?: number; a1?: number } = {}): MeshData =>
  loft(HUMERUS_SECTIONS, y0, y1, { cap0: "flat", cap1: "flat", rings: Math.max(2, Math.ceil((y1 - y0) / 0.45)), ...opts });

export function humerusWhole(): MeshData {
  return mergeMeshData(
    shaftLoft(HUMERUS_BOTTOM, HUMERUS_TOP),
    humeralNeck(),
    humeralHead(),
    greaterTuberosity(),
    lesserTuberosity(),
  );
}

// ---------- Fracturas (AO/OTA 11A-11C) ----------

export type HumerusFractureId = "none" | "a2" | "b1" | "c1";
export type HumerusPiece = { id: string; mesh: MeshData; displaced: Pose };
export type HumerusFractureModel = { id: HumerusFractureId; pieces: HumerusPiece[] };

export const HUMERUS_BREAK_Y = 4.9;

export function buildHumerusFracture(id: HumerusFractureId): HumerusFractureModel {
  if (id === "none") return { id, pieces: [{ id: "humerus", mesh: humerusWhole(), displaced: IDENTITY_POSE }] };

  if (id === "a2") {
    // 11A2: fractura de cuello quirúrgico en 2 fragmentos con angulación en varo y medialización de la diáfisis.
    return {
      id,
      pieces: [
        {
          id: "proximal",
          mesh: mergeMeshData(shaftLoft(HUMERUS_BREAK_Y, HUMERUS_TOP), humeralNeck(), humeralHead(), greaterTuberosity(), lesserTuberosity()),
          displaced: { dx: 0.42, dy: -0.35, dz: 0.08, rx: 6 * DEG, ry: 0, rz: -14 * DEG, pivot: [0.3, HUMERUS_BREAK_Y, 0] },
        },
        {
          id: "distal",
          mesh: shaftLoft(HUMERUS_BOTTOM, HUMERUS_BREAK_Y),
          displaced: { dx: 0.28, dy: 0.12, dz: 0, rx: 0, ry: 0, rz: 4 * DEG, pivot: [0, HUMERUS_BREAK_Y, 0] },
        },
      ],
    };
  }

  if (id === "b1") {
    // 11B1: bifocal (cuello quirúrgico + troquíter traccionado por el manguito rotador).
    const medialHeadSector = { a0: -95 * DEG, a1: 95 * DEG };
    const lateralRemaining = { a0: 95 * DEG, a1: 265 * DEG };
    return {
      id,
      pieces: [
        {
          id: "head-neck",
          mesh: mergeMeshData(
            shaftLoft(HUMERUS_BREAK_Y, HUMERUS_TOP, medialHeadSector),
            shaftLoft(HUMERUS_BREAK_Y, 6.2, lateralRemaining),
            humeralNeck(),
            humeralHead(),
            lesserTuberosity(),
          ),
          displaced: { dx: 0.35, dy: -0.38, dz: 0.06, rx: 5 * DEG, ry: 0, rz: -13 * DEG, pivot: [0.3, HUMERUS_BREAK_Y, 0] },
        },
        {
          id: "greater-tuberosity",
          mesh: mergeMeshData(shaftLoft(6.2, HUMERUS_TOP, lateralRemaining), greaterTuberosity()),
          displaced: { dx: -0.45, dy: 0.62, dz: -0.42, rx: -8 * DEG, ry: 12 * DEG, rz: 16 * DEG, pivot: [-0.8, 7.2, -0.1] },
        },
        {
          id: "shaft",
          mesh: shaftLoft(HUMERUS_BOTTOM, HUMERUS_BREAK_Y),
          displaced: { dx: 0.25, dy: 0.1, dz: 0, rx: 0, ry: 0, rz: 4 * DEG, pivot: [0, HUMERUS_BREAK_Y, 0] },
        },
      ],
    };
  }

  // c1: 11C1 fractura articular del cuello anatómico + desplazamiento de ambas tuberosidades.
  const antSector = { a0: 25 * DEG, a1: 120 * DEG };
  const latPostSector = { a0: 120 * DEG, a1: 265 * DEG };
  const medCore = { a0: -95 * DEG, a1: 25 * DEG };
  return {
    id,
    pieces: [
      {
        id: "head",
        mesh: mergeMeshData(humeralNeck(), humeralHead()),
        displaced: { dx: 0.45, dy: -0.48, dz: -0.12, rx: 10 * DEG, ry: -12 * DEG, rz: -18 * DEG, pivot: [0.6, 6.8, 0] },
      },
      {
        id: "greater-tuberosity",
        mesh: mergeMeshData(shaftLoft(HUMERUS_BREAK_Y, HUMERUS_TOP, latPostSector), greaterTuberosity()),
        displaced: { dx: -0.48, dy: 0.58, dz: -0.38, rx: -6 * DEG, ry: 10 * DEG, rz: 15 * DEG, pivot: [-0.8, 7.0, -0.1] },
      },
      {
        id: "lesser-tuberosity",
        mesh: mergeMeshData(shaftLoft(HUMERUS_BREAK_Y, HUMERUS_TOP, antSector), lesserTuberosity()),
        displaced: { dx: 0.35, dy: 0.12, dz: 0.52, rx: 8 * DEG, ry: -14 * DEG, rz: 0, pivot: [0.2, 6.6, 0.7] },
      },
      {
        id: "shaft",
        mesh: mergeMeshData(shaftLoft(HUMERUS_BOTTOM, HUMERUS_BREAK_Y), shaftLoft(HUMERUS_BREAK_Y, 6.4, medCore)),
        displaced: { dx: 0.22, dy: 0.08, dz: 0, rx: 0, ry: 0, rz: 3 * DEG, pivot: [0, HUMERUS_BREAK_Y, 0] },
      },
    ],
  };
}

// ---------- Referencias de corteza ----------

export function lateralCortexX(y: number): number {
  const s = interpolateSection(HUMERUS_SECTIONS, y);
  return (s.cx ?? 0) - s.rx;
}

export function medialCortexX(y: number): number {
  const s = interpolateSection(HUMERUS_SECTIONS, y);
  return (s.cx ?? 0) + s.rx;
}

// ---------- Implantes ----------

/** Placa anatómica bloqueada lateral de húmero proximal (tipo PHILOS 3.5 mm). Se coloca ~5-8 mm bajo el vértice del troquíter. */
export const PLATE = {
  y: [0.2, 7.35] as [number, number],
  thickness: 0.12,
  headScrews: [
    { y: 6.95, z: -0.18, dz: 0.05, dy: 0.25 },
    { y: 6.95, z: 0.18, dz: -0.05, dy: 0.25 },
    { y: 6.35, z: 0, dz: 0, dy: 0.38 },
    { y: 5.75, z: -0.16, dz: 0.04, dy: 0.52 },
    { y: 5.75, z: 0.16, dz: -0.04, dy: 0.52 },
  ],
  /** Tornillo de calcar medial (fila inferior oblicua ascendente hacia la cortical inferomedial de la cabeza). */
  calcarScrew: { y: 5.2, z: 0, dz: -0.03, dy: 0.78 },
  shaftScrews: [4.1, 3.0, 1.9, 0.8] as number[],
  headScrewRadius: 0.1,
  shaftScrewRadius: 0.095,
};

export function plateHalfWidth(y: number): number {
  return y > 5.0 ? 0.44 : 0.31;
}

export function plateInnerX(y: number): number {
  return lateralCortexX(y) - 0.02;
}

export function plateOuterX(y: number): number {
  return plateInnerX(y) - PLATE.thickness;
}

export function plateMesh(): MeshData {
  const [y0, y1] = PLATE.y;
  const rows = Math.round((y1 - y0) / 0.12);
  const cols = 4;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i <= rows; i++) {
      const y = y0 + ((y1 - y0) * i) / rows;
      const x = layer === 0 ? plateOuterX(y) : plateInnerX(y);
      const hw = plateHalfWidth(y);
      for (let j = 0; j <= cols; j++) {
        positions.push(x, y, -hw + (2 * hw * j) / cols);
      }
    }
  }
  const per = (rows + 1) * (cols + 1);
  const at = (layer: number, i: number, j: number) => layer * per + i * (cols + 1) + j;
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = at(layer, i, j), b = at(layer, i, j + 1), c = at(layer, i + 1, j), d = at(layer, i + 1, j + 1);
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  for (let i = 0; i < rows; i++) {
    for (const j of [0, cols]) {
      const a = at(0, i, j), b = at(0, i + 1, j), c = at(1, i, j), d = at(1, i + 1, j);
      indices.push(a, b, c, c, b, d);
    }
  }
  for (const i of [0, rows]) {
    for (let j = 0; j < cols; j++) {
      const a = at(0, i, j), b = at(0, i, j + 1), c = at(1, i, j), d = at(1, i, j + 1);
      indices.push(a, b, c, c, b, d);
    }
  }
  return { positions, indices };
}

/** Extremos de un tornillo cefálico que parte de la placa lateral y termina en hueso subcondral sin perforar la cabeza. */
export function headScrewEnds(spec: { y: number; z: number; dz: number; dy: number }): { from: [number, number, number]; to: [number, number, number] } {
  const from: [number, number, number] = [plateOuterX(spec.y) - 0.03, spec.y, spec.z];
  const rawDir: [number, number, number] = [1, spec.dy, spec.dz];
  const lenDir = Math.hypot(...rawDir);
  const d = rawDir.map((v) => v / lenDir) as [number, number, number];
  const hc = HUMERUS_HEAD.center;
  const proj = (hc[0] - from[0]) * d[0] + (hc[1] - from[1]) * d[1] + (hc[2] - from[2]) * d[2];
  const targetLen = Math.max(1.5, proj + 0.65);
  return { from, to: [from[0] + d[0] * targetLen, from[1] + d[1] * targetLen, from[2] + d[2] * targetLen] };
}

/** Clavo endomedular de húmero proximal (entrada recta por el vértice articular-troquiteriano). */
export const NAIL = {
  radius: 0.22,
  path: [[0.08, 8.6, 0], [0, 6.2, 0], [0, -2.5, 0]] as [number, number, number][],
  proximalScrews: [
    { from: [-0.85, 7.2, -0.05] as [number, number, number], to: [1.7, 7.65, -0.08] as [number, number, number] },
    { from: [-0.75, 6.55, 0.22] as [number, number, number], to: [1.65, 7.1, -0.05] as [number, number, number] },
    { from: [0.15, 6.45, 0.72] as [number, number, number], to: [0.25, 6.3, -0.55] as [number, number, number] },
  ],
  distalLock: { y: -1.6, radius: 0.09 },
  screwRadius: 0.095,
};
