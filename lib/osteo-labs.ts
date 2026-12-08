// Casos clínicos interactivos (Simulador / Labs) del Atlas de osteosíntesis de Volia.
// Cada caso conecta un escenario clínico real con el visor 3D (fractura, reducción continua, implante y revisión técnica/comercial).
import type { RegionContent } from "./osteo-region.ts";
import type { FamilyId } from "./osteo-catalog.ts";

export type LabQuestion = {
  prompt: string;
  options: string[];
  answer: number;
  feedback: string;
};

export type OsteoLabCase = {
  id: string;
  regionId: string;
  title: string;
  difficulty: "Inicial" | "Intermedio" | "Avanzado";
  patientBrief: string;
  fractureId: string;
  preferredView: string;
  step1Diagnosis: LabQuestion;
  step2ReductionTarget: {
    minPct: number;
    metricName: string;
    targetText: string;
    displacedReadout: string;
    reducedReadout: string;
  };
  step3ImplantChoice: {
    prompt: string;
    correctImplantId: string;
    options: { implantId: string; label: string; rationale: string }[];
  };
  step4SafetyCheck: LabQuestion;
  voliaLink: {
    family: FamilyId;
    hecamCode: string;
    systemNote: string;
  };
};

export const OSTEO_LABS: OsteoLabCase[] = [
  {
    id: "lab-radius-c2",
    regionId: "radius",
    title: "Radio distal con conminución dorsal tras caída",
    difficulty: "Inicial",
    patientBrief: "Mujer de 62 años, caída con mano en extensión. Dolor e impotencia funcional en muñeca derecha; radiografía muestra trazo articular simple con metáfisis dorsal fragmentada y pérdida de altura radial.",
    fractureId: "c2",
    preferredView: "volar",
    step1Diagnosis: {
      prompt: "¿Qué clasificación AO/OTA describe mejor esta fractura articular completa con metáfisis multifragmentaria?",
      options: ["2R3A2 (extraarticular simple)", "2R3B3 (parcial volar)", "2R3C2 (articular simple + metáfisis multifragmentaria)"],
      answer: 2,
      feedback: "Correcto: 2R3C2 combina un trazo articular completo con conminución metafisaria dorsal, por lo que pierde apoyo dorsal.",
    },
    step2ReductionTarget: {
      minPct: 85,
      metricName: "Inclinación volar e inclinación radial",
      targetText: "Lleve la reducción al ≥ 85 % para restaurar la inclinación volar (~11°) y la longitud radial sin escalón articular (> 2 mm).",
      displacedReadout: "Desplazamiento dorsal activo: inclinación volar invertida y acortamiento radial.",
      reducedReadout: "Reducción anatómica lograda: inclinación volar ~11°, altura radial recuperada y carpo alineado.",
    },
    step3ImplantChoice: {
      prompt: "Con hueso osteoporótico y conminución dorsal, ¿qué implante de Volia aporta sostén de ángulo estable?",
      correctImplantId: "plate",
      options: [
        { implantId: "plate", label: "Placa volar bloqueada (AVL / MR-VA)", rationale: "Actúa como contrafuerte volar con tornillos bloqueados distales subcondrales sin depender de la cortical dorsal conminuta." },
        { implantId: "kwires", label: "Agujas de Kirschner aisladas", rationale: "Las agujas percutáneas pierden altura radial con facilidad cuando hay conminución dorsal metafisaria." },
        { implantId: "exfix", label: "Fijador externo puente", rationale: "Se reserva para partes blandas muy comprometidas o politrauma, no es primera línea en 2R3C2 cerrada estable." },
      ],
    },
    step4SafetyCheck: {
      prompt: "En el control fluoroscópico final con placa volar, ¿qué dos riesgos vigila de forma prioritaria?",
      options: [
        "Posición proximal a la línea divisoria (protege FPL) y longitud de tornillos en dorso (protege EPL)",
        "Que la placa cruce la articulación radiocarpiana para sujetar el escafoides",
        "Dejar los tornillos sobresaliendo 4 mm por dorsal para mayor agarre",
      ],
      answer: 0,
      feedback: "Exacto: mantener la placa proximal a la línea divisoria protege el flexor largo del pulgar (FPL), y medir sin protrusión dorsal protege el extensor largo del pulgar (EPL).",
    },
    voliaLink: {
      family: "placas-anatomicas",
      hecamCode: "09-0358",
      systemNote: "Portafolio Volia: 17 sistemas de radio distal (MR-VA y AVL de ángulo variable, 2.4/2.7 mm, izquierdo y derecho).",
    },
  },
  {
    id: "lab-radius-b3",
    regionId: "radius",
    title: "Fractura de Barton volar con subluxación del carpo",
    difficulty: "Intermedio",
    patientBrief: "Varón de 38 años, accidente deportivo en flexión de muñeca. El fragmento volar articular se desliza hacia proximal y palmar arrastrando el carpo.",
    fractureId: "b3",
    preferredView: "radial",
    step1Diagnosis: {
      prompt: "¿Qué patrón AO/OTA corresponde a esta fractura parcial articular del borde volar?",
      options: ["2R3B3 (Barton volar)", "2R3A2 (Colles extraarticular)", "2R3C2 (articular completa)"],
      answer: 0,
      feedback: "Correcto: 2R3B3 es una fractura de cizallamiento parcial articular del borde volar con inestabilidad del carpo.",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Congruencia volar y eje del carpo",
      targetText: "Reduzca el fragmento volar (≥ 90 %) hasta recentrar el semilunar y el escafoides sobre la fosa articular.",
      displacedReadout: "Subluxación volar del carpo y escalón articular anterior.",
      reducedReadout: "Carpo recentrado sobre las fosas escafoidea y semilunar.",
    },
    step3ImplantChoice: {
      prompt: "¿Qué principio biomecánico e implante resuelven el cizallamiento del borde volar?",
      correctImplantId: "plate",
      options: [
        { implantId: "plate", label: "Placa volar en efecto contrafuerte (buttress)", rationale: "Sostiene el fragmento marginal volar contra la fuerza de cizallamiento del carpo." },
        { implantId: "kwires", label: "Agujas de Kirschner dorsales", rationale: "No neutralizan las fuerzas de cizallamiento palmar del Barton volar." },
        { implantId: "exfix", label: "Fijador externo sin placa", rationale: "La ligamentotaxis sola no contiene el desplazamiento volar de un fragmento marginal." },
      ],
    },
    step4SafetyCheck: {
      prompt: "Cuando el fragmento del borde volar es muy distal (borde de la línea divisoria), ¿qué detalle comercial/técnico verifica?",
      options: [
        "Disponibilidad de placa distal de bajo perfil o de ángulo variable (HECAM 09-0844 / 09-0358) y seguimiento por posible irritación del FPL",
        "Usar una placa de fémur proximal recortada",
        "Colocar la placa por vía dorsal sin reducir el fragmento volar",
      ],
      answer: 0,
      feedback: "Correcto: en fragmentos muy distales se prefieren placas anatómicas de bajo perfil o ángulo variable para dirigir tornillos subcondrales sin irritar el FPL.",
    },
    voliaLink: {
      family: "placas-anatomicas",
      hecamCode: "09-0844",
      systemNote: "Confirmar siempre lado (izquierdo/derecho) y si el caso requiere placa estándar o muy distal.",
    },
  },
  {
    id: "lab-tibia-b2",
    regionId: "tibia",
    title: "Fractura diafisaria de tibia con cuña cerrada",
    difficulty: "Inicial",
    patientBrief: "Motociclista de 29 años con traumatismo cerrado de pierna derecha, piel íntegra, edema moderado. Radiografía AP y lateral muestran fractura diafisaria media con tercer fragmento en cuña.",
    fractureId: "b2",
    preferredView: "anterior",
    step1Diagnosis: {
      prompt: "¿Qué código AO/OTA corresponde a una fractura diafisaria de tibia con cuña intacta?",
      options: ["42A3 (simple transversa)", "42B2 (cuña intacta)", "42C2 (segmentaria)"],
      answer: 1,
      feedback: "Correcto: 42B2 corresponde a una fractura diafisaria de tibia con tercer fragmento en cuña intacta.",
    },
    step2ReductionTarget: {
      minPct: 85,
      metricName: "Alineación axial (varo/valgo < 5°) y rotación",
      targetText: "Alinee el eje mecánico de la tibia (≥ 85 %) manteniendo longitud y rotación sin acortamiento.",
      displacedReadout: "Desviación angular en valgo/acortamiento y desplazamiento de la cuña.",
      reducedReadout: "Eje tibial alineado (< 5°), longitud restaurada y cuña aproximada.",
    },
    step3ImplantChoice: {
      prompt: "¿Cuál es el estándar de oro para estabilizar una fractura diafisaria cerrada de tibia en adulto?",
      correctImplantId: "nail",
      options: [
        { implantId: "nail", label: "Clavo endomedular fresado bloqueado", rationale: "Tutor intramedular que reparte carga axial, respeta el hematoma fracturario y permite carga temprana controlada." },
        { implantId: "plate", label: "Placa medial abierta convencional", rationale: "Requiere mayor disección de partes blandas sobre una cara tibial con poca cobertura muscular." },
        { implantId: "exfix", label: "Fijador externo definitivo", rationale: "Se prefiere para control de daños o fracturas abiertas graves, no como primera elección definitiva cerrada." },
      ],
    },
    step4SafetyCheck: {
      prompt: "Antes de preparar una caja de clavo tibial en Volia, ¿qué verifica en los ítems y medidas?",
      options: [
        "Diámetro (8–11 mm), longitud tibial, número de pernos de bloqueo proximales/distales y si el pliego HECAM lo pide aparte (ver 09-0200)",
        "Solo el color de la caja quirúrgica",
        "Que el clavo sea de 4,5 mm sin bloqueo",
      ],
      answer: 0,
      feedback: "Correcto: en Volia/HECAM conviene confirmar diámetro y longitud del clavo endomedular, pernos de bloqueo y el instrumental completo.",
    },
    voliaLink: {
      family: "clavos",
      hecamCode: "09-0200",
      systemNote: "Volia trabaja clavos encerrojados tibiales y sistemas endomedulares con instrumental de bloqueo proximal y distal.",
    },
  },
  {
    id: "lab-tibia-c2",
    regionId: "tibia",
    title: "Fractura segmentaria de tibia con partes blandas en riesgo",
    difficulty: "Avanzado",
    patientBrief: "Varón de 44 años tras atropello. Fractura bifocal/segmentaria de diáfisis tibial con flictenas y edema tenso severo que contraindica incisiones extensas inmediatas.",
    fractureId: "c2",
    preferredView: "lateral",
    step1Diagnosis: {
      prompt: "¿Qué clasificación AO/OTA describe un segmento diafisario intermedio aislado entre dos trazos?",
      options: ["42A3", "42B2", "42C2 (segmentaria)"],
      answer: 2,
      feedback: "Correcto: 42C2 corresponde a una fractura diafisaria segmentaria compleja.",
    },
    step2ReductionTarget: {
      minPct: 80,
      metricName: "Longitud tibial y eje general (control de daños)",
      targetText: "Restaure la longitud y el eje general (≥ 80 %) para proteger partes blandas y vasos.",
      displacedReadout: "Segmento intermedio rotado y acortamiento tibial con tensión de partes blandas.",
      reducedReadout: "Longitud y alineación global restablecidas para estabilización temporal.",
    },
    step3ImplantChoice: {
      prompt: "Con edema tenso y flictenas en fase aguda, ¿qué opción del modelo 3D aplica el principio de control de daños?",
      correctImplantId: "exfix",
      options: [
        { implantId: "exfix", label: "Fijador externo uniplanar / modular", rationale: "Estabiliza el hueso lejos del foco lesionado mediante pines percutáneos sin agredir las partes blandas." },
        { implantId: "plate", label: "Placa medial abierta en foco conminuto", rationale: "Alto riesgo de dehiscencia e infección sobre piel con flictenas y edema severo." },
        { implantId: "nail", label: "Clavo definitivo inmediato sin evaluar partes blandas", rationale: "En control de daños o compromiso cutáneo severo se prioriza fijación externa temporal." },
      ],
    },
    step4SafetyCheck: {
      prompt: "Al colocar pines de Schanz del fijador externo en tibia, ¿qué principio anatómico se respeta?",
      options: [
        "Insertar por la cara anteromedial subcutánea evitando el paquete tibial anterior y la zona de futura incisión definitiva",
        "Colocar todos los pines dentro del trazo de fractura",
        "Cruzar la articulación del tobillo con la placa medial",
      ],
      answer: 0,
      feedback: "Correcto: los pines se colocan en zona segura anteromedial, alejados del foco y respetando la futura cirugía definitiva.",
    },
    voliaLink: {
      family: "fijadores",
      hecamCode: "09-0626",
      systemNote: "HECAM incluye fijadores externos lineales para tibia (09-0626) y sistemas circulares tipo Ilizarov (09-0686).",
    },
  },
  {
    id: "lab-femur-a2",
    regionId: "femur",
    title: "Fractura pertrocantérica multifragmentaria en adulto mayor",
    difficulty: "Inicial",
    patientBrief: "Mujer de 78 años tras caída domiciliaria. Acortamiento y rotación externa del miembro inferior derecho. Radiografía muestra fractura trocantérica con trocánter menor suelto y pared lateral fina.",
    fractureId: "a2",
    preferredView: "anterior",
    step1Diagnosis: {
      prompt: "¿Cómo se clasifica esta fractura trocantérica multifragmentaria con pérdida del soporte posteromedial?",
      options: ["31A1 (pertrocantérica simple)", "31A2 (pertrocantérica multifragmentaria)", "31A3 (oblicuidad invertida)"],
      answer: 1,
      feedback: "Correcto: 31A2 presenta fragmentación multifragmentaria con compromiso del trocánter menor (calcar).",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Ángulo cervicodiafisario (~130°) y reducción del varo",
      targetText: "Corrija el varo y alinee el cuello femoral (≥ 90 %) antes de pasar la aguja guía cefálica.",
      displacedReadout: "Colapso en varo del cuello y desplazamiento posteromedial del trocánter menor.",
      reducedReadout: "Ángulo cervicodiafisario (~130°) y contacto cortical anterior recuperados.",
    },
    step3ImplantChoice: {
      prompt: "Sin apoyo posteromedial estable y con pared lateral delgada, ¿qué implante ofrece mayor soporte biomecánico?",
      correctImplantId: "nail",
      options: [
        { implantId: "nail", label: "Clavo cefalomedular", rationale: "Al estar dentro del canal actúa con brazo de palanca corto y hace de tope lateral para impedir la medialización excesiva." },
        { implantId: "plate", label: "Placa lateral sin soporte intramedular", rationale: "En pared lateral incompetente tiene mayor riesgo de colapso y cut-out." },
      ],
    },
    step4SafetyCheck: {
      prompt: "En fluoroscopia AP y axial de cadera, ¿qué referencia asegura una buena fijación del tornillo cefálico?",
      options: [
        "Posición centro-inferior en la cabeza femoral con TAD (Tip-Apex Distance) < 25 mm sin perforar la cortical articular",
        "Posición superior-anterior en el límite del cartílago",
        "Dejar el tornillo en el cuello sin entrar en la cabeza femoral",
      ],
      answer: 0,
      feedback: "Correcto: mantener el tornillo centro/inferior y con TAD < 25 mm reduce drásticamente el riesgo de cut-out.",
    },
    voliaLink: {
      family: "cefalomedulares",
      hecamCode: "09-0842",
      systemNote: "Volia dispone de clavo cefalomedular (HECAM 09-0842 estándar y 09-0843 largo, en ángulo de ~130°).",
    },
  },
  {
    id: "lab-femur-a3",
    regionId: "femur",
    title: "Fractura intertrocantérica de oblicuidad invertida",
    difficulty: "Avanzado",
    patientBrief: "Varón de 68 años con fractura de fémur proximal derecho. El trazo corre desde la cortical medial alta hacia la cortical lateral baja; el fragmento distal tiende a deslizarse hacia medial.",
    fractureId: "a3",
    preferredView: "anterior",
    step1Diagnosis: {
      prompt: "¿Qué código AO/OTA corresponde a esta fractura de oblicuidad invertida?",
      options: ["31A1", "31A2", "31A3 (intertrocantérica / oblicuidad invertida)"],
      answer: 2,
      feedback: "Correcto: 31A3 tiene un trazo oblicuo invertido (o transverso subtrocantérico) sumamente inestable frente al deslizamiento medial.",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Alineación de diáfisis (evitar medialización)",
      targetText: "Neutralice la medialización de la diáfisis (≥ 90 %) restableciendo el eje femoral.",
      displacedReadout: "Medialización distal por tracción de aductores e incompetencia de la cortical lateral.",
      reducedReadout: "Diáfisis realineada bajo el fragmento trocantérico proximal.",
    },
    step3ImplantChoice: {
      prompt: "¿Cuál es la elección correcta en 31A3 (oblicuidad invertida)?",
      correctImplantId: "nail",
      options: [
        { implantId: "nail", label: "Clavo cefalomedular (obligatorio)", rationale: "Bloquea mecánicamente la medialización de la diáfisis y soporta la carga axial intramedular." },
        { implantId: "plate", label: "Placa lateral deslizante", rationale: "Contraindicada como fijación estándar en 31A3: el trazo paralelo al tornillo favorece el colapso y falla." },
      ],
    },
    step4SafetyCheck: {
      prompt: "¿Cuál es el punto de entrada anatómico correcto para el clavo cefalomedular?",
      options: [
        "La punta del trocánter mayor alineada con el canal diafisario",
        "La cara medial del trocánter menor",
        "Por debajo del cuello quirúrgico lateral",
      ],
      answer: 0,
      feedback: "Correcto: entrar en la punta del trocánter mayor evita generar un varo iatrogénico del fragmento proximal.",
    },
    voliaLink: {
      family: "cefalomedulares",
      hecamCode: "09-0843",
      systemNote: "En trazos con extensión subtrocantérica conviene tener disponible versión larga (09-0843).",
    },
  },
  {
    id: "lab-humerus-b1",
    regionId: "humerus",
    title: "Fractura de hombro en 3 fragmentos (cuello + troquíter)",
    difficulty: "Intermedio",
    patientBrief: "Mujer de 65 años tras caída lateral sobre hombro derecho. Radiografía revela fractura del cuello quirúrgico y ascenso posterior del troquíter por tracción del manguito rotador.",
    fractureId: "b1",
    preferredView: "lateral",
    step1Diagnosis: {
      prompt: "¿Cómo se codifica en AO/OTA una fractura extraarticular bifocal de cuello quirúrgico y troquíter?",
      options: ["11A2 (unifocal)", "11B1 (bifocal cuello + tuberosidad)", "11C1 (cuello anatómico articular)"],
      answer: 1,
      feedback: "Correcto: 11B1 describe la lesión bifocal extraarticular que combina cuello quirúrgico y una tuberosidad.",
    },
    step2ReductionTarget: {
      minPct: 85,
      metricName: "Altura del troquíter y ángulo cervicodiafisario (~135°)",
      targetText: "Descienda el troquíter y corrija el varo de la cabeza (≥ 85 %) para recuperar la anatomía del manguito.",
      displacedReadout: "Troquíter elevado bajo el acromion y cabeza humeral inclinada en varo.",
      reducedReadout: "Troquíter reducido bajo el nivel cefálico y arco de calcar alineado.",
    },
    step3ImplantChoice: {
      prompt: "¿Qué implante permite fijar simultáneamente la cabeza, el calcar y suturar el troquíter?",
      correctImplantId: "plate",
      options: [
        { implantId: "plate", label: "Placa anatómica bloqueada 3,5 mm (tipo PHILOS)", rationale: "Provee múltiples tornillos divergentes en cabeza, tornillo de calcar inferomedial y ojales para sutura del manguito." },
        { implantId: "nail", label: "Clavo endomedular simple sin sutura directa del troquíter", rationale: "El troquíter desplazado posterior y superior suele requerir control directo con placa y suturas." },
      ],
    },
    step4SafetyCheck: {
      prompt: "¿Qué dos reglas evitan el pinzamiento subacromial y el colapso en varo al colocar una placa PHILOS?",
      options: [
        "Ubicar la placa 5–8 mm distal al vértice del troquíter y colocar el tornillo oblicuo de soporte del calcar medial",
        "Colocar la placa por encima del troquíter y omitir el tornillo inferior",
        "Perforar deliberadamente la superficie glenoidea para mayor anclaje",
      ],
      answer: 0,
      feedback: "Correcto: respetar los 5–8 mm distales al troquíter evita choque subacromial, y el tornillo de calcar sostiene la cabeza.",
    },
    voliaLink: {
      family: "placas-anatomicas",
      hecamCode: "09-0704",
      systemNote: "Volia cuenta con 10 sistemas para húmero, incluyendo placa proximal tipo PHILOS (09-0334) y ángulo variable (09-0704).",
    },
  },
  {
    id: "lab-humerus-a2",
    regionId: "humerus",
    title: "Cuello quirúrgico de húmero en 2 partes",
    difficulty: "Inicial",
    patientBrief: "Paciente de 54 años con fractura desplazada en 2 fragmentos del cuello quirúrgico del húmero derecho, tuberosidades íntegras.",
    fractureId: "a2",
    preferredView: "anterior",
    step1Diagnosis: {
      prompt: "¿Qué código AO/OTA corresponde a una fractura extraarticular unifocal del cuello quirúrgico?",
      options: ["11A2", "11B1", "11C1"],
      answer: 0,
      feedback: "Correcto: 11A2 es una fractura extraarticular unifocal (2 fragmentos de Neer).",
    },
    step2ReductionTarget: {
      minPct: 85,
      metricName: "Alineación cuello-diáfisis (~135°)",
      targetText: "Reduzca la traslación medial de la diáfisis y el varo proximal (≥ 85 %).",
      displacedReadout: "Cabeza en varo y diáfisis desplazada hacia medial por el pectoral mayor.",
      reducedReadout: "Eje cuello-diáfisis restablecido (~135°) con contacto metafisario.",
    },
    step3ImplantChoice: {
      prompt: "Si el cirujano opta por un abordaje mínimo percutáneo preservando periostio, ¿qué implante de Volia utiliza?",
      correctImplantId: "nail",
      options: [
        { implantId: "nail", label: "Clavo endomedular de húmero proximal (titanio)", rationale: "Ofrece fijación intramedular axial con mínima disección en fracturas de 2 partes con tuberosidades íntegras." },
        { implantId: "plate", label: "Placa bloqueada lateral", rationale: "También es válida en abordaje abierto, pero el clavo es el tutor intramedular específico para preservación perióstica." },
      ],
    },
    step4SafetyCheck: {
      prompt: "En el clavo humeral, ¿qué precaución evita el dolor residual del hombro al elevar el brazo?",
      options: [
        "Avellanar el extremo proximal del clavo justo bajo la cortical articular sin dejarlo prominente en el espacio subacromial",
        "Dejar 5 mm del clavo sobresaliendo sobre el troquíter",
        "Colocar un solo tornillo en diáfisis sin bloqueo proximal",
      ],
      answer: 0,
      feedback: "Correcto: un clavo prominente irrita el manguito rotador y choca contra el acromion.",
    },
    voliaLink: {
      family: "clavos",
      hecamCode: "09-0202",
      systemNote: "HECAM contempla clavo endomedular humeral de titanio (09-0204) y multidireccional (09-0202).",
    },
  },
  {
    id: "lab-clavicle-m2b",
    regionId: "clavicle",
    title: "Fractura diafisaria de clavícula con cuña y acortamiento",
    difficulty: "Inicial",
    patientBrief: "Ciclista de 31 años tras caída sobre hombro derecho. Deformidad visible en tercio medio; radiografía muestra tercer fragmento en cuña y acortamiento de 2,4 cm.",
    fractureId: "m2b",
    preferredView: "superior",
    step1Diagnosis: {
      prompt: "¿Qué clasificación AO/OTA corresponde a esta fractura diafisaria con fragmento en cuña?",
      options: ["15.2A (diafisaria simple)", "15.2B (diafisaria con cuña)", "15.3A (tercio lateral)"],
      answer: 1,
      feedback: "Correcto: 15.2B corresponde a fractura de diáfisis clavicular con tercer fragmento en cuña.",
    },
    step2ReductionTarget: {
      minPct: 85,
      metricName: "Longitud clavicular y continuidad de la curva en S",
      targetText: "Restaure la longitud clavicular (acortamiento < 1 cm) y alinee la cuña (≥ 85 %).",
      displacedReadout: "Fragmento medial elevado por el ECM, cuña rotada y acortamiento > 2 cm.",
      reducedReadout: "Curva en S reconstruida con longitud simétrica.",
    },
    step3ImplantChoice: {
      prompt: "¿Qué implante del catálogo Volia se adapta a la doble curvatura del tercio medio?",
      correctImplantId: "plate-shaft",
      options: [
        { implantId: "plate-shaft", label: "Placa anatómica en S para diáfisis (3,5 mm)", rationale: "Sigue la curva en S medial-lateral y fija al menos 3 tornillos bicorticales a cada lado." },
        { implantId: "plate-lateral", label: "Placa de tercio externo", rationale: "Está diseñada para el extremo acromial, no para centrarse en fracturas medias." },
      ],
    },
    step4SafetyCheck: {
      prompt: "Al brocar los tornillos de superior a inferior en la diáfisis media, ¿qué estructura vital protege?",
      options: [
        "La vena y arteria subclavias y el plexo braquial bajo la cortical inferior",
        "La arteria braquial en el codo",
        "El nervio ciático poplíteo",
      ],
      answer: 0,
      feedback: "Correcto: el paquete vasculonervioso subclavio discurre justo debajo del tercio medio de la clavícula.",
    },
    voliaLink: {
      family: "placas-anatomicas",
      hecamCode: "09-0499",
      systemNote: "Volia ofrece 6 sistemas para clavícula (S anatómica, reconstrucción, con extensión y gancho). Confirmar lado derecho/izquierdo.",
    },
  },
  {
    id: "lab-clavicle-lat3a",
    regionId: "clavicle",
    title: "Fractura inestable de tercio externo de clavícula",
    difficulty: "Intermedio",
    patientBrief: "Mujer de 41 años con caída directa sobre el hombro. Radiografía evidencia fractura en el tercio lateral (Neer II) con marcado ascenso del muñón medial y fragmento distal corto.",
    fractureId: "lat3a",
    preferredView: "anterior",
    step1Diagnosis: {
      prompt: "¿Cómo se codifica en AO/OTA esta fractura extraarticular del tercio lateral de clavícula?",
      options: ["15.2A", "15.2B", "15.3A (tercio lateral extraarticular)"],
      answer: 2,
      feedback: "Correcto: 15.3A agrupa las fracturas extraarticulares del segmento lateral clavicular.",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Nivelación medial-lateral y distancia coracoclavicular",
      targetText: "Descienda el segmento medial para nivelarlo con el extremo lateral (≥ 90 %).",
      displacedReadout: "Ascenso marcado del segmento medial por rotura/desinserción coracoclavicular.",
      reducedReadout: "Extremos alineados al nivel de la articulación AC sin escalón.",
    },
    step3ImplantChoice: {
      prompt: "El fragmento distal mide apenas 1,8 cm y es muy aplanado. ¿Qué placa es la indicada?",
      correctImplantId: "plate-lateral",
      options: [
        { implantId: "plate-lateral", label: "Placa anatómica de tercio externo (2,7 / 3,5 mm)", rationale: "Su cabeza lateral ensanchada aloja múltiples tornillos bloqueados de 2,7 mm en un fragmento distal corto." },
        { implantId: "plate-shaft", label: "Placa diafisaria recta de 3,5 mm", rationale: "No logra colocar suficientes tornillos en un extremo acromial corto y plano." },
      ],
    },
    step4SafetyCheck: {
      prompt: "Antes de cerrar en quirófano con placa de tercio externo, ¿qué verifica en el extremo más lateral?",
      options: [
        "Que ninguno de los tornillos laterales de 2,7 mm invada la articulación acromioclavicular (AC)",
        "Que la placa pase por encima del acromion fijándolo",
        "Usar tornillos de 6,5 mm en la punta lateral",
      ],
      answer: 0,
      feedback: "Correcto: los tornillos deben quedar dentro de la clavícula lateral respetando el espacio articular AC.",
    },
    voliaLink: {
      family: "placas-anatomicas",
      hecamCode: "09-0497",
      systemNote: "En HECAM corresponde al ítem 09-0497 (2,7/3,5 mm tercio externo); si hay luxación AC pura existen kits 09-0488 / 09-0272.",
    },
  },
];

