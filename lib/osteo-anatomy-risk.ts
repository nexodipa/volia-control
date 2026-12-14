import type { RegionContent, SceneId } from "./osteo-region.ts";

export type RiskKind = "artery" | "nerve" | "tendon";

export interface AnatomyRiskStructure {
  id: string;
  name: string;
  kind: RiskKind;
  radius: number;
  points: [number, number, number][];
  warning: string;
}

/** Estructuras anatómicas neurovasculares y tendinosas en riesgo por región (coordenadas del visor 3D). */
export const ANATOMY_RISKS: Record<SceneId, AnatomyRiskStructure[]> = {
  radius: [
    {
      id: "rad-fpl",
      name: "Tendón flexor largo del pulgar (FPL)",
      kind: "tendon",
      radius: 0.085,
      points: [
        [1.25, 5.8, 0.92],
        [1.22, 3.4, 1.02],
        [1.35, 1.1, 1.15],
        [1.65, -1.2, 1.18],
      ],
      warning: "Colocar la placa distal a la watershed line produce desgaste y rotura tardía del FPL.",
    },
    {
      id: "rad-median",
      name: "Nervio mediano (túnel carpiano volar)",
      kind: "nerve",
      radius: 0.095,
      points: [
        [0.15, 5.8, 1.05],
        [0.08, 3.2, 1.12],
        [-0.05, 0.9, 1.18],
        [-0.12, -1.6, 1.16],
      ],
      warning: "Separa suavemente hacia cubital con retractor romo; evita tracción prolongada o atrapamiento volar.",
    },
    {
      id: "rad-extensors",
      name: "Tendones extensores dorsales (EPL · III compartimento)",
      kind: "tendon",
      radius: 0.085,
      points: [
        [0.75, 5.5, -0.86],
        [0.82, 2.8, -0.94],
        [0.98, 0.7, -1.04],
        [1.18, -1.4, -0.98],
      ],
      warning: "Una broca o tornillo que protruya > 1 mm en la cortical dorsal perfora el EPL junto al tubérculo de Lister.",
    },
  ],
  tibia: [
    {
      id: "tib-ant-nv",
      name: "Arteria tibial anterior y nervio peroneo profundo",
      kind: "artery",
      radius: 0.11,
      points: [
        [1.15, 16.0, 0.2],
        [1.18, 11.2, 0.35],
        [1.08, 6.4, 0.55],
        [0.85, 1.6, 0.72],
      ],
      warning: "Discurre junto a la membrana interósea lateral; ten cuidado al pasar pines de fijador o brocas posterolaterales.",
    },
    {
      id: "tib-cpn",
      name: "Nervio peroneo común (cuello del peroné)",
      kind: "nerve",
      radius: 0.105,
      points: [
        [2.25, 17.5, -0.8],
        [2.45, 15.8, -0.35],
        [2.38, 14.1, 0.25],
        [1.85, 12.2, 0.55],
      ],
      warning: "Zona de alto riesgo lateral proximal: no coloques pines Schanz ni tornillos bicorticales sobre el cuello peroneo.",
    },
    {
      id: "tib-saphenous",
      name: "Nervio y vena safena interna (cara medial)",
      kind: "nerve",
      radius: 0.09,
      points: [
        [-1.18, 15.2, 0.55],
        [-1.22, 10.5, 0.52],
        [-1.15, 5.4, 0.45],
        [-1.08, 1.4, 0.32],
      ],
      warning: "Subcutáneo en cara anteromedial; disección roma en placas MIPO para evitar neurinoma doloroso.",
    },
  ],
  femur: [
    {
      id: "fem-mcf",
      name: "Arteria circunfleja femoral medial (retinacular)",
      kind: "artery",
      radius: 0.12,
      points: [
        [-0.2, 9.1, -0.92],
        [1.35, 9.6, -0.78],
        [2.8, 10.3, -0.45],
        [3.95, 10.85, 0.05],
      ],
      warning: "Principal aporte vascular de la cabeza femoral; protege el cuello posterior durante reducción cerrada o abierta.",
    },
    {
      id: "fem-sciatic",
      name: "Nervio ciático (plano posterior profundo)",
      kind: "nerve",
      radius: 0.14,
      points: [
        [1.1, 13.0, -1.65],
        [1.0, 9.6, -1.55],
        [0.85, 5.8, -1.45],
        [0.75, 1.8, -1.38],
      ],
      warning: "Evita protrusión posterior excesiva de brocas cefálicas, retractores o tracción sostenida en extensión.",
    },
    {
      id: "fem-femoral-a",
      name: "Arteria femoral profunda / perforantes",
      kind: "artery",
      radius: 0.13,
      points: [
        [1.85, 11.4, 1.35],
        [1.65, 8.2, 1.25],
        [1.38, 4.8, 1.1],
        [1.18, 1.5, 0.95],
      ],
      warning: "Al perforar pernos de bloqueo distal o cerclajes en diáfisis, controla la salida de la cortical medial.",
    },
  ],
  humerus: [
    {
      id: "hum-axillary",
      name: "Nervio axilar (circunflejo posterior-lateral)",
      kind: "nerve",
      radius: 0.11,
      points: [
        [0.65, 5.1, -0.98],
        [-0.75, 4.7, -0.88],
        [-1.32, 4.5, 0.05],
        [-1.12, 4.6, 0.88],
      ],
      warning: "Cruza horizontalmente a ~5 cm del acromion sobre el cuello quirúrgico; protege la rama bajo la placa PHILOS MIPO.",
    },
    {
      id: "hum-biceps",
      name: "Tendón de la porción larga del bíceps",
      kind: "tendon",
      radius: 0.1,
      points: [
        [0.25, 7.1, 0.96],
        [0.18, 5.4, 1.05],
        [0.12, 3.2, 0.95],
        [0.05, 0.5, 0.86],
      ],
      warning: "La placa lateral anatómica debe quedar posterior/lateral a la corredera bicipital sin atrapar el tendón.",
    },
    {
      id: "hum-ach",
      name: "Arteria circunfleja humeral anterior",
      kind: "artery",
      radius: 0.095,
      points: [
        [0.92, 5.2, 0.72],
        [0.35, 5.4, 0.98],
        [-0.45, 5.5, 0.85],
        [-1.02, 5.6, 0.35],
      ],
      warning: "Evita denudar el periostio de la corredera y región posteromedial para no comprometer la vascularización cefálica.",
    },
  ],
  clavicle: [
    {
      id: "cla-subclavian",
      name: "Arteria y vena subclavia (bajo tercio medio)",
      kind: "artery",
      radius: 0.14,
      points: [
        [-3.2, -0.68, -0.15],
        [-1.1, -0.78, -0.05],
        [0.85, -0.74, 0.05],
        [2.9, -0.82, 0.18],
      ],
      warning: "Peligro vital al perforar placas superiores en tercio medio: usa siempre tope de broca y retractor romo inferior.",
    },
    {
      id: "cla-plexus",
      name: "Plexo braquial (troncos supraclaviculares)",
      kind: "nerve",
      radius: 0.12,
      points: [
        [-2.1, 0.1, -0.88],
        [-0.4, -0.45, -0.78],
        [1.2, -0.75, -0.58],
        [2.7, -1.05, -0.42],
      ],
      warning: "Un tornillo excesivamente largo inferiormente o una reducción con fragmento desplazado irrita los troncos.",
    },
    {
      id: "cla-cephalic",
      name: "Vena cefálica (surco deltopectoral lateral)",
      kind: "artery",
      radius: 0.085,
      points: [
        [3.65, -0.52, 0.55],
        [3.95, -0.95, 0.72],
        [4.25, -1.55, 0.82],
      ],
      warning: "Identifica y separa lateralmente en abordajes del extremo lateral clavicular.",
    },
  ],
  ankle: [
    {
      id: "ank-spn",
      name: "Nervio peroneo superficial (rama cutánea anterolateral)",
      kind: "nerve",
      radius: 0.085,
      points: [
        [1.55, 5.2, 0.82],
        [1.42, 3.1, 0.95],
        [1.18, 1.2, 1.05],
        [0.85, -0.5, 1.15],
      ],
      warning: "Cruza el borde anterior en el tercio distal del peroné; protege en el plano subcutáneo al labrar el abordaje lateral.",
    },
    {
      id: "ank-peroneal",
      name: "Tendones peroneos (corredera retromaleolar lateral)",
      kind: "tendon",
      radius: 0.1,
      points: [
        [2.25, 4.4, -0.42],
        [2.28, 2.2, -0.48],
        [2.18, 0.45, -0.52],
        [1.92, -0.85, -0.42],
      ],
      warning: "En placas antiglide posteriores evita que tornillos distales o bordes prominentes rocen los tendones peroneos.",
    },
    {
      id: "ank-ptib",
      name: "Paquete tibial posterior (retromaleolar medial)",
      kind: "artery",
      radius: 0.11,
      points: [
        [-1.35, 4.2, -0.62],
        [-1.42, 2.0, -0.65],
        [-1.38, 0.25, -0.58],
        [-1.22, -0.95, -0.45],
      ],
      warning: "Mantén los tornillos maleolares mediales dentro del plano anatómico del maléolo tibial.",
    },
  ],
  hand: [
    {
      id: "hnd-extensor",
      name: "Tendón extensor del 5.º dedo (EDM/EDC dorsal)",
      kind: "tendon",
      radius: 0.065,
      points: [
        [0.05, -3.3, 0.58],
        [0.04, -1.0, 0.62],
        [0.02, 1.1, 0.64],
        [0.0, 3.1, 0.6],
      ],
      warning: "Usa miniplacas de perfil mínimo y sutura cuidadosamente la banda sagital / aparato extensor tras fijar.",
    },
    {
      id: "hnd-ulnar-branch",
      name: "Rama sensitiva dorsal del nervio cubital",
      kind: "nerve",
      radius: 0.055,
      points: [
        [-0.42, -3.4, 0.35],
        [-0.48, -1.4, 0.42],
        [-0.44, 0.7, 0.45],
        [-0.36, 2.4, 0.38],
      ],
      warning: "Discurre por el borde dorsocubital del 5.º metacarpiano; protege con disección longitudinal roma.",
    },
    {
      id: "hnd-flexor",
      name: "Tendones flexores y polea A1 (plano palmar)",
      kind: "tendon",
      radius: 0.07,
      points: [
        [0.0, -3.2, -0.58],
        [0.0, -0.9, -0.6],
        [0.0, 1.2, -0.58],
        [0.0, 2.9, -0.55],
      ],
      warning: "Los minitornillos que protruyen en la cortical palmar enganchan los flexores y causan dedo en resorte o rotura.",
    },
  ],
  hip: [
    {
      id: "hip-iliac",
      name: "Vasos ilíacos externos (cuadrante anterosuperior)",
      kind: "artery",
      radius: 0.16,
      points: [
        [5.25, 13.6, 1.25],
        [4.95, 12.1, 1.45],
        [4.55, 10.6, 1.55],
        [4.25, 9.0, 1.58],
      ],
      warning: "CUADRANTE PROHIBIDO (Wasielewski): nunca perfores tornillos acetabulares en el cuadrante anterosuperior.",
    },
    {
      id: "hip-sciatic",
      name: "Nervio ciático (aspecto posterior cadera)",
      kind: "nerve",
      radius: 0.15,
      points: [
        [2.95, 13.5, -1.72],
        [2.65, 11.1, -1.68],
        [2.25, 8.6, -1.62],
        [1.85, 5.8, -1.55],
      ],
      warning: "Protege con retractor suave detrás de la columna posterior durante el abordaje y fresado acetabular.",
    },
    {
      id: "hip-obturator",
      name: "Vasos obturadores (cuadrante anteroinferior)",
      kind: "artery",
      radius: 0.11,
      points: [
        [5.1, 10.2, 0.85],
        [4.75, 9.3, 1.05],
        [4.2, 8.4, 1.15],
      ],
      warning: "Coloca los tornillos de copa exclusivamente en el cuadrante seguro posterosuperior.",
    },
  ],
};

