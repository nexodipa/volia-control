import type { RegionContent, SceneId } from "./osteo-region.ts";

export type BoneQuality = "normal" | "osteoporotic";

export interface BoneQualityMeta {
  id: BoneQuality;
  label: string;
  cortexSummary: string;
  screwHold: string;
  voliaGuidance: string;
  alert: string;
}

export const BONE_QUALITY_INFO: Record<BoneQuality, BoneQualityMeta> = {
  normal: {
    id: "normal",
    label: "Hueso sano",
    cortexSummary: "Cortical gruesa y hueso esponjoso denso con buena resistencia a compresión axial.",
    screwHold: "Permite tornillos corticales estándar con compresión interfragmentaria directa.",
    voliaGuidance: "En fracturas simples permite fijación con placa de compresión dinámica o bloqueo selectivo.",
    alert: "Verifica siempre longitud bicortical exacta para aprovechar la segunda cortical.",
  },
  osteoporotic: {
    id: "osteoporotic",
    label: "Osteoporosis",
    cortexSummary: "Cortical adelgazada y menor densidad trabecular, con alto riesgo de aflojamiento o cut-out.",
    screwHold: "Los tornillos convencionales pierden agarre en la cortical delgada; exige estabilidad angular.",
    voliaGuidance: "Indicación ideal para placas bloqueadas anatómicas Volia (LCP/VA), lámina helicoidal PFNA o vástagos cementados.",
    alert: "Hueso porótico: prioriza tornillos bloqueados de ángulo fijo/variable, calcar medial y evita sobreapretar corticales.",
  },
};

export interface LandmarkPin3D {
  id: string;
  zoneId: string;
  label: string;
  pos: [number, number, number];
}

export interface ClipRange {
  axis: "x" | "y" | "z";
  min: number;
  max: number;
  label: string;
}

export const REGION_LANDMARKS_3D: Record<SceneId, LandmarkPin3D[]> = {
  radius: [
    { id: "rad-p1", zoneId: "radius-articular", label: "Carilla articular", pos: [0.95, 0.05, 0.4] },
    { id: "rad-p2", zoneId: "radius-styloid", label: "Estiloides radial", pos: [1.95, 0.2, 0.15] },
    { id: "rad-p3", zoneId: "radius-lister", label: "Tubérculo de Lister", pos: [1.0, 1.35, -1.05] },
    { id: "rad-p4", zoneId: "ulna-styloid", label: "Estiloides cubital", pos: [-1.45, 0.1, -0.15] },
  ],
  tibia: [
    { id: "tib-p1", zoneId: "tibia-plateau", label: "Meseta tibial", pos: [0.0, 17.5, 0.45] },
    { id: "tib-p2", zoneId: "tibia-tuberosity", label: "Tuberosidad tibial", pos: [0.0, 15.2, 1.35] },
    { id: "tib-p3", zoneId: "tibia-shaft-mid", label: "Diáfisis media", pos: [0.0, 8.6, 0.78] },
    { id: "tib-p4", zoneId: "tibia-malleolus-medial", label: "Maléolo medial", pos: [-1.15, 0.45, 0.2] },
  ],
  femur: [
    { id: "fem-p1", zoneId: "femur-head", label: "Cabeza femoral", pos: [4.3, 10.9, 0.4] },
    { id: "fem-p2", zoneId: "femur-neck", label: "Cuello femoral", pos: [2.35, 9.75, 0.25] },
    { id: "fem-p3", zoneId: "femur-trochanter-greater", label: "Trocánter mayor", pos: [-0.9, 9.2, 0.1] },
    { id: "fem-p4", zoneId: "femur-shaft", label: "Diáfisis femoral", pos: [-0.25, 3.6, 0.82] },
  ],
  humerus: [
    { id: "hum-p1", zoneId: "humerus-head", label: "Cabeza humeral", pos: [1.25, 7.6, 0.3] },
    { id: "hum-p2", zoneId: "humerus-greater-tub", label: "Troquíter", pos: [-1.1, 6.75, 0.2] },
    { id: "hum-p3", zoneId: "humerus-surgical-neck", label: "Cuello quirúrgico", pos: [0.05, 4.9, 0.75] },
    { id: "hum-p4", zoneId: "humerus-calcar", label: "Calcar medial", pos: [0.95, 5.15, 0.15] },
  ],
  clavicle: [
    { id: "cla-p1", zoneId: "clavicle-medial", label: "Extremo esternal", pos: [-4.3, 0.35, 0.4] },
    { id: "cla-p2", zoneId: "clavicle-midshaft", label: "Tercio medio", pos: [0.2, 0.15, 0.55] },
    { id: "cla-p3", zoneId: "clavicle-lateral", label: "Tercio lateral", pos: [3.2, 0.25, -0.35] },
    { id: "cla-p4", zoneId: "clavicle-ac", label: "Articulación AC", pos: [4.75, 0.25, 0.05] },
  ],
  ankle: [
    { id: "ank-p1", zoneId: "ankle-lateral-malleolus", label: "Maléolo lateral", pos: [2.05, 0.25, 0.15] },
    { id: "ank-p2", zoneId: "ankle-medial-malleolus", label: "Maléolo medial", pos: [-1.3, 0.35, 0.15] },
    { id: "ank-p3", zoneId: "ankle-syndesmosis", label: "Sindesmosis", pos: [1.25, 1.55, 0.65] },
    { id: "ank-p4", zoneId: "ankle-talus", label: "Cúpula astragalina", pos: [0.15, -0.45, 0.45] },
  ],
  hand: [
    { id: "hnd-p1", zoneId: "mc-head", label: "Cabeza 5.º MC", pos: [0.0, 2.5, 0.48] },
    { id: "hnd-p2", zoneId: "mc-neck", label: "Cuello (foco boxeador)", pos: [0.0, 1.75, 0.45] },
    { id: "hnd-p3", zoneId: "mc-shaft", label: "Diáfisis MC", pos: [0.0, -0.35, 0.42] },
    { id: "hnd-p4", zoneId: "mc-base", label: "Base CMC", pos: [0.0, -2.85, 0.45] },
  ],
  hip: [
    { id: "hip-p1", zoneId: "hip-acetabulum", label: "Acetábulo", pos: [4.75, 11.45, 0.35] },
    { id: "hip-p2", zoneId: "hip-head", label: "Cabeza femoral", pos: [3.65, 10.65, 0.4] },
    { id: "hip-p3", zoneId: "hip-trochanter", label: "Trocánter mayor", pos: [-0.9, 9.2, 0.15] },
    { id: "hip-p4", zoneId: "hip-calcar", label: "Calcar femoral", pos: [0.95, 7.65, 0.25] },
  ],
};

