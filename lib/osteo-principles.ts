// Módulo educativo transversal de Principios AO, biomecánica de fijación e instrumental quirúrgico de Volia.
// No incluye precios ni datos de pacientes.

export type StabilityComparison = {
  id: string;
  name: string;
  healing: string;
  gapMotion: string;
  implants: string;
  when: string;
};

export type PlateFunction = {
  id: string;
  name: string;
  principle: string;
  example: string;
};

export type ScrewType = {
  id: string;
  name: string;
  thread: string;
  purpose: string;
};

export type DiameterGuideRow = {
  diameter: string;
  drillBit: string;
  anatomy: string;
  typicalPlates: string;
  compatibilityRule: string;
};

export type TrainingFlashcard = {
  id: string;
  tag: string;
  q: string;
  a: string;
};

export const STABILITY_CONCEPTS: StabilityComparison[] = [
  {
    id: "absoluta",
    name: "Estabilidad absoluta (compresión interfragmentaria)",
    healing: "Consolidación ósea primaria (sin callo visible en radiografía).",
    gapMotion: "Movilidad interfragmentaria prácticamente nula (< 2 % de deformación).",
    implants: "Tornillo de tracción (lag screw) + placa de neutralización, o placa de compresión dinámica.",
    when: "Obligatoria en fracturas articulares (radio distal, plafón tibial, maléolos) y trazos simples diafisarios.",
  },
  {
    id: "relativa",
    name: "Estabilidad relativa (férula elástica / puente)",
    healing: "Consolidación secundaria con formación de callo óseo biológico.",
    gapMotion: "Micromovimiento controlado (2 %–10 % de deformación) que estimula el callo.",
    implants: "Clavo endomedular, placa puente (LCP), fijador externo modular o agujas de Kirschner.",
    when: "Ideal en fracturas multifragmentarias / conminutas de diáfisis o metáfisis donde importa el eje y la longitud.",
  },
];

export const PLATE_FUNCTIONS: PlateFunction[] = [
  {
    id: "compresion",
    name: "1. Placa de compresión",
    principle: "Presiona los dos extremos de un trazo simple transverso mediante orificios ovalados excéntricos o tensor.",
    example: "Diáfisis humeral, antebrazo o clavícula 15.2A.",
  },
  {
    id: "neutralizacion",
    name: "2. Placa de neutralización",
    principle: "Protege un tornillo de tracción previo absorbiendo torsión y flexión.",
    example: "Placa tercio de caña sobre tornillo interfragmentario en maléolo lateral 44B.",
  },
  {
    id: "sosten",
    name: "3. Placa de sostén / contrafuerte (buttress)",
    principle: "Impide el deslizamiento axial o de cizallamiento de un fragmento articular o metafisario.",
    example: "Placa volar en fractura de Barton volar 2R3B3 o meseta tibial medial.",
  },
  {
    id: "puente",
    name: "4. Placa puente (fijador interno)",
    principle: "Salta sobre una zona conminuta fijándose solo proximal y distal sin tocar los fragmentos intermedios.",
    example: "Placa bloqueada lateral en tibia conminuta o clavícula con cuña 15.2B.",
  },
];

export const SCREW_TYPES: ScrewType[] = [
  {
    id: "cortical",
    name: "Tornillo cortical (rosca completa)",
    thread: "Paso fino, diámetro exterior estándar; agarra ambas corticales.",
    purpose: "Fijar placas en diáfisis o comprimir hueso cortical como tornillo de tracción.",
  },
  {
    id: "esponjoso",
    name: "Tornillo de esponjosa (4,0 / 6,5 mm)",
    thread: "Paso ancho y profundo (rosca parcial o completa).",
    purpose: "Compresión en epífisis/metáfisis (maléolo medial 4,0 mm o cabeza/acetábulo 6,5 mm).",
  },
  {
    id: "bloqueado-fijo",
    name: "Tornillo bloqueado (ángulo fijo)",
    thread: "Cabeza cónica roscada que se atornilla dentro del orificio de la placa.",
    purpose: "Crea estructura de ángulo estable sin aplastar el periostio; ideal en hueso osteoporótico.",
  },
  {
    id: "bloqueado-variable",
    name: "Tornillo bloqueado de ángulo variable (VA)",
    thread: "Permite angular el tornillo ±15° respecto al eje del orificio antes de bloquear.",
    purpose: "Esquivar trazos articulares y apuntar hacia mejor hueso subcondral (radio MR-VA, húmero 09-0704, peroné 09-0710).",
  },
  {
    id: "canulado",
    name: "Tornillo canulado (hueco)",
    thread: "Eje perforado para deslizarse sobre aguja guía de Kirschner.",
    purpose: "Colocación precisa guiada por fluoroscopia (cuello femoral, maléolo medial, escafoides).",
  },
];

