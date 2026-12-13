import type { RegionContent, SceneId } from "./osteo-region.ts";

export type Vec3 = [number, number, number];

export type SurgicalToolId =
  | "clamp"
  | "kwire"
  | "implant"
  | "drill"
  | "depth-gauge"
  | "screwdriver"
  | "caliper"
  | "carm";

export type SurgicalToolCategory =
  | "reduccion"
  | "fijacion_temporal"
  | "implante"
  | "perforacion"
  | "medicion"
  | "atornillado"
  | "imagen";

export interface SurgicalTool {
  id: SurgicalToolId;
  name: string;
  shortName: string;
  category: SurgicalToolCategory;
  role: string;
  howToUse: string;
  biomechanicalEffect: string;
  commonMistake: string;
  tip: string;
  spec: string;
}

export interface SimulatorGuideStep {
  number: number;
  title: string;
  detail: string;
}

export const SIMULATOR_GUIDE_STEPS: SimulatorGuideStep[] = [
  {
    number: 1,
    title: "Elige región y domina la cámara táctil",
    detail: "Arrastra con 1 dedo para rotar, pellizca con 2 dedos para hacer zoom o pulsa «Fijar cámara» cuando necesites tocar el hueso sin mover la vista.",
  },
  {
    number: 2,
    title: "Toma un instrumento y lee qué hace",
    detail: "Al seleccionar una herramienta en la bandeja, verás su función clínica, cómo aplicarla en el 3D, su efecto biomecánico y el error frecuente a evitar.",
  },
  {
    number: 3,
    title: "Aplica sobre el hueso o marcador luminoso 3D",
    detail: "Toca el marcador verde cian en «Cirugía guiada» o cualquier zona en «Práctica libre» para ver animaciones reales, túneles marcados, lecturas en mm y vibración táctil.",
  },
  {
    number: 4,
    title: "Verifica con Arco en C y evalúa lo aprendido",
    detail: "Activa Rayos X para comprobar el centrado intramedular o subcondral de los tornillos, y consolida tu aprendizaje en Casos, Principios AO y Quiz.",
  },
];

export type ActionEffect =
  | "reduce"
  | "temp_wire"
  | "show_implant"
  | "drill_pilot"
  | "measure_depth"
  | "lock_screw"
  | "fluoro_check";

export interface SurgeryStep {
  id: string;
  stepNumber: number;
  toolId: SurgicalToolId;
  title: string;
  instruction: string;
  clinicalPearl: string;
  targetPos: Vec3;
  targetDir: Vec3;
  view: string;
  actionEffect: ActionEffect;
  measurementReadout?: string;
  hecamCode?: string;
}

export interface SurgeryProcedure {
  regionId: SceneId;
  title: string;
  fractureId: string;
  implantId: string;
  indication: string;
  steps: SurgeryStep[];
}

