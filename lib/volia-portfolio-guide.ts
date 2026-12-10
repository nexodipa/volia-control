// Guía integral de todo lo que hace Volia S.A.S. (portafolio de osteosíntesis, prótesis y soporte quirúrgico).
// Se alimenta directamente de VOLIA_SYSTEMS y FICHAS_BASE sin exponer precios, costos ni datos privados.
import { FICHAS_BASE } from "./fichas-data.ts";
import type { FamilyId } from "./osteo-catalog.ts";
import { VOLIA_SYSTEMS } from "./volia-system-catalog.ts";

export type VoliaPortfolioLine = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  description: string;
  highlights: string[];
  systemsCountLabel: string;
  systemsSample: string[];
  surgeonChecklist: string[];
  regionLink?: string;
  catalogFamily?: FamilyId;
};

const systemsIn = (...categories: string[]): string[] =>
  VOLIA_SYSTEMS.filter((s) => categories.includes(s.category)).map((s) => s.name);

const platesSystems = systemsIn(
  "SISTEMAS DE PLACAS PARA RADIO DISTAL",
  "SISTEMAS DE PLACAS PARA HUMERO",
  "SISTEMAS DE PLACAS PARA TIBIA PERONE MIEMBRO INFERIOR",
  "SISTEMAS DE PLACAS PARA CLAVICULA",
  "SISTEMAS DE PLACAS PEQUEÑOS FRAGMENTOS",
);

const miniSystems = systemsIn(
  "SISTEMAS DE PLACAS PIE Y MANO 1,5",
  "SISTEMAS DE PLACAS PIE Y MANO 2,0",
  "SISTEMAS DE PLACAS PIE Y MANO 2,4",
  "SISTEMAS DE PLACAS MINI Y PEQUEÑAS ARTICULACIONES 2,7",
);

const nailSystems = systemsIn("CLAVOS");
const hipProducts = FICHAS_BASE.map((f) => f.nombre);