export const REGION_CLIP_RANGES: Record<SceneId, ClipRange> = {
  radius: { axis: "z", min: -1.1, max: 1.8, label: "Corte coronal (canal volar-dorsal)" },
  tibia: { axis: "z", min: -1.4, max: 2.2, label: "Corte coronal (canal medular)" },
  femur: { axis: "z", min: -1.5, max: 2.2, label: "Corte coronal (cuello y canal)" },
  humerus: { axis: "z", min: -1.3, max: 2.0, label: "Corte coronal (cabeza y canal)" },
  clavicle: { axis: "z", min: -1.1, max: 1.6, label: "Corte longitudinal de clavícula" },
  ankle: { axis: "z", min: -1.3, max: 2.0, label: "Corte coronal de mortaja" },
  hand: { axis: "z", min: -0.9, max: 1.3, label: "Corte longitudinal de metacarpiano" },
  hip: { axis: "z", min: -1.6, max: 2.3, label: "Corte coronal de cadera y cotilo" },
};

export function landmarksForRegion(sceneId: SceneId): LandmarkPin3D[] {
  return REGION_LANDMARKS_3D[sceneId] ?? [];
}

export function clipRangeForRegion(sceneId: SceneId): ClipRange {
  return REGION_CLIP_RANGES[sceneId] ?? { axis: "z", min: -1.5, max: 2.0, label: "Corte longitudinal 3D" };
}

export function validateLandmarks3D(
  landmarks: Record<SceneId, LandmarkPin3D[]>,
  clipRanges: Record<SceneId, ClipRange>,
  regions: RegionContent[],
): string[] {
  const errors: string[] = [];
  for (const reg of regions) {
    const pins = landmarks[reg.sceneId];
    if (!Array.isArray(pins) || pins.length < 3) {
      errors.push(`${reg.sceneId}: debe tener al menos 3 etiquetas 3D`);
    } else {
      const seen = new Set<string>();
      for (const pin of pins) {
        if (seen.has(pin.id)) errors.push(`${reg.sceneId}: pin id duplicado '${pin.id}'`);
        seen.add(pin.id);
        if (!reg.zones[pin.zoneId]) {
          errors.push(`${reg.sceneId}: zoneId '${pin.zoneId}' no existe en la región`);
        }
        if (!pin.label || pin.label.length < 3) errors.push(`${pin.id}: etiqueta vacía`);
        if (!Array.isArray(pin.pos) || pin.pos.length !== 3 || !pin.pos.every(Number.isFinite)) {
          errors.push(`${pin.id}: coordenada pos inválida`);
        }
      }
    }

    const clip = clipRanges[reg.sceneId];
    if (!clip) {
      errors.push(`${reg.sceneId}: falta ClipRange`);
    } else if (!(clip.min < clip.max) || !clip.label) {
      errors.push(`${reg.sceneId}: ClipRange inválido`);
    }
  }
  return errors;
}