export function risksForRegion(sceneId: SceneId): AnatomyRiskStructure[] {
  return ANATOMY_RISKS[sceneId] ?? [];
}

export function validateAnatomyRisks(
  risks: Record<SceneId, AnatomyRiskStructure[]>,
  regions: RegionContent[],
): string[] {
  const errors: string[] = [];
  for (const reg of regions) {
    const list = risks[reg.sceneId];
    if (!Array.isArray(list) || list.length < 2) {
      errors.push(`${reg.sceneId}: faltan estructuras anatómicas de riesgo`);
      continue;
    }
    const seen = new Set<string>();
    for (const item of list) {
      if (seen.has(item.id)) errors.push(`${reg.sceneId}: id duplicado '${item.id}'`);
      seen.add(item.id);
      if (!item.name || item.name.length < 5) errors.push(`${item.id}: nombre inválido`);
      if (!item.warning || item.warning.length < 15) errors.push(`${item.id}: advertencia muy corta`);
      if (!(item.radius > 0 && item.radius < 0.5)) errors.push(`${item.id}: radio inválido (${item.radius})`);
      if (!Array.isArray(item.points) || item.points.length < 3) {
        errors.push(`${item.id}: debe tener al menos 3 puntos`);
        continue;
      }
      for (const p of item.points) {
        if (!Array.isArray(p) || p.length !== 3 || !p.every((n) => typeof n === "number" && Number.isFinite(n))) {
          errors.push(`${item.id}: punto 3D inválido`);
        }
      }
    }
  }
  return errors;
}
