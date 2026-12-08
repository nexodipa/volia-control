// Geometría procedural del tobillo derecho (tibia distal, peroné distal y astrágalo) para Volia Labs. Sin dependencias.
// Escala: 1 unidad = 1.5 cm. Ejes: x = lateral/peroné (+) / medial (−), y = proximal (+), z = anterior (+) / posterior (−).
import {
  IDENTITY_POSE, ellipsoid, interpolateSection, loft, mergeMeshData,
  type MeshData, type Pose, type Section,
} from "./osteo-geometry.ts";

const DEG = Math.PI / 180;
export const UNIT_CM = 1.5;
export const ANKLE_TOP = 9.0;
export const PLAFOND_Y = 0.5;
export const MEDIAL_TIP_Y = -0.85;
export const FIBULA_TIP_Y = -1.25;

export const TIBIA_SECTIONS: Section[] = [
  { y: PLAFOND_Y, rx: 1.52, rz: 1.25, cx: -0.35, cz: 0.05 },
  { y: 1.6, rx: 1.38, rz: 1.12, cx: -0.32, cz: 0.05 },
  { y: 3.4, rx: 1.02, rz: 0.96, cx: -0.26, cz: 0.04 },
  { y: 6.2, rx: 0.88, rz: 0.88, cx: -0.22, cz: 0.04 },
  { y: ANKLE_TOP, rx: 0.86, rz: 0.86, cx: -0.22, cz: 0.04 },
];

export const FIBULA_SECTIONS: Section[] = [
  { y: FIBULA_TIP_Y, rx: 0.32, rz: 0.48, cx: 1.78, cz: -0.25 },
  { y: -0.3, rx: 0.46, rz: 0.62, cx: 1.76, cz: -0.24 },
  { y: 0.8, rx: 0.44, rz: 0.54, cx: 1.70, cz: -0.22 },
  { y: 2.8, rx: 0.38, rz: 0.42, cx: 1.64, cz: -0.20 },
  { y: 6.0, rx: 0.36, rz: 0.38, cx: 1.62, cz: -0.18 },
  { y: ANKLE_TOP, rx: 0.36, rz: 0.38, cx: 1.62, cz: -0.18 },
];

export const MEDIAL_MALLEOLUS_SECTIONS: Section[] = [
  { y: MEDIAL_TIP_Y, rx: 0.24, rz: 0.48, cx: -1.55, cz: 0.06 },
  { y: -0.1, rx: 0.36, rz: 0.68, cx: -1.52, cz: 0.06 },
  { y: 0.65, rx: 0.42, rz: 0.78, cx: -1.45, cz: 0.06 },
];

export type AnkleBoneZone =
  | "ankle-lateral-malleolus"
  | "ankle-medial-malleolus"
  | "ankle-syndesmosis"
  | "ankle-plafond"
  | "ankle-talus"
  | "ankle-fibula-shaft";

export function ankleFibulaZoneAt(_x: number, y: number): AnkleBoneZone {
  if (y < 0.75) return "ankle-lateral-malleolus";
  if (y <= 2.65) return "ankle-syndesmosis";
  return "ankle-fibula-shaft";
}

export function ankleTibiaZoneAt(x: number, y: number): AnkleBoneZone {
  if (y < 0.55 || (x < -1.18 && y < 1.0)) return "ankle-medial-malleolus";
  if (y <= 1.35) return "ankle-plafond";
  if (x > 0.45 && y <= 2.75) return "ankle-syndesmosis";
  return "ankle-plafond";
}

// ---------- Huesos ----------

const tibiaLoft = (y0: number, y1: number) =>
  loft(TIBIA_SECTIONS, y0, y1, { cap0: "flat", cap1: "flat", rings: Math.max(2, Math.ceil((y1 - y0) / 0.45)) });

const medialMalleolusLoft = (y0: number, y1: number) =>
  loft(MEDIAL_MALLEOLUS_SECTIONS, y0, y1, { cap0: "flat", cap1: "flat", rings: 6 });

const fibulaLoft = (y0: number, y1: number) =>
  loft(FIBULA_SECTIONS, y0, y1, { cap0: "flat", cap1: "flat", rings: Math.max(2, Math.ceil((y1 - y0) / 0.4)) });