export function labsForRegion(regionId: string): OsteoLabCase[] {
  return OSTEO_LABS.filter((l) => l.regionId === regionId);
}

export function validateLabs(labs: OsteoLabCase[], regions: RegionContent[]): string[] {
  const byId = new Map(regions.map((r) => [r.id, r]));
  const out: string[] = [];
  const seen = new Set<string>();
  for (const lab of labs) {
    if (seen.has(lab.id)) out.push(`lab duplicado: ${lab.id}`);
    seen.add(lab.id);
    const reg = byId.get(lab.regionId);
    if (!reg) { out.push(`${lab.id}: región ${lab.regionId} no existe`); continue; }
    if (!reg.patterns[lab.fractureId] || lab.fractureId === "none") out.push(`${lab.id}: fractura ${lab.fractureId} inválida`);
    if (!reg.views.some((v) => v.id === lab.preferredView)) out.push(`${lab.id}: vista ${lab.preferredView} no existe`);
    if (!reg.implants[lab.step3ImplantChoice.correctImplantId]) out.push(`${lab.id}: implante correcto ${lab.step3ImplantChoice.correctImplantId} no existe`);
    for (const opt of lab.step3ImplantChoice.options) {
      if (!reg.implants[opt.implantId]) out.push(`${lab.id}: opción ${opt.implantId} no existe`);
    }
    if (lab.step1Diagnosis.answer < 0 || lab.step1Diagnosis.answer >= lab.step1Diagnosis.options.length) {
      out.push(`${lab.id}: respuesta de paso 1 fuera de rango`);
    }
    if (lab.step4SafetyCheck.answer < 0 || lab.step4SafetyCheck.answer >= lab.step4SafetyCheck.options.length) {
      out.push(`${lab.id}: respuesta de paso 4 fuera de rango`);
    }
  }
  return out;
}