export const VOLIA_PORTFOLIO_LINES: VoliaPortfolioLine[] = [
  {
    id: "placas-anatomicas",
    title: "Placas anatómicas bloqueadas y pequeños fragmentos",
    subtitle: "Radio distal, húmero proximal/distal, clavícula, tibia, peroné y fémur",
    image: "/atlas/linea-placas.webp",
    description: "Línea principal de Volia para osteosíntesis periarticular y diafisaria. Incluye placas precontorneadas con bloqueo estándar y de ángulo variable (2.4, 2.7, 3.5 y 4.5 mm) diseñadas para acompañar la anatomía del hueso sin irritar tendones.",
    highlights: [
      "Radio distal (MR-VA y AVL volar/dorsal), húmero tipo PHILOS, clavícula en S y lateral, tibia proximal/distal, peroné distal y tobillo.",
      "Placas generales LCP 3.5, tercio de caña (tobillo/peroné) y reconstrucción bloqueada.",
      "Disponibilidad por lateralidad (derecha/izquierda) y variedad de longitudes en caja quirúrgica.",
    ],
    systemsCountLabel: `${platesSystems.length} sistemas registrados en catálogo Volia`,
    systemsSample: platesSystems,
    surgeonChecklist: [
      "Confirmar segmento anatómico exacto y lateralidad (derecho o izquierdo).",
      "Verificar diámetro del sistema (2.4/2.7 mm muñeca vs 3.5 mm húmero/clavícula/pequeños fragmentos vs 4.5 mm miembro inferior).",
      "Revisar número de orificios necesarios según la extensión diafisaria del trazo.",
    ],
    regionLink: "radius",
    catalogFamily: "placas-anatomicas",
  },
  {
    id: "miniplacas-mano-pie",
    title: "Miniplacas y pequeñas articulaciones (1.5 a 2.7 mm)",
    subtitle: "Cirugía de mano, muñeca fina, antepié, calcáneo y fragmentos pequeños",
    image: "/atlas/linea-miniplacas.webp",
    description: "Sistemas de bajo perfil pensados para falanges, metacarpianos, metatarsianos y pequeños fragmentos articulares donde los tejidos blandos exigen mínima prominencia metálica.",
    highlights: [
      "Módulos completos en diámetros 1.5 mm, 2.0 mm, 2.4 mm y 2.7 mm.",
      "Geometrías en T, Y, H, L, condilares y rectas de adaptación.",
      "Instrumental de precisión con brocas finas y tornillería cortical/bloqueada milimétrica.",
    ],
    systemsCountLabel: `${miniSystems.length} sistemas de miniplacas en catálogo Volia`,
    systemsSample: miniSystems,
    surgeonChecklist: [
      "No mezclar cajas de 1.5, 2.0, 2.4 y 2.7 mm: cada diámetro usa su propia guía, broca y destornillador.",
      "Confirmar si la placa requiere ángulo fijo o adaptación moldeable.",
      "Asegurar rango completo de tornillos cortos (6 a 22 mm) en caja.",
    ],
    regionLink: "hand",
    catalogFamily: "miniplacas",
  },
  {
    id: "clavos-endomedulares",
    title: "Clavos endomedulares y cefalomedulares",
    subtitle: "Fémur proximal (cadera), fémur diafisario, tibia y húmero",
    image: "/atlas/linea-clavos.webp",
    description: "Tutores intramedulares en titanio y acero quirúrgico para fracturas de huesos largos y región trocantérica de cadera, permitiendo abordajes mínimamente invasivos y reparto axial de cargas.",
    highlights: [
      "Clavos cefalomedulares estándar y largos para fracturas 31A1–31A3 de cadera.",
      "Clavos encerrojados tibiales y femorales con bloqueos proximales y distales.",
      "Clavos endomedulares de húmero estándar y multidireccionales de titanio.",
    ],
    systemsCountLabel: `${nailSystems.length} líneas principales de clavos + versiones anatómicas HECAM`,
    systemsSample: [...nailSystems, "Clavo endomedular de húmero multidireccional de titanio", "Clavo elástico de titanio (TEN)"],
    surgeonChecklist: [
      "Medir en radiografía preoperatoria el diámetro del canal medular y la longitud total requerida.",
      "En cadera (cefalomedular): confirmar ángulo cervicodiafisario (~130°) y longitud del tornillo/espiral cefálica.",
      "Comprobar disponibilidad del arco guía proximal y pernos de bloqueo estático/dinámico.",
    ],
    regionLink: "femur",
    catalogFamily: "cefalomedulares",
  },
  {
    id: "fijacion-externa",
    title: "Fijación externa modular y control de daños",
    subtitle: "Antebrazo, muñeca, húmero, tibia, fémur, pelvis y sistemas circulares",
    image: "/atlas/linea-fijacion-externa.webp",
    description: "Soluciones rápidas y estables para fracturas expuestas, politraumatismo, edema severo o alargamientos óseos cuando las partes blandas impiden colocar una placa o clavo definitivo inmediato.",
    highlights: [
      "Fijadores externos descartables/modulares por segmento (muñeca, húmero, tibia, fémur, pelvis).",
      "Pines de Schanz autorroscantes, rótulas articuladas y barras de acero o fibra de carbono.",
      "Soporte para sistemas circulares tipo Ilizarov y corrección progresiva.",
    ],
    systemsCountLabel: "Cobertura completa de fijación externa en programación HECAM",
    systemsSample: [
      "Fijador externo puente para radio distal / antebrazo",
      "Fijador externo lineal para tibia y fémur",
      "Fijador externo para húmero",
      "Fijador externo circular tipo Ilizarov",
    ],
    surgeonChecklist: [
      "Definir si es fijación temporal (puente articular) o definitiva.",
      "Confirmar diámetro de pines de Schanz (3.0–3.5 mm antebrazo vs 4.5–5.0 mm miembro inferior).",
      "Verificar cantidad de rótulas y longitud de barras necesarias para el montaje.",
    ],
    regionLink: "tibia",
    catalogFamily: "fijadores",
  },
  {
    id: "artroplastia-cadera",
    title: "Artroplastia de cadera y componentes protésicos",
    subtitle: "Hemiartroplastia bipolar, vástagos cementados/no cementados y acetábulo",
    image: "/atlas/linea-protesis-cadera.webp",
    description: "Componentes de reemplazo articular de cadera (línea Osteotech / fichas técnicas Volia) en aleación cromo-cobalto, titanio con recubrimiento poroso y polietileno entrecruzado para fracturas intracapsulares y artrosis.",
    highlights: [
      "Cabezas bipolares (38 a 54 mm externos) y cabezas modulares.",
      "Vástagos femorales largos cementados con collar, autobloqueantes con soporte en calcar y no cementados con recubrimiento.",
      "Copas acetabulares de 3 orificios, insertos, cótilos con ceja antiluxante y tornillos de esponjosa 6.5 mm.",
    ],
    systemsCountLabel: `${hipProducts.length} componentes protésicos con ficha técnica base`,
    systemsSample: hipProducts,
    surgeonChecklist: [
      "Diferenciar si el cirujano planifica hemiartroplastia bipolar o prótesis total de cadera.",
      "Verificar tallas de prueba, diámetro de cabeza (22 / 28 mm interno; 38–54 mm externo) y cuello (S, M, L, XL).",
      "Confirmar si requiere cemento óseo con antibiótico y restrictor de cemento.",
    ],
    regionLink: "hip",
    catalogFamily: "protesis",
  },
  {
    id: "soporte-operativo-volia",
    title: "Soporte quirúrgico, fichas técnicas y gestión hospitalaria Volia",
    subtitle: "Qué hace el equipo Volia antes, durante y después de cada cirugía o pliego",
    image: "/atlas/hero-osteosintesis.webp",
    description: "Volia S.A.S. no solo provee implantes: acompaña la trazabilidad técnica, regulatoria (ARCSA), compatibilidad de instrumental en quirófano y análisis de pliegos públicos (HECAM / SERCOP).",
    highlights: [
      "Lectura técnica de pliegos e ítems hospitalarios (diferenciando titanio vs acero quirúrgico, ángulo variable vs fijo).",
      "Preparación de cajas estériles y control de lotes, caducidad y medidas completas antes del ingreso a quirófano.",
      "Elaboración de fichas técnicas estandarizadas, certificados de trazabilidad y soporte documental ARCSA.",
    ],
    systemsCountLabel: "Cobertura integral comercial, regulatoria y formativa",
    systemsSample: [
      "Trazabilidad por lote y registro sanitario ARCSA",
      "Préstamo y verificación de instrumental quirúrgico completo",
      "Asesoría en especificaciones técnicas HECAM y SERCOP",
      "Capacitación interna del equipo comercial y soporte al especialista",
    ],
    surgeonChecklist: [
      "Antes de cotizar: revisar material exigido en el pliego (acero vs titanio) y si incluye tornillería.",
      "Antes de cirugía: confirmar lado, rango de tallas, estéril vs no estéril y respaldo de instrumental.",
      "Después de cirugía: conciliar consumo real de implantes, registrar lotes en historia clínica y emitir documentación.",
    ],
    catalogFamily: "otros",
  },
];
