// Geometría procedural de la clavícula derecha para el Atlas de osteosíntesis. Sin dependencias.
// Escala: 1 unidad = 1.5 cm. Ejes: x = esternal/medial (−) hacia acromial/lateral (+),
// y = superior (+) / inferior (−), z = anterior (+) / posterior (−).
import {
  IDENTITY_POSE, ellipsoid,
  type MeshData, type Pose,
} from "./osteo-geometry.ts";

const DEG = Math.PI / 180;
export const UNIT_CM = 1.5;
export const CLAVICLE_MEDIAL_X = -4.8;
export const CLAVICLE_LATERAL_X = 4.8;

/** Línea central anatómica en S de la clavícula derecha: medial convexa anterior, lateral cóncava anterior. */
export function clavicleCenterZ(x: number): number {
  const u = x / CLAVICLE_LATERAL_X; // −1 a +1
  return 0.72 * Math.sin(-u * Math.PI * 0.92) + 0.14 * u;
}

export function clavicleCenterY(x: number): number {
  const u = x / CLAVICLE_LATERAL_X;
  return 0.16 * u + 0.12 * Math.sin(u * Math.PI);
}

/** Semiejes transversales (ry = vertical, rz = anteroposterior): medial más grueso, lateral más ancho y aplanado. */
export function clavicleRadii(x: number): { ry: number; rz: number } {
  const t = (x - CLAVICLE_MEDIAL_X) / (CLAVICLE_LATERAL_X - CLAVICLE_MEDIAL_X); // 0..1
  if (t < 0.2) {
    const k = t / 0.2;
    return { ry: 0.62 - 0.18 * k, rz: 0.62 - 0.14 * k };
  }
  if (t < 0.65) {
    const k = (t - 0.2) / 0.45;
    return { ry: 0.44 - 0.07 * k, rz: 0.48 - 0.02 * k };
  }
  const k = (t - 0.65) / 0.35;
  return { ry: 0.37 - 0.08 * k, rz: 0.46 + 0.26 * k };
}

export function clavicleTopY(x: number): number {
  return clavicleCenterY(x) + clavicleRadii(x).ry;
}

export function clavicleBottomY(x: number): number {
  return clavicleCenterY(x) - clavicleRadii(x).ry;
}

export type ClavicleBoneZone =
  | "clavicle-medial" | "clavicle-midshaft" | "clavicle-lateral"
  | "clavicle-ac" | "clavicle-subclavian";

export function clavicleZoneAt(x: number, y: number): ClavicleBoneZone {
  if (x > 4.82) return "clavicle-ac";
  if (x < -1.8) return "clavicle-medial";
  if (x > 2.0) return "clavicle-lateral";
  if (y < clavicleCenterY(x) - 0.18) return "clavicle-subclavian";
  return "clavicle-midshaft";
}

/** Genera un segmento tubular siguiendo la curva en S entre x0 y x1. */
export function clavicleLoft(x0: number, x1: number, opts: { rings?: number; cap0?: boolean; cap1?: boolean } = {}): MeshData {
  const rings = Math.max(2, opts.rings ?? Math.ceil(((x1 - x0) / 0.22)));
  const segs = 28;
  const positions: number[] = [];
  const indices: number[] = [];
  const cols = segs + 1;

  for (let r = 0; r <= rings; r++) {
    const x = x0 + ((x1 - x0) * r) / rings;
    const cy = clavicleCenterY(x);
    const cz = clavicleCenterZ(x);
    const { ry, rz } = clavicleRadii(x);
    for (let k = 0; k <= segs; k++) {
      const th = (2 * Math.PI * k) / segs;
      positions.push(x, cy + ry * Math.sin(th), cz + rz * Math.cos(th));
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let k = 0; k < segs; k++) {
      const i = r * cols + k;
      indices.push(i, i + 1, i + cols, i + 1, i + cols + 1, i + cols);
    }
  }
  const addCap = (x: number, ringIdx: number, flip: boolean) => {
    const center = positions.length / 3;
    positions.push(x, clavicleCenterY(x), clavicleCenterZ(x));
    for (let k = 0; k < segs; k++) {
      const i = ringIdx * cols + k;
      if (flip) indices.push(center, i + 1, i);
      else indices.push(center, i, i + 1);
    }
  };
  if (opts.cap0 !== false) addCap(x0, 0, true);
  if (opts.cap1 !== false) addCap(x1, rings, false);
  return { positions, indices };
}

/** Referencia acromial (extremo lateral de la articulación acromioclavicular). */
export function acromionLandmark(): MeshData {
  return ellipsoid(5.45, clavicleCenterY(CLAVICLE_LATERAL_X) - 0.05, clavicleCenterZ(CLAVICLE_LATERAL_X) - 0.15, 0.55, 0.32, 0.82, 14);
}

export function clavicleWhole(): MeshData {
  return clavicleLoft(CLAVICLE_MEDIAL_X, CLAVICLE_LATERAL_X);
}

// ---------- Fracturas (AO/OTA 15) ----------

export type ClavicleFractureId = "none" | "m2a" | "m2b" | "lat3a";
export type ClaviclePiece = { id: string; mesh: MeshData; displaced: Pose };
export type ClavicleFractureModel = { id: ClavicleFractureId; pieces: ClaviclePiece[] };

export const CLAVICLE_BREAKS = {
  mid: 0.25,
  wedgeFrom: -0.45,
  wedgeTo: 0.75,
  lat: 2.95,
};