export function talusBody(): MeshData {
  return ellipsoid(-0.1, -0.82, 0.02, 1.2, 0.74, 1.12, 16);
}

export function tibiaDistalWhole(): MeshData {
  return mergeMeshData(tibiaLoft(PLAFOND_Y, ANKLE_TOP), medialMalleolusLoft(MEDIAL_TIP_Y, 0.65));
}

export function fibulaDistalWhole(): MeshData {
  return fibulaLoft(FIBULA_TIP_Y, ANKLE_TOP);
}

// ---------- Fracturas (AO/OTA 44A-44C) ----------

export type AnkleFractureId = "none" | "a1" | "b2" | "c1";
export type AnklePiece = { id: string; zone: "tibia" | "fibula" | "talus"; mesh: MeshData; displaced: Pose };
export type AnkleFractureModel = { id: AnkleFractureId; pieces: AnklePiece[] };

export const ANKLE_BREAKS = {
  a1FibulaY: -0.1,
  b2FibulaY: 1.05,
  b2MedialY: -0.05,
  c1FibulaY: 3.85,
};

export function buildAnkleFracture(id: AnkleFractureId): AnkleFractureModel {
  if (id === "none") {
    return {
      id,
      pieces: [
        { id: "tibia", zone: "tibia", mesh: tibiaDistalWhole(), displaced: IDENTITY_POSE },
        { id: "fibula", zone: "fibula", mesh: fibulaDistalWhole(), displaced: IDENTITY_POSE },
        { id: "talus", zone: "talus", mesh: talusBody(), displaced: IDENTITY_POSE },
      ],
    };
  }

  if (id === "a1") {
    // 44A1: fractura infrasindesmal de la punta del maléolo lateral.
    const y = ANKLE_BREAKS.a1FibulaY;
    return {
      id,
      pieces: [
        { id: "tibia", zone: "tibia", mesh: tibiaDistalWhole(), displaced: IDENTITY_POSE },
        { id: "fibula-prox", zone: "fibula", mesh: fibulaLoft(y, ANKLE_TOP), displaced: IDENTITY_POSE },
        {
          id: "fibula-tip",
          zone: "fibula",
          mesh: fibulaLoft(FIBULA_TIP_Y, y),
          displaced: { dx: 0.28, dy: -0.36, dz: 0.08, rx: 6 * DEG, ry: 0, rz: -14 * DEG, pivot: [1.75, y, -0.24] },
        },
        { id: "talus", zone: "talus", mesh: talusBody(), displaced: IDENTITY_POSE },
      ],
    };
  }

  if (id === "b2") {
    // 44B2: bimaleolar transsindesmal con desplazamiento lateral de maléolo externo, interno y astrágalo.
    const fy = ANKLE_BREAKS.b2FibulaY;
    const my = ANKLE_BREAKS.b2MedialY;
    return {
      id,
      pieces: [
        {
          id: "tibia-shaft",
          zone: "tibia",
          mesh: mergeMeshData(tibiaLoft(PLAFOND_Y, ANKLE_TOP), medialMalleolusLoft(my, 0.65)),
          displaced: IDENTITY_POSE,
        },
        {
          id: "medial-frag",
          zone: "tibia",
          mesh: medialMalleolusLoft(MEDIAL_TIP_Y, my),
          displaced: { dx: 0.34, dy: -0.28, dz: 0.06, rx: 0, ry: 0, rz: -11 * DEG, pivot: [-1.52, my, 0.06] },
        },
        { id: "fibula-prox", zone: "fibula", mesh: fibulaLoft(fy, ANKLE_TOP), displaced: IDENTITY_POSE },
        {
          id: "fibula-dist",
          zone: "fibula",
          mesh: fibulaLoft(FIBULA_TIP_Y, fy),
          displaced: { dx: 0.44, dy: 0.24, dz: -0.22, rx: -8 * DEG, ry: 12 * DEG, rz: -12 * DEG, pivot: [1.7, fy, -0.22] },
        },
        {
          id: "talus",
          zone: "talus",
          mesh: talusBody(),
          displaced: { dx: 0.42, dy: -0.08, dz: -0.08, rx: 0, ry: 0, rz: -7 * DEG, pivot: [-0.1, -0.82, 0.02] },
        },
      ],
    };
  }

  // c1: 44C1 suprasindesmal con apertura de la sindesmosis y acortamiento del peroné.
  const fy = ANKLE_BREAKS.c1FibulaY;
  return {
    id,
    pieces: [
      { id: "tibia", zone: "tibia", mesh: tibiaDistalWhole(), displaced: IDENTITY_POSE },
      { id: "fibula-prox", zone: "fibula", mesh: fibulaLoft(fy, ANKLE_TOP), displaced: IDENTITY_POSE },
      {
        id: "fibula-dist",
        zone: "fibula",
        mesh: fibulaLoft(FIBULA_TIP_Y, fy),
        displaced: { dx: 0.48, dy: 0.34, dz: -0.14, rx: 0, ry: 10 * DEG, rz: -10 * DEG, pivot: [1.64, fy, -0.2] },
      },
      {
        id: "talus",
        zone: "talus",
        mesh: talusBody(),
        displaced: { dx: 0.46, dy: -0.1, dz: 0, rx: 0, ry: 0, rz: -6 * DEG, pivot: [-0.1, -0.82, 0.02] },
      },
    ],
  };
}