export const DIAMETER_GUIDE: DiameterGuideRow[] = [
  {
    diameter: "1,5 mm",
    drillBit: "Broca ≈ 1,1 mm",
    anatomy: "Falanges finas de mano y pie, hueso muy delgado.",
    typicalPlates: "Miniplacas 1,5 mm (rectas, T, Y, adaptación).",
    compatibilityRule: "Caja exclusiva 1,5 mm; no intercambiable con 2,0 mm.",
  },
  {
    diameter: "2,0 mm",
    drillBit: "Broca ≈ 1,5 mm",
    anatomy: "Metacarpianos, metatarsianos y falanges grandes.",
    typicalPlates: "Miniplacas 2,0 mm en T, L, H, Y y rectas.",
    compatibilityRule: "Verificar destornillador fino y longitudes 6–18 mm.",
  },
  {
    diameter: "2,4 / 2,7 mm",
    drillBit: "Broca ≈ 1,8–2,0 mm",
    anatomy: "Radio distal (MR-VA / AVL), peroné distal, clavícula distal, calcáneo y antepié.",
    typicalPlates: "Placas volares de radio distal, miniplacas 2,4–2,7 mm y clúster distal de peroné/clavícula.",
    compatibilityRule: "Muchos sistemas combinan caña de 2,7 mm con cabeza articular de 2,4 mm.",
  },
  {
    diameter: "3,5 mm",
    drillBit: "Broca ≈ 2,5–2,8 mm",
    anatomy: "Húmero proximal/distal, clavícula diáfisis, antebrazo, maléolo/peroné y tibia distal.",
    typicalPlates: "Placas LCP 3,5, PHILOS, clavícula en S, tercio de caña y reconstrucción.",
    compatibilityRule: "Estándar de «pequeños fragmentos»: confirmar si el orificio pide tornillo 3,5 bloqueado o cortical.",
  },
  {
    diameter: "4,5 / 5,0 mm",
    drillBit: "Broca ≈ 3,2–4,3 mm",
    anatomy: "Fémur distal/proximal, diáfisis femoral y tibia proximal.",
    typicalPlates: "Placas de «grandes fragmentos» LCP 4,5/5,0 mm y bloqueos distales de clavos.",
    compatibilityRule: "Mayor perfil y resistencia mecánica para carga del miembro inferior.",
  },
  {
    diameter: "6,5 mm+",
    drillBit: "Broca ≈ 3,2–4,5 mm / guía",
    anatomy: "Acetábulo, cabeza femoral, meseta tibial y tornillo cefálico.",
    typicalPlates: "Tornillos de esponjosa 6,5 mm (prótesis/fijación) y espirales/tornillos cefalomedulares.",
    compatibilityRule: "Confirmar paso canulado o sólido y longitud exacta de rosca.",
  },
];

export const TRAINING_FLASHCARDS: TrainingFlashcard[] = [
  {
    id: "fc-1",
    tag: "Radio distal",
    q: "¿Por qué no debe pasar la placa volar más allá de la línea divisoria (watershed line)?",
    a: "Porque entra en contacto directo con el tendón flexor largo del pulgar (FPL), con riesgo de tendinitis o rotura.",
  },
  {
    id: "fc-2",
    tag: "Radio distal",
    q: "¿Qué tendón dorsal se irrita si un tornillo distal sobresale junto al tubérculo de Lister?",
    a: "El extensor largo del pulgar (EPL). Se verifica con proyección tangencial dorsal.",
  },
  {
    id: "fc-3",
    tag: "Fémur 31A",
    q: "¿Qué valor máximo de TAD (Tip-Apex Distance) se busca para evitar el cut-out del tornillo cefálico?",
    a: "Menor a 25 mm sumando AP + lateral, ubicando el tornillo centro-inferior en la cabeza femoral.",
  },
  {
    id: "fc-4",
    tag: "Fémur 31A",
    q: "¿Qué fractura trocantérica contraindica placa lateral simple y exige clavo cefalomedular?",
    a: "La fractura de oblicuidad invertida (31A3) y cualquier caso con pared lateral incompetente (< 20,5 mm).",
  },
  {
    id: "fc-5",
    tag: "Húmero proximal",
    q: "¿Cuál es la distancia segura de la placa tipo PHILOS respecto al vértice del troquíter?",
    a: "5 a 8 mm distal al vértice del troquíter, evitando pinzamiento subacromial al elevar el brazo.",
  },
  {
    id: "fc-6",
    tag: "Húmero proximal",
    q: "¿Qué tornillo de la placa PHILOS previene el colapso en varo cuando el calcar está conminuto?",
    a: "El tornillo oblicuo ascendente de soporte del calcar medial en el cuadrante inferomedial de la cabeza.",
  },
  {
    id: "fc-7",
    tag: "Clavícula",
    q: "¿Qué estructuras vitales están justo debajo de la cortical inferior del tercio medio clavicular?",
    a: "La vena y arteria subclavias y los troncos del plexo braquial (además del ápex pleural).",
  },
  {
    id: "fc-8",
    tag: "Tobillo",
    q: "¿En qué ángulo se coloca un tornillo transsindesmal desde el peroné hacia la tibia?",
    a: "A ~2 cm proximal al plafón, inclinado 25°–30° de posterior-lateral hacia anterior-medial, sin sobrecomprimir.",
  },
  {
    id: "fc-9",
    tag: "Mano",
    q: "¿Cuántos grados de malrotación son aceptables en una fractura de metacarpiano?",
    a: "0° (cero). Incluso 5° producen dedo en tijera al cerrar el puño; todos los dedos deben apuntar al escafoides.",
  },
  {
    id: "fc-10",
    tag: "Cadera · Prótesis",
    q: "¿Cuál es la zona segura de Lewinnek para orientar la copa acetabular?",
    a: "40° ± 10° de inclinación y 15° ± 10° de anteversión; los tornillos 6,5 mm van solo en el cuadrante posterosuperior.",
  },
  {
    id: "fc-11",
    tag: "Instrumental Volia",
    q: "¿Qué brocas corresponden aproximadamente a sistemas de 1,5 / 2,0 / 3,5 mm?",
    a: "1,5 mm → broca ~1,1 mm · 2,0 mm → broca ~1,5 mm · 3,5 mm → broca ~2,5–2,8 mm. Nunca mezclar cajas.",
  },
  {
    id: "fc-12",
    tag: "Pliegos HECAM",
    q: "¿Qué dato NUNCA se puede asumir en un pliego del HECAM si el texto no lo especifica?",
    a: "El material (titanio vs acero quirúrgico), el lado (der./izq.), si incluye tornillería o si es ángulo variable.",
  },
];