export function buildClavicleFracture(id: ClavicleFractureId): ClavicleFractureModel {
  if (id === "none") return { id, pieces: [{ id: "clavicle", mesh: clavicleWhole(), displaced: IDENTITY_POSE }] };

  if (id === "m2a") {
    // 15.2A: diafisaria simple con ascenso medial (ECM) y descenso/acortamiento lateral.
    const x = CLAVICLE_BREAKS.mid;
    return {
      id,
      pieces: [
        {
          id: "medial",
          mesh: clavicleLoft(CLAVICLE_MEDIAL_X, x),
          displaced: { dx: 0.22, dy: 0.68, dz: -0.1, rx: 0, ry: 0, rz: 9 * DEG, pivot: [CLAVICLE_MEDIAL_X, 0, 0] },
        },
        {
          id: "lateral",
          mesh: clavicleLoft(x, CLAVICLE_LATERAL_X),
          displaced: { dx: -0.58, dy: -0.48, dz: 0.18, rx: 0, ry: 0, rz: -8 * DEG, pivot: [x, 0, clavicleCenterZ(x)] },
        },
      ],
    };
  }

  if (id === "m2b") {
    // 15.2B: diafisaria con tercer fragmento en cuña y acortamiento marcado (> 2 cm).
    const { wedgeFrom, wedgeTo } = CLAVICLE_BREAKS;
    return {
      id,
      pieces: [
        {
          id: "medial",
          mesh: clavicleLoft(CLAVICLE_MEDIAL_X, wedgeFrom),
          displaced: { dx: 0.18, dy: 0.72, dz: -0.12, rx: 0, ry: 0, rz: 10 * DEG, pivot: [CLAVICLE_MEDIAL_X, 0, 0] },
        },
        {
          id: "wedge",
          mesh: clavicleLoft(wedgeFrom, wedgeTo),
          displaced: { dx: 0.05, dy: -0.68, dz: 0.35, rx: 24 * DEG, ry: 8 * DEG, rz: -14 * DEG, pivot: [0.15, 0, clavicleCenterZ(0.15)] },
        },
        {
          id: "lateral",
          mesh: clavicleLoft(wedgeTo, CLAVICLE_LATERAL_X),
          displaced: { dx: -0.68, dy: -0.44, dz: 0.15, rx: 0, ry: 0, rz: -7 * DEG, pivot: [wedgeTo, 0, clavicleCenterZ(wedgeTo)] },
        },
      ],
    };
  }

  // lat3a: 15.3A tercio lateral (tipo Neer II) con elevación del fragmento medial.
  const lx = CLAVICLE_BREAKS.lat;
  return {
    id,
    pieces: [
      {
        id: "medial-shaft",
        mesh: clavicleLoft(CLAVICLE_MEDIAL_X, lx),
        displaced: { dx: 0.08, dy: 0.84, dz: -0.1, rx: 0, ry: 0, rz: 10 * DEG, pivot: [CLAVICLE_MEDIAL_X, 0, 0] },
      },
      {
        id: "lateral-end",
        mesh: clavicleLoft(lx, CLAVICLE_LATERAL_X),
        displaced: IDENTITY_POSE,
      },
    ],
  };
}

// ---------- Implantes ----------

/** Construye una placa superior contorneada siguiendo la curva en S de la clavícula. */
function contouredSuperiorPlate(x0: number, x1: number, thickness: number, halfWidth: (x: number) => number): MeshData {
  const rows = Math.max(8, Math.round((x1 - x0) / 0.14));
  const cols = 4;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i <= rows; i++) {
      const x = x0 + ((x1 - x0) * i) / rows;
      const y = clavicleTopY(x) + 0.015 + (layer === 0 ? thickness : 0);
      const cz = clavicleCenterZ(x);
      const hw = halfWidth(x);
      for (let j = 0; j <= cols; j++) {
        positions.push(x, y, cz - hw + (2 * hw * j) / cols);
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

export const SHAFT_PLATE = {
  x: [-2.45, 2.55] as [number, number],
  thickness: 0.11,
  halfWidth: 0.25,
  screws: [-2.05, -1.3, -0.65, 0.9, 1.55, 2.2] as number[],
  screwRadius: 0.085,
};

export function plateShaftMesh(): MeshData {
  return contouredSuperiorPlate(SHAFT_PLATE.x[0], SHAFT_PLATE.x[1], SHAFT_PLATE.thickness, () => SHAFT_PLATE.halfWidth);
}

export const LATERAL_PLATE = {
  x: [0.85, 4.55] as [number, number],
  thickness: 0.1,
  shaftScrews: [1.2, 1.85, 2.5] as number[],
  lateralScrews: [
    { x: 3.45, dz: -0.18 },
    { x: 3.45, dz: 0.18 },
    { x: 4.15, dz: -0.22 },
    { x: 4.15, dz: 0.22 },
  ],
  shaftScrewRadius: 0.085,
  lateralScrewRadius: 0.072,
};

export function lateralPlateHalfWidth(x: number): number {
  return x > 3.15 ? 0.45 : 0.24;
}

export function plateLateralMesh(): MeshData {
  return contouredSuperiorPlate(LATERAL_PLATE.x[0], LATERAL_PLATE.x[1], LATERAL_PLATE.thickness, lateralPlateHalfWidth);
}