// ---------- Referencias de corteza e implantes ----------

export function fibulaLateralX(y: number): number {
  const s = interpolateSection(FIBULA_SECTIONS, y);
  return (s.cx ?? 0) + s.rx;
}

export function fibulaMedialX(y: number): number {
  const s = interpolateSection(FIBULA_SECTIONS, y);
  return (s.cx ?? 0) - s.rx;
}

export function fibulaCenterZ(y: number): number {
  return interpolateSection(FIBULA_SECTIONS, y).cz ?? -0.22;
}

export const FIBULA_PLATE = {
  y: [-0.95, 5.1] as [number, number],
  thickness: 0.1,
  distalScrews: [
    { y: -0.6, dz: -0.16 },
    { y: -0.6, dz: 0.16 },
    { y: 0.1, dz: -0.18 },
    { y: 0.1, dz: 0.18 },
  ],
  proximalScrews: [1.9, 3.0, 4.4] as number[],
  distalRadius: 0.068,
  proximalRadius: 0.082,
};

function fibulaLateralPlateMesh(y0: number, y1: number, thickness: number, halfWidth: (y: number) => number): MeshData {
  const rows = Math.max(8, Math.round((y1 - y0) / 0.14));
  const cols = 4;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i <= rows; i++) {
      const y = y0 + ((y1 - y0) * i) / rows;
      const x = fibulaLateralX(y) + 0.015 + (layer === 0 ? thickness : 0);
      const cz = fibulaCenterZ(y);
      const hw = halfWidth(y);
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

export function plateFibulaMesh(): MeshData {
  return fibulaLateralPlateMesh(FIBULA_PLATE.y[0], FIBULA_PLATE.y[1], FIBULA_PLATE.thickness, (y) => (y < 0.7 ? 0.36 : 0.24));
}

export const THIRD_TUBULAR = {
  y: [-0.35, 5.45] as [number, number],
  thickness: 0.08,
  halfWidth: 0.22,
  screws: [-0.05, 0.75, 2.35, 4.35, 5.05] as number[],
  syndesmosisScrew: {
    from: [fibulaLateralX(1.55) + 0.12, 1.55, fibulaCenterZ(1.55)] as [number, number, number],
    to: [-0.85, 1.68, 0.28] as [number, number, number],
    radius: 0.088,
  },
};

export function plateThirdTubularMesh(): MeshData {
  return fibulaLateralPlateMesh(THIRD_TUBULAR.y[0], THIRD_TUBULAR.y[1], THIRD_TUBULAR.thickness, () => THIRD_TUBULAR.halfWidth);
}

export const MEDIAL_SCREWS = [
  { from: [-1.72, -0.58, -0.14] as [number, number, number], to: [-0.45, 1.55, -0.05] as [number, number, number], radius: 0.095 },
  { from: [-1.72, -0.52, 0.22] as [number, number, number], to: [-0.42, 1.58, 0.22] as [number, number, number], radius: 0.095 },
];