export const SURGICAL_TOOLS: Record<SurgicalToolId, SurgicalTool> = {
  clamp: {
    id: "clamp",
    name: "Pinza de reducción (Weber / Verbrugge)",
    shortName: "Pinza",
    category: "reduccion",
    role: "Restituir la longitud, rotación y contacto cortical de los fragmentos.",
    howToUse: "Toma la pinza y toca el foco desplazado para cerrar los fragmentos hasta lograr contacto anatómico (100 %).",
    biomechanicalEffect: "Devuelve el brazo de palanca óseo y elimina brechas antes de fijar con placa o clavo.",
    commonMistake: "Fijar sin reducir primero: deja deformidad residual, diástasis y sobrecarga sobre el implante.",
    tip: "Aplica compresión perpendicular al trazo evitando atrapar tendones o vasos.",
    spec: "Acero inoxidable quirúrgico · cremallera de bloqueo progresivo",
  },
  kwire: {
    id: "kwire",
    name: "Aguja de Kirschner (K-wire 1.6 mm)",
    shortName: "K-wire",
    category: "fijacion_temporal",
    role: "Mantener la reducción provisional o guiar implantes canulados.",
    howToUse: "Toca la estiloides, cabeza o punto de entrada óseo para insertar la aguja guía provisional en 3D.",
    biomechanicalEffect: "Estabiliza el fragmento sin interferir con la huella definitiva donde se colocará la placa.",
    commonMistake: "Colocar el K-wire en el centro exacto de la cara donde luego irá la placa anatómica.",
    tip: "Usa bajas RPM con irrigación continua para evitar necrosis térmica cortical.",
    spec: "1.6 mm × 150 mm · punta trocar de doble bisel (HECAM 09-0211)",
  },
  implant: {
    id: "implant",
    name: "Implante anatómico Volia (Placa / Clavo / Prótesis)",
    shortName: "Implante",
    category: "implante",
    role: "Posicionar la osteosíntesis definitiva moldeada al contorno anatómico.",
    howToUse: "Con el hueso alineado, toca el segmento anatómico para asentar la placa, clavo o copa Volia.",
    biomechanicalEffect: "Reparte o puentea las cargas axiales y rotacionales en estabilidad absoluta o relativa.",
    commonMistake: "Elegir una placa o clavo mal posicionado que invada la articulación o irrite tendones.",
    tip: "Verifica alineación axial y distancia articular antes de colocar el primer tornillo.",
    spec: "Titanio grado médico Ti-6Al-4V / acero 316LVM según línea clínica",
  },
  drill: {
    id: "drill",
    name: "Perforador quirúrgico + Guía de broca",
    shortName: "Broca + guía",
    category: "perforacion",
    role: "Labrar el túnel bicortical o de bloqueo coaxial a través de la camisa guía.",
    howToUse: "Toca el orificio o zona cortical indicada para perforar y dejar marcado el túnel de entrada en el hueso.",
    biomechanicalEffect: "Crea un lecho cilíndrico coaxial exacto para el núcleo del tornillo sin astillar la cortical.",
    commonMistake: "Perforar sin guía roscada o avanzar en exceso hacia la cortical opuesta dañando tendones o vasos.",
    tip: "Enrosca firmemente la guía bloqueada antes de perforar para respetar el ángulo nominal.",
    spec: "Broca calibrada 2.0 / 2.5 / 3.2 mm con tope y camisa roscada",
  },
  "depth-gauge": {
    id: "depth-gauge",
    name: "Medidor de profundidad (Sonda milimetrada)",
    shortName: "Medidor",
    category: "medicion",
    role: "Medir la longitud exacta bicortical o subcondral del tornillo.",
    howToUse: "Toca sobre el túnel recién perforado para obtener la lectura clínica exacta en milímetros.",
    biomechanicalEffect: "Garantiza agarre completo de la segunda cortical sin protrusión peligrosa en partes blandas.",
    commonMistake: "Usar un tornillo demasiado largo en metáfisis o radio distal (riesgo de rotura tendinosa o dolor articular).",
    tip: "Engancha la uña distal en la segunda cortical y lee en mm sin exceder hacia partes blandas.",
    spec: "Rango 10–110 mm · lectura directa desde la cabeza de la placa",
  },
  screwdriver: {
    id: "screwdriver",
    name: "Atornillador dinamométrico (StarDrive / Hex)",
    shortName: "Atornillador",
    category: "atornillado",
    role: "Insertar y bloquear tornillos corticales o de estabilidad angular.",
    howToUse: "Toca el implante para roscar el tornillo bloqueado, retirar las agujas provisionales y consolidar la fijación.",
    biomechanicalEffect: "Crea un montaje de ángulo fijo (placa + tornillo como fijador interno) resistente al colapso.",
    commonMistake: "Apretar en frío cruzando las roscas o sin limitador de torque hasta fusionar el titanio.",
    tip: "Inicia manualmente hasta sentir el encaje de roscas y detente al clic del limitador de torque.",
    spec: "Limitador de par calibrado 1.5 – 4.0 Nm según diámetro del tornillo",
  },
  caliper: {
    id: "caliper",
    name: "Medidor / Raspa de preparación ósea",
    shortName: "Medidor / Raspa",
    category: "medicion",
    role: "Calibrar el diámetro del canal, cabeza protésica o limpiar el foco de fractura.",
    howToUse: "Toca el acetábulo, cuello o canal óseo para calibrar tamaño y preparar hueso esponjoso receptor.",
    biomechanicalEffect: "Asegura ajuste press-fit y centro de rotación fisiológico antes de impactar el implante final.",
    commonMistake: "Sobrefresar el lecho esponjoso o perder la anteversión e inclinación de seguridad.",
    tip: "Valora el ajuste axial estable antes de implantar componentes definitivos.",
    spec: "Instrumental de prueba y preparación canal / foco",
  },
  carm: {
    id: "carm",
    name: "Arco en C (Intensificador de imágenes)",
    shortName: "Arco en C",
    category: "imagen",
    role: "Confirmar reducción anatómica, longitud de tornillos y ausencia de penetración articular.",
    howToUse: "Toca el hueso con el Arco en C para activar la vista de Fluoroscopia (Rayos X) y auditar los implantes internos.",
    biomechanicalEffect: "Permite validar dinámicamente que ningún perno invada la articulación o el espacio claro medial.",
    commonMistake: "Tomar una sola proyección AP y dar por buena la cirugía sin verificar el perfil lateral ni tangencial.",
    tip: "Realiza siempre proyecciones ortogonales (AP, lateral u oblicuas de perfilado articular).",
    spec: "Fluoroscopia intraoperatoria baja dosis · control multiplanar",
  },
};

export const SURGERY_PROCEDURES: SurgeryProcedure[] = [
  {
    regionId: "radius",
    title: "Osteosíntesis volar de radio distal (Placa LCP 2.4 mm)",
    fractureId: "b3",
    implantId: "plate",
    indication: "Fractura articular parcial / intraarticular volar del radio distal con desplazamiento.",
    steps: [
      {
        id: "rad-1",
        stepNumber: 1,
        toolId: "clamp",
        title: "Reducir el fragmento volar-distal",
        instruction: "Toca la metáfisis distal para aplicar tracción y maniobra de reducción palmar.",
        clinicalPearl: "Restituir la inclinación volar (~11°) y la altura radial evita artrosis radiocarpiana.",
        targetPos: [0.9, 1.35, 0.95],
        targetDir: [0, 0, -1],
        view: "volar",
        actionEffect: "reduce",
      },
      {
        id: "rad-2",
        stepNumber: 2,
        toolId: "kwire",
        title: "Fijación temporal con K-wire estiloides",
        instruction: "Inserta una aguja de Kirschner desde la estiloides radial hacia la cortical proximal.",
        clinicalPearl: "El K-wire oblicuo mantiene la altura radial libre mientras posicionas la placa volar.",
        targetPos: [1.55, 0.55, 0.45],
        targetDir: [-0.75, 0.65, -0.1],
        view: "volar",
        actionEffect: "temp_wire",
        hecamCode: "09-0211",
      },
      {
        id: "rad-3",
        stepNumber: 3,
        toolId: "implant",
        title: "Posicionar placa volar bloqueada 2.4 mm",
        instruction: "Asienta la placa volar justo proximal a la línea divisoria (watershed line).",
        clinicalPearl: "Colocar la placa distal a la watershed line irrita los tendones flexores (FPL).",
        targetPos: [0.9, 2.25, 0.92],
        targetDir: [0, 0, -1],
        view: "volar",
        actionEffect: "show_implant",
        hecamCode: "09-0358",
      },
      {
        id: "rad-4",
        stepNumber: 4,
        toolId: "drill",
        title: "Perforar túneles distales subcondrales",
        instruction: "Usa la broca con guía bloqueada 2.0 mm sin atravesar la cortical dorsal.",
        clinicalPearl: "Detener la broca a 2 mm de la cortical dorsal protege los tendones extensores.",
        targetPos: [0.95, 0.72, 1.02],
        targetDir: [0, 0.15, -1],
        view: "radial",
        actionEffect: "drill_pilot",
      },
      {
        id: "rad-5",
        stepNumber: 5,
        toolId: "depth-gauge",
        title: "Medir profundidad de tornillos distales",
        instruction: "Mide el túnel subcondral y resta 2 mm para evitar protrusión dorsal.",
        clinicalPearl: "Lectura típica en fila distal de radio: 18–22 mm.",
        targetPos: [0.95, 0.72, 1.02],
        targetDir: [0, 0.15, -1],
        view: "radial",
        actionEffect: "measure_depth",
        measurementReadout: "20 mm (restar 2 mm → tornillo 18 mm)",
      },
      {
        id: "rad-6",
        stepNumber: 6,
        toolId: "screwdriver",
        title: "Bloquear tornillos y verificar en Arco en C",
        instruction: "Bloquea los tornillos de ángulo fijo 2.4 mm y confirma proyección articular.",
        clinicalPearl: "La proyección tangencial dorsal y radial con elevación de 20° descarta tornillos intraarticulares.",
        targetPos: [0.9, 4.4, 0.65],
        targetDir: [0, 0, -1],
        view: "articular",
        actionEffect: "lock_screw",
        hecamCode: "09-0358",
      },
    ],
  },
  {
    regionId: "tibia",
    title: "Enclavado endomedular de tibia (Clavo bloqueado)",
    fractureId: "a3",
    implantId: "nail",
    indication: "Fractura diafisaria transversa / oblicua de tibia susceptible de enclavado cerrado.",
    steps: [
      {
        id: "tib-1",
        stepNumber: 1,
        toolId: "clamp",
        title: "Alinear diáfisis tibial por tracción",
        instruction: "Toca el foco diafisario para corregir varo/valgo y rotaciones.",
        clinicalPearl: "Alinea el segundo metatarsiano con el centro de la rótula y la espina ilíaca anterosuperior.",
        targetPos: [0, 8.6, 0.55],
        targetDir: [0, 0, -1],
        view: "anterior",
        actionEffect: "reduce",
      },
      {
        id: "tib-2",
        stepNumber: 2,
        toolId: "kwire",
        title: "Marcar punto de entrada suprapatelar/transpatelar",
        instruction: "Inserta la aguja guía alineada con el eje del canal medular en AP y lateral.",
        clinicalPearl: "El punto ideal está justo medial a la espina tibial lateral y anterior al borde articular.",
        targetPos: [0.1, 17.3, 0.72],
        targetDir: [0, -0.96, -0.28],
        view: "rodilla",
        actionEffect: "temp_wire",
        hecamCode: "09-0360",
      },
      {
        id: "tib-3",
        stepNumber: 3,
        toolId: "implant",
        title: "Introducir clavo endomedular de tibia",
        instruction: "Desliza el clavo bloqueado sobre la varilla guía hasta la metáfisis distal.",
        clinicalPearl: "La punta distal debe descansar a 1–1.5 cm de la superficie articular del pilón tibial.",
        targetPos: [0, 14.2, 0.25],
        targetDir: [0, -1, 0],
        view: "anterior",
        actionEffect: "show_implant",
        hecamCode: "09-0200",
      },
      {
        id: "tib-4",
        stepNumber: 4,
        toolId: "drill",
        title: "Perforar bloqueos distales a manos libres",
        instruction: "Usa técnica de círculo perfecto para perforar el orificio de bloqueo distal.",
        clinicalPearl: "La broca debe quedar centrada dentro del círculo perfecto bajo fluoroscopia.",
        targetPos: [0.1, 1.9, 0.65],
        targetDir: [0, 0, -1],
        view: "tobillo",
        actionEffect: "drill_pilot",
      },
      {
        id: "tib-5",
        stepNumber: 5,
        toolId: "depth-gauge",
        title: "Medir tornillos de bloqueo medio-laterales",
        instruction: "Mide la anchura cortical en la metáfisis distal para elegir el perno exacto.",
        clinicalPearl: "Un perno demasiado largo en la cara medial irrita la piel subcutánea tibial.",
        targetPos: [0.1, 1.9, 0.65],
        targetDir: [0, 0, -1],
        view: "medial",
        actionEffect: "measure_depth",
        measurementReadout: "36 mm bicortical (perno 4.5 mm)",
      },
      {
        id: "tib-6",
        stepNumber: 6,
        toolId: "carm",
        title: "Verificar bloqueos y eje tibial en Arco en C",
        instruction: "Dispara control radiológico en rodilla, foco diafisario y mortaja de tobillo.",
        clinicalPearl: "Confirma ausencia de diástasis en el foco antes de retirar el arco guía.",
        targetPos: [0, 8.6, 0.6],
        targetDir: [0, 0, -1],
        view: "lateral",
        actionEffect: "fluoro_check",
        hecamCode: "09-0200",
      },
    ],
  },
  {
    regionId: "femur",
    title: "Enclavado cefalomedular de fémur proximal (PFNA)",
    fractureId: "a2",
    implantId: "nail",
    indication: "Fractura pertrocantérica multifragmentaria inestable del fémur proximal.",
    steps: [
      {
        id: "fem-1",
        stepNumber: 1,
        toolId: "clamp",
        title: "Reducir ángulo cervicodiafisario en mesa de tracción",
        instruction: "Toca la región intertrocantérica para cerrar el varo y restaurar el ángulo cuello-diáfisis.",
        clinicalPearl: "Nunca freses ni claves en varo; reduce primero o en ligera valguización anatómica.",
        targetPos: [1.6, 8.7, 0.25],
        targetDir: [-0.85, -0.5, 0],
        view: "anterior",
        actionEffect: "reduce",
      },
      {
        id: "fem-2",
        stepNumber: 2,
        toolId: "kwire",
        title: "Pasar aguja guía en punta del trocánter mayor",
        instruction: "Coloca la aguja guía en la punta del trocánter mayor, alineada con el eje medular.",
        clinicalPearl: "Una entrada demasiado lateral provoca lateralización del fragmento proximal y falla en varo.",
        targetPos: [-0.3, 9.4, 0.1],
        targetDir: [0.05, -1, 0],
        view: "trocanter",
        actionEffect: "temp_wire",
        hecamCode: "09-0842",
      },
      {
        id: "fem-3",
        stepNumber: 3,
        toolId: "implant",
        title: "Insertar clavo cefalomedular proximal",
        instruction: "Avanza el clavo femoral proximal hasta alinear el túnel cervical con el centro del cuello.",
        clinicalPearl: "Evita martillar en exceso; avanza con movimientos oscilatorios manuales suaves.",
        targetPos: [-0.25, 7.6, 0.25],
        targetDir: [0, -1, 0],
        view: "anterior",
        actionEffect: "show_implant",
        hecamCode: "09-0843",
      },
      {
        id: "fem-4",
        stepNumber: 4,
        toolId: "drill",
        title: "Colocar aguja y labrar túnel del tornillo cefálico",
        instruction: "Perfora en posición centro-centro hacia la cabeza femoral manteniendo TAD < 25 mm.",
        clinicalPearl: "Un Tip-Apex Distance (TAD) menor de 25 mm reduce drásticamente el cut-out cefálico.",
        targetPos: [2.4, 9.8, 0.2],
        targetDir: [0.85, 0.48, 0.1],
        view: "cabeza",
        actionEffect: "drill_pilot",
      },
      {
        id: "fem-5",
        stepNumber: 5,
        toolId: "depth-gauge",
        title: "Medir longitud de lámina / tornillo cefálico",
        instruction: "Determina la profundidad hasta 10 mm del hueso subcondral de la cabeza femoral.",
        clinicalPearl: "Mide con la camisa apoyada directamente sobre la cortical lateral del fémur.",
        targetPos: [-1.15, 7.8, 0.1],
        targetDir: [0.85, 0.48, 0.1],
        view: "lateral",
        actionEffect: "measure_depth",
        measurementReadout: "95 mm (TAD estimado: 18 mm)",
      },
      {
        id: "fem-6",
        stepNumber: 6,
        toolId: "screwdriver",
        title: "Bloquear tornillo cefálico y perno distal",
        instruction: "Asienta el tornillo cefálico, libera tracción para compresión y bloquea distalmente.",
        clinicalPearl: "Verifica en axial verdadera que el tornillo cefálico permanezca centrado en la cabeza.",
        targetPos: [-0.95, 2.2, 0.25],
        targetDir: [1, 0, 0],
        view: "posterior",
        actionEffect: "lock_screw",
        hecamCode: "09-0843",
      },
    ],
  },
  {
    regionId: "humerus",
    title: "Placa anatómica PHILOS de húmero proximal",
    fractureId: "b1",
    implantId: "plate",
    indication: "Fractura en tres fragmentos de cuello quirúrgico y troquíter en húmero proximal.",
    steps: [
      {
        id: "hum-1",
        stepNumber: 1,
        toolId: "clamp",
        title: "Reducir cuello quirúrgico y troquíter",
        instruction: "Toca el cuello quirúrgico para corregir la angulación en varo y suturar el manguito.",
        clinicalPearl: "El soporte de la cortical calcar medial es clave para evitar colapso secundario.",
        targetPos: [0.1, 4.9, 0.75],
        targetDir: [0, 0, -1],
        view: "anterior",
        actionEffect: "reduce",
      },
      {
        id: "hum-2",
        stepNumber: 2,
        toolId: "kwire",
        title: "Fijación provisional subacromial con K-wire",
        instruction: "Fija temporalmente la cabeza humeral y el troquíter sin bloquear la cara lateral.",
        clinicalPearl: "Coloca los K-wires por anterior para dejar libre la huella lateral de la placa.",
        targetPos: [0.55, 6.6, 0.85],
        targetDir: [-0.4, -0.3, -0.86],
        view: "anterior",
        actionEffect: "temp_wire",
        hecamCode: "09-0202",
      },
      {
        id: "hum-3",
        stepNumber: 3,
        toolId: "implant",
        title: "Aplicar placa bloqueada lateral PHILOS",
        instruction: "Sitúa la placa 5–8 mm distal al vértice del troquíter y lateral a la corredera bicipital.",
        clinicalPearl: "Una placa demasiado alta provoca pinzamiento subacromial doloroso en abducción.",
        targetPos: [-1.05, 4.5, 0.25],
        targetDir: [1, 0, 0],
        view: "lateral",
        actionEffect: "show_implant",
        hecamCode: "09-0704",
      },
      {
        id: "hum-4",
        stepNumber: 4,
        toolId: "drill",
        title: "Perforar tornillos cefálicos y tornillo de calcar",
        instruction: "Perfora solo hasta hueso subcondral sin perforar la superficie cartilaginosa glenoidea.",
        clinicalPearl: "Los tornillos oblicuos inferiores (calcar) multiplican la resistencia al varo.",
        targetPos: [-0.95, 5.2, 0.2],
        targetDir: [0.92, 0.38, 0],
        view: "lateral",
        actionEffect: "drill_pilot",
      },
      {
        id: "hum-5",
        stepNumber: 5,
        toolId: "depth-gauge",
        title: "Medir longitud exacta sin perforación articular",
        instruction: "Resta 4 mm a la medición hasta la cortical subcondral en hueso osteoporótico.",
        clinicalPearl: "Evita la complicación más frecuente: penetración intraarticular por impacción.",
        targetPos: [-0.95, 5.2, 0.2],
        targetDir: [0.92, 0.38, 0],
        view: "anterior",
        actionEffect: "measure_depth",
        measurementReadout: "44 mm subcondral (elegir 40 mm)",
      },
      {
        id: "hum-6",
        stepNumber: 6,
        toolId: "carm",
        title: "Comprobar rotación interna/externa bajo fluoroscopia",
        instruction: "Visualiza la cabeza humeral en rotación neutra, interna y externa en Arco en C.",
        clinicalPearl: "Solo evaluando todo el arco de rotación se descarta protrusión de puntas.",
        targetPos: [0.3, 6.2, 0.4],
        targetDir: [0, 0, -1],
        view: "superior",
        actionEffect: "fluoro_check",
        hecamCode: "09-0704",
      },
    ],
  },
  {
    regionId: "clavicle",
    title: "Placa anatómica en S de clavícula diafisaria",
    fractureId: "m2b",
    implantId: "plate-shaft",
    indication: "Fractura conminuta de tercio medio clavicular con acortamiento > 2 cm.",
    steps: [
      {
        id: "cla-1",
        stepNumber: 1,
        toolId: "clamp",
        title: "Reducir fragmentos medial y lateral",
        instruction: "Toca el foco clavicular para recuperar longitud con pinzas de reducción puntiformes.",
        clinicalPearl: "Preserva las inserciones periósticas de los fragmentos intermedios en cuña.",
        targetPos: [0.25, 0.15, 0.45],
        targetDir: [0, -0.35, -0.94],
        view: "anterior",
        actionEffect: "reduce",
      },
      {
        id: "cla-2",
        stepNumber: 2,
        toolId: "kwire",
        title: "Estabilizar fragmento en mariposa / foco",
        instruction: "Pasa un K-wire fino de fijación provisional fuera de la zona superior de la placa.",
        clinicalPearl: "La reducción en cuña puede asegurarse antes con tornillo interfragmentario o sutura.",
        targetPos: [0.3, -0.1, 0.55],
        targetDir: [-0.2, 0.4, -0.9],
        view: "anterior",
        actionEffect: "temp_wire",
      },
      {
        id: "cla-3",
        stepNumber: 3,
        toolId: "implant",
        title: "Asentar placa superior anatómica en S",
        instruction: "Coloca la placa en S centrada sobre el foco con mínimo 3 tornillos bicorticales por lado.",
        clinicalPearl: "La curvatura en S de Volia sigue el contorno natural evitando prominencia subcutánea.",
        targetPos: [0.25, 0.52, 0.15],
        targetDir: [0, -1, 0],
        view: "superior",
        actionEffect: "show_implant",
        hecamCode: "09-0499",
      },
      {
        id: "cla-4",
        stepNumber: 4,
        toolId: "drill",
        title: "Perforar con protector inferior neurovascular",
        instruction: "Usa tope de broca y retractor romo inferior para proteger arteria subclavia y plexo.",
        clinicalPearl: "En tercio medial-medio los vasos subclavios discurren justo por debajo de la cortical inferior.",
        targetPos: [-1.45, 0.55, 0.1],
        targetDir: [0, -1, 0],
        view: "superior",
        actionEffect: "drill_pilot",
      },
      {
        id: "cla-5",
        stepNumber: 5,
        toolId: "depth-gauge",
        title: "Medir diámetro anteroposterior / superoinferior",
        instruction: "Mide el grosor cortical clavicular sin sobrepasar la cortical inferior.",
        clinicalPearl: "Tornillos demasiado largos irritan el plexo braquial o la pleura apical.",
        targetPos: [1.85, 0.55, 0.1],
        targetDir: [0, -1, 0],
        view: "anterior",
        actionEffect: "measure_depth",
        measurementReadout: "16 mm bicortical (tornillo 3.5 mm)",
      },
      {
        id: "cla-6",
        stepNumber: 6,
        toolId: "screwdriver",
        title: "Bloquear tornillos y verificar proyección cefálica",
        instruction: "Bloquea ambos lados de la placa y verifica inclinación cefálica de 20°.",
        clinicalPearl: "La proyección con inclinación cefálica de 20–30° despeja la clavícula de las costillas.",
        targetPos: [0.25, 0.55, 0.12],
        targetDir: [0, -1, 0],
        view: "posterior",
        actionEffect: "lock_screw",
        hecamCode: "09-0499",
      },
    ],
  },
  {
    regionId: "ankle",
    title: "Placa anatómica de peroné distal (Weber B + sindesmosis)",
    fractureId: "b2",
    implantId: "plate-fibula",
    indication: "Fractura transindesmal del maléolo lateral (AO 44-B2) con inestabilidad tibioperonea.",
    steps: [
      {
        id: "ank-1",
        stepNumber: 1,
        toolId: "clamp",
        title: "Restituir longitud del peroné y reducir mortaja",
        instruction: "Toca el foco transindesmal para rotar internamente y descender el maléolo lateral.",
        clinicalPearl: "Un acortamiento de apenas 2 mm del peroné reduce un 42 % el contacto tibiotalar.",
        targetPos: [2.0, 1.05, 0.25],
        targetDir: [-1, 0, 0],
        view: "lateral",
        actionEffect: "reduce",
      },
      {
        id: "ank-2",
        stepNumber: 2,
        toolId: "kwire",
        title: "Fijación provisional y compresión oblicua",
        instruction: "Fija el trazo oblicuo transindesmal con K-wire provisional antes de aplicar la placa.",
        clinicalPearl: "Comprueba en mortaja que el espacio claro medial sea ≤ 4 mm y simétrico al superior.",
        targetPos: [2.05, 1.05, 0.3],
        targetDir: [-0.8, 0.35, -0.45],
        view: "mortaja",
        actionEffect: "temp_wire",
      },
      {
        id: "ank-3",
        stepNumber: 3,
        toolId: "implant",
        title: "Colocar placa anatómica lateral de peroné distal",
        instruction: "Adapta la placa bloqueada sobre la cresta lateral del peroné cubriendo 3 corticales proximales.",
        clinicalPearl: "El perfil ultrafino distal evita dehiscencia de herida en tejido subcutáneo delgado.",
        targetPos: [2.2, 1.35, 0],
        targetDir: [-1, 0, 0],
        view: "lateral",
        actionEffect: "show_implant",
        hecamCode: "09-0710",
      },
      {
        id: "ank-4",
        stepNumber: 4,
        toolId: "drill",
        title: "Perforar túnel de tornillo sindesmal a 30° anterior",
        instruction: "A 2 cm proximal a la línea articular, perfora 3 o 4 corticales hacia la tibia.",
        clinicalPearl: "El eje tibioperoneo está rotado ~30° hacia anterior respecto al plano coronal.",
        targetPos: [2.15, 1.55, 0],
        targetDir: [-0.86, 0, 0.5],
        view: "anterior",
        actionEffect: "drill_pilot",
      },
      {
        id: "ank-5",
        stepNumber: 5,
        toolId: "depth-gauge",
        title: "Medir tornillos maleolares unicorticales distales",
        instruction: "Mide los orificios distales manteniendo longitud unicortical para no invadir la mortaja.",
        clinicalPearl: "En el maléolo lateral distal los tornillos bloqueados suelen medir 12–16 mm.",
        targetPos: [2.2, 0.35, 0],
        targetDir: [-1, 0, 0],
        view: "lateral",
        actionEffect: "measure_depth",
        measurementReadout: "14 mm unicortical distal / 32 mm sindesmal",
      },
      {
        id: "ank-6",
        stepNumber: 6,
        toolId: "carm",
        title: "Validar mortaja (rotación interna 15°) en Arco en C",
        instruction: "Verifica la línea de Shenton del tobillo, la línea dime y los espacios claros.",
        clinicalPearl: "La prueba de estrés externo confirma la estabilidad de la sindesmosis tras fijar.",
        targetPos: [0.6, 0.3, 0.4],
        targetDir: [0, 0, -1],
        view: "mortaja",
        actionEffect: "fluoro_check",
        hecamCode: "09-0710",
      },
    ],
  },
  {
    regionId: "hand",
    title: "Miniplaca en T dorsal de 5.º metacarpiano (1.5 / 2.0 mm)",
    fractureId: "neck",
    implantId: "miniplate-t",
    indication: "Fractura inestable del cuello del 5.º metacarpiano (del boxeador) con angulación palmar > 40°.",
    steps: [
      {
        id: "hnd-1",
        stepNumber: 1,
        toolId: "clamp",
        title: "Maniobra de Jahss para reducir cuello metacarpiano",
        instruction: "Toca el cuello del 5.º metacarpiano para corregir la angulación palmar y la malrotación.",
        clinicalPearl: "Verifica siempre en flexión digital que los cuatro dedos apunten hacia el tubérculo del escafoides.",
        targetPos: [0, 1.75, 0.45],
        targetDir: [0, 0, -1],
        view: "dorsal",
        actionEffect: "reduce",
      },
      {
        id: "hnd-2",
        stepNumber: 2,
        toolId: "kwire",
        title: "Fijación temporal longitudinal o transversa",
        instruction: "Estabiliza provisionalmente la cabeza metacarpiana sin bloquear la cara dorsal.",
        clinicalPearl: "Incluso 5° de rotación en un metacarpiano provocan cabalgamiento digital al cerrar el puño.",
        targetPos: [0.22, 2.2, 0.35],
        targetDir: [-0.85, -0.45, 0],
        view: "oblicua",
        actionEffect: "temp_wire",
        hecamCode: "09-0211",
      },
      {
        id: "hnd-3",
        stepNumber: 3,
        toolId: "implant",
        title: "Posicionar miniplaca bloqueada en T de bajo perfil",
        instruction: "Centra la rama transversa en T proximal a la cápsula metacarpofalángica.",
        clinicalPearl: "Evita invadir el receso dorsal de la articulación MCF para prevenir rigidez extensora.",
        targetPos: [0, 1.25, 0.48],
        targetDir: [0, 0, -1],
        view: "dorsal",
        actionEffect: "show_implant",
        hecamCode: "09-0469",
      },
      {
        id: "hnd-4",
        stepNumber: 4,
        toolId: "drill",
        title: "Perforar con broca fina de 1.1 / 1.5 mm",
        instruction: "Perfora suavemente ambas corticales sin perder control sobre la cortical palmar.",
        clinicalPearl: "Usa el protector de tejidos blandos para proteger el aparato extensor.",
        targetPos: [0.16, 2.05, 0.48],
        targetDir: [0, 0, -1],
        view: "lateral",
        actionEffect: "drill_pilot",
      },
      {
        id: "hnd-5",
        stepNumber: 5,
        toolId: "depth-gauge",
        title: "Medir longitud milimétrica de minitornillos",
        instruction: "Mide el diámetro dorsal-palmar metacarpiano para no irritar los tendones flexores.",
        clinicalPearl: "Longitudes habituales en metacarpiano: 10–14 mm; un exceso de 2 mm lesiona la polea A1.",
        targetPos: [0.16, 2.05, 0.48],
        targetDir: [0, 0, -1],
        view: "lateral",
        actionEffect: "measure_depth",
        measurementReadout: "12 mm bicortical (minitornillo 1.5 mm)",
      },
      {
        id: "hnd-6",
        stepNumber: 6,
        toolId: "screwdriver",
        title: "Fijar minitornillos y comprobar cascada digital",
        instruction: "Bloquea la rama transversa y diafisaria, comprobando flexión completa sin resalte.",
        clinicalPearl: "La estabilidad angular permite iniciar movilización precoz protegida desde las 48–72 horas.",
        targetPos: [0, 0.15, 0.48],
        targetDir: [0, 0, -1],
        view: "dorsal",
        actionEffect: "lock_screw",
        hecamCode: "09-0469",
      },
    ],
  },
  {
    regionId: "hip",
    title: "Artroplastia total no cementada de cadera (Volia)",
    fractureId: "oa",
    implantId: "tha-uncemented",
    indication: "Coxartrosis severa o necrosis avascular con necesidad de reemplazo acetabular y femoral.",
    steps: [
      {
        id: "hip-1",
        stepNumber: 1,
        toolId: "caliper",
        title: "Medir acetábulo y preparar lecho esponjoso",
        instruction: "Toca el trasfondo acetabular para calibrar el fresado hemisférico hasta hueso sangrante.",
        clinicalPearl: "La orientación objetivo del cotilo es 40°–45° de inclinación y 15°–20° de anteversión.",
        targetPos: [4.3, 10.9, 0.4],
        targetDir: [-0.7, -0.65, 0.28],
        view: "acetabulo",
        actionEffect: "reduce",
      },
      {
        id: "hip-2",
        stepNumber: 2,
        toolId: "implant",
        title: "Impactar cotilo no cementado press-fit y vástago",
        instruction: "Asienta la copa acetabular por press-fit y prepara el canal femoral con raspas progresivas.",
        clinicalPearl: "Verifica estabilidad rotacional del componente de prueba sin hundimiento axial.",
        targetPos: [4.2, 10.7, 0.35],
        targetDir: [-0.72, -0.64, 0.26],
        view: "anterior",
        actionEffect: "show_implant",
        hecamCode: "09-0756",
      },
      {
        id: "hip-3",
        stepNumber: 3,
        toolId: "drill",
        title: "Perforar tornillos acetabulares en cuadrante posterosuperior",
        instruction: "Prepara túnel en el cuadrante seguro de Wasielewski (posterosuperior).",
        clinicalPearl: "Evita los cuadrantes anteriores para proteger la arteria y vena ilíaca externa.",
        targetPos: [4.75, 11.7, 0.15],
        targetDir: [0.35, 0.88, -0.32],
        view: "acetabulo",
        actionEffect: "drill_pilot",
      },
      {
        id: "hip-4",
        stepNumber: 4,
        toolId: "depth-gauge",
        title: "Medir profundidad ósea ilíaca para tornillo acetabular",
        instruction: "Comprueba profundidad ósea ilíaca y descarta perforación hacia la pelvis verdadera.",
        clinicalPearl: "Longitud habitual en cuadrante posterosuperior: 25–35 mm.",
        targetPos: [4.75, 11.7, 0.15],
        targetDir: [0.35, 0.88, -0.32],
        view: "posterior",
        actionEffect: "measure_depth",
        measurementReadout: "30 mm hueso ilíaco (tornillo 6.5 mm)",
      },
      {
        id: "hip-5",
        stepNumber: 5,
        toolId: "screwdriver",
        title: "Asegurar tornillos de copa y acoplar inserto/cabeza",
        instruction: "Ajusta los tornillos acetabulares sin sobresalir para permitir el encaje del polietileno.",
        clinicalPearl: "Limpia cuidadosamente el cono Morse 12/14 antes de impactar la cabeza cerámica/metálica.",
        targetPos: [2.2, 9.6, 0.35],
        targetDir: [0.82, 0.55, 0.1],
        view: "anterior",
        actionEffect: "lock_screw",
        hecamCode: "09-0755",
      },
      {
        id: "hip-6",
        stepNumber: 6,
        toolId: "carm",
        title: "Comprobar longitud de miembros, offset y estabilidad",
        instruction: "Realiza control de Arco en C y prueba de estabilidad en flexión-rotación interna y extensión.",
        clinicalPearl: "La distancia del centro de rotación al trocánter menor verifica igualdad de longitud.",
        targetPos: [3.2, 10.1, 0.4],
        targetDir: [0, 0, -1],
        view: "anterior",
        actionEffect: "fluoro_check",
        hecamCode: "09-0756",
      },
    ],
  },
];

export function procedureForRegion(regionId: SceneId): SurgeryProcedure {
  const found = SURGERY_PROCEDURES.find((p) => p.regionId === regionId);
  if (!found) {
    throw new Error(`No hay procedimiento quirúrgico registrado para ${regionId}`);
  }
  return found;
}

function isVec3(v: unknown): v is Vec3 {
  return (
    Array.isArray(v) &&
    v.length === 3 &&
    v.every((n) => typeof n === "number" && Number.isFinite(n))
  );
}

export function validateSurgeryProcedures(
  procedures: SurgeryProcedure[],
  regions: RegionContent[],
): string[] {
  const errors: string[] = [];
  const regionMap = new Map<string, RegionContent>(regions.map((r) => [r.id, r]));
  const seenRegions = new Set<string>();

  for (const proc of procedures) {
    if (seenRegions.has(proc.regionId)) {
      errors.push(`Procedimiento duplicado para región ${proc.regionId}`);
    }
    seenRegions.add(proc.regionId);

    const reg = regionMap.get(proc.regionId);
    if (!reg) {
      errors.push(`Procedimiento referencia región inexistente: ${proc.regionId}`);
      continue;
    }

    if (!reg.patterns[proc.fractureId]) {
      errors.push(`${proc.regionId}: fractureId '${proc.fractureId}' no existe en región`);
    }
    if (!reg.implants[proc.implantId]) {
      errors.push(`${proc.regionId}: implantId '${proc.implantId}' no existe en región`);
    }
    if (proc.steps.length !== 6) {
      errors.push(`${proc.regionId}: debe tener 6 pasos (tiene ${proc.steps.length})`);
    }

    proc.steps.forEach((step, idx) => {
      if (step.stepNumber !== idx + 1) {
        errors.push(`${proc.regionId} paso ${step.id}: stepNumber=${step.stepNumber}, esperado ${idx + 1}`);
      }
      if (!SURGICAL_TOOLS[step.toolId]) {
        errors.push(`${proc.regionId} paso ${step.id}: toolId desconocido '${step.toolId}'`);
      }
      if (!isVec3(step.targetPos)) {
        errors.push(`${proc.regionId} paso ${step.id}: targetPos inválido`);
      }
      if (!isVec3(step.targetDir) || Math.hypot(...step.targetDir) < 1e-4) {
        errors.push(`${proc.regionId} paso ${step.id}: targetDir inválido o nulo`);
      }
      if (!reg.views.some((v) => v.id === step.view)) {
        errors.push(`${proc.regionId} paso ${step.id}: vista '${step.view}' no existe en ${proc.regionId}`);
      }
      if (step.hecamCode && !/^09-\d{4}$/.test(step.hecamCode)) {
        errors.push(`${proc.regionId} paso ${step.id}: código HECAM inválido '${step.hecamCode}'`);
      }
    });
  }

  for (const reg of regions) {
    if (!seenRegions.has(reg.id)) {
      errors.push(`Falta procedimiento quirúrgico para región ${reg.id}`);
    }
  }

  return errors;
}
