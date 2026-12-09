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
  {
    id: "lab-ankle-b2",
    regionId: "ankle",
    title: "Fractura bimaleolar transsindesmal de tobillo",
    difficulty: "Inicial",
    patientBrief: "Mujer de 58 años tras inversión forzada de tobillo derecho. Radiografía de mortaja muestra trazo oblicuo en peroné distal a la altura del plafón, fractura de maléolo medial y desplazamiento lateral del astrágalo.",
    fractureId: "b2",
    preferredView: "mortaja",
    step1Diagnosis: {
      prompt: "¿Qué clasificación AO/OTA corresponde a esta lesión transsindesmal bimaleolar?",
      options: ["44A1 (infrasindesmal)", "44B2 (transsindesmal con lesión medial)", "44C1 (suprasindesmal)"],
      answer: 1,
      feedback: "Correcto: 44B2 es una fractura transsindesmal (Weber B) combinada con fractura del maléolo medial.",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Simetría de la mortaja y longitud del peroné",
      targetText: "Restaure la longitud del peroné y recentre el astrágalo bajo el plafón (≥ 90 %) hasta cerrar el espacio claro medial (< 4 mm).",
      displacedReadout: "Astrágalo lateralizado, peroné acortado y maléolo medial descendido.",
      reducedReadout: "Mortaja simétrica, espacio claro medial cerrado y ambos maléolos alineados.",
    },
    step3ImplantChoice: {
      prompt: "En hueso metafisario distal de peroné con paciente de 58 años, ¿qué placa anatómica de Volia da mayor agarre distal?",
      correctImplantId: "plate-fibula",
      options: [
        { implantId: "plate-fibula", label: "Placa anatómica LCP peroné distal (2,7 / 3,5 mm)", rationale: "Sus múltiples tornillos bloqueados distales de 2,7 mm aseguran fijación angular estable en el maléolo lateral." },
        { implantId: "third-tubular", label: "Solo placa tercio de caña sin tornillos mediales", rationale: "Puede usarse en hueso fuerte, pero la placa anatómica LCP aporta mejor estabilidad angular distal." },
        { implantId: "medial-screws", label: "Solo tornillos mediales sin fijar el peroné", rationale: "El peroné gobierna la longitud y el centrado del astrágalo; siempre debe fijarse." },
      ],
    },
    step4SafetyCheck: {
      prompt: "En la placa anatómica de peroné distal, ¿qué se vigila en los tornillos distales de 2,7 mm y en el lado medial?",
      options: [
        "Que los tornillos laterales distales no penetren hacia el astrágalo y que el maléolo medial quede comprimido con tornillos paralelos",
        "Acortar el peroné 3 mm para relajar la sindesmosis",
        "Cruzar el plafón tibial con tornillos desde la placa lateral",
      ],
      answer: 0,
      feedback: "Correcto: los tornillos distales deben ser monocorticales o medidos con cuidado para no dañar la articulación talofibular.",
    },
    voliaLink: {
      family: "placas-anatomicas",
      hecamCode: "09-0710",
      systemNote: "Volia cubre peroné distal en ángulo variable (09-0710) y premoldeada derecha/izquierda (09-0338).",
    },
  },
  {
    id: "lab-ankle-c1",
    regionId: "ankle",
    title: "Fractura suprasindesmal con diástasis tibiofibular",
    difficulty: "Avanzado",
    patientBrief: "Varón de 36 años con traumatismo en pronación-rotación externa. Radiografía evidencia fractura diafisaria de peroné por encima del plafón y apertura del espacio tibiofibular distal (> 6 mm).",
    fractureId: "c1",
    preferredView: "mortaja",
    step1Diagnosis: {
      prompt: "¿Qué código AO/OTA corresponde a esta fractura diafisaria suprasindesmal con lesión de la sindesmosis?",
      options: ["44A1", "44B2", "44C1 (suprasindesmal simple)"],
      answer: 2,
      feedback: "Correcto: 44C1 (Weber C) sitúa el trazo por encima de la sindesmosis, implicando lesión ligamentaria tibiofibular.",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Reducción de longitud fibular e incisura (TFCS < 6 mm)",
      targetText: "Recupere la longitud del peroné y cierre la diástasis tibiofibular en la incisura (≥ 90 %).",
      displacedReadout: "Sindesmosis abierta, peroné acortado y astrágalo desplazado lateralmente.",
      reducedReadout: "Peroné asentado en la incisura fibular y mortaja congruente.",
    },
    step3ImplantChoice: {
      prompt: "¿Qué combinación del modelo 3D estabiliza el foco suprasindesmal y la sindesmosis abierta?",
      correctImplantId: "third-tubular",
      options: [
        { implantId: "third-tubular", label: "Placa lateral tercio de caña 3,5 mm + tornillo transsindesmal", rationale: "Fija la diáfisis fibular y mantiene la sindesmosis reducida a ~2 cm sobre el plafón con el tornillo de situación." },
        { implantId: "medial-screws", label: "Solo tornillos en maléolo medial", rationale: "No estabiliza el peroné suprasindesmal ni la diástasis de la sindesmosis." },
      ],
    },
    step4SafetyCheck: {
      prompt: "¿Con qué ángulo y función se coloca el tornillo transsindesmal?",
      options: [
        "Dirigido 25°–30° de posterior-lateral hacia anterior-medial como tornillo de posición (sin sobrecomprimir)",
        "Dirigido 30° hacia posterior apretado como tornillo de tracción",
        "Dentro de la interlínea articular tibiotalar",
      ],
      answer: 0,
      feedback: "Correcto: el vector 25°–30° anteromedial sigue la anatomía real tibia-peroné y evita estrechar la mortaja.",
    },
    voliaLink: {
      family: "placas-generales",
      hecamCode: "09-0365",
      systemNote: "En HECAM la placa tercio de caña 3,5 mm es 09-0365 y existen sistemas de reparación de sindesmosis (09-0778).",
    },
  },
  {
    id: "lab-hand-neck",
    regionId: "hand",
    title: "Fractura del boxeador con angulación volar severa",
    difficulty: "Inicial",
    patientBrief: "Joven de 23 años tras impacto con puño cerrado. Hundimiento del 5.º nudillo derecho; radiografía oblicua muestra angulación volar de 48° en el cuello del 5.º metacarpiano.",
    fractureId: "neck",
    preferredView: "lateral",
    step1Diagnosis: {
      prompt: "¿Qué código AO/OTA corresponde a esta fractura del cuello del 5.º metacarpiano?",
      options: ["77.5.1A (base)", "77.5.2A (diáfisis)", "77.5.3A (cuello / boxeador)"],
      answer: 2,
      feedback: "Correcto: 77.5.3A corresponde al cuello del 5.º metacarpiano, donde los interóseos flexionan la cabeza hacia palmar.",
    },
    step2ReductionTarget: {
      minPct: 85,
      metricName: "Corrección de angulación volar y control rotacional",
      targetText: "Eleve la cabeza metacarpiana y corrija la angulación dorsal/volar (≥ 85 %).",
      displacedReadout: "Cabeza caída hacia palmar (~42°–48°) con vértice dorsal prominente.",
      reducedReadout: "Cabeza metacarpiana alineada con la diáfisis y sin malrotación.",
    },
    step3ImplantChoice: {
      prompt: "Si el paciente necesita movilización temprana sin férula prolongada, ¿qué implante de Volia ofrece estabilidad angular distal?",
      correctImplantId: "miniplate-t",
      options: [
        { implantId: "miniplate-t", label: "Miniplaca bloqueada en T 2,0 mm", rationale: "Su rama transversal distal coloca dos tornillos en la cabeza/cuello manteniendo la reducción sin cruzar la articulación." },
        { implantId: "miniplate-straight", label: "Miniplaca recta proximal en la base", rationale: "No alcanza a fijar la cabeza distal en fracturas del cuello." },
        { implantId: "kwires", label: "Agujas de Kirschner en bouquet", rationale: "También son válidas si se busca cirugía percutánea, pero requieren inmovilización protectora más prolongada." },
      ],
    },
    step4SafetyCheck: {
      prompt: "Antes de cerrar la herida dorsal en cualquier osteosíntesis de metacarpiano, ¿qué maniobra es obligatoria?",
      options: [
        "Flexionar pasivamente todos los dedos para verificar que no hay cruce ni tijera (0° de malrotación)",
        "Dejar los tornillos sobresaliendo 4 mm por palmar",
        "Inmovilizar la muñeca en flexión palmar máxima de 70°",
      ],
      answer: 0,
      feedback: "Correcto: comprobar la cascada digital en flexión hacia el escafoides descarta malrotación residual.",
    },
    voliaLink: {
      family: "miniplacas",
      hecamCode: "09-0470",
      systemNote: "Volia cuenta con 23 sistemas de miniplacas (1,5 / 2,0 / 2,4 / 2,7 mm) incluyendo placas en T 2,0 mm (HECAM 09-0470).",
    },
  },
  {
    id: "lab-hand-shaft",
    regionId: "hand",
    title: "Fractura diafisaria de metacarpiano con dedo en tijera",
    difficulty: "Intermedio",
    patientBrief: "Paciente de 34 años con traumatismo torsional de mano derecha. Al intentar cerrar el puño, el meñique se superpone sobre el anular y hay 4 mm de acortamiento frente al 4.º metacarpiano.",
    fractureId: "shaft",
    preferredView: "dorsal",
    step1Diagnosis: {
      prompt: "¿Qué patrón AO/OTA describe esta fractura diafisaria del 5.º metacarpiano?",
      options: ["77.5.1A (base)", "77.5.2A (diáfisis)", "77.5.3A (cuello)"],
      answer: 1,
      feedback: "Correcto: 77.5.2A afecta la diáfisis del 5.º metacarpiano y suele generar malrotación en tijera.",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Alineación rotacional (paralelo al 4.º MC)",
      targetText: "Deshaga la rotación y el acortamiento frente al 4.º metacarpiano (≥ 90 %) hasta alinear la falange.",
      displacedReadout: "5.º dedo cruzado sobre el 4.º rayo por malrotación y acortamiento.",
      reducedReadout: "Alineación paralela al 4.º metacarpiano con rotación corregida.",
    },
    step3ImplantChoice: {
      prompt: "¿Qué implante fija la diáfisis con perfil bajo respetando el aparato extensor?",
      correctImplantId: "miniplate-straight",
      options: [
        { implantId: "miniplate-straight", label: "Miniplaca recta de bajo perfil (1,5 / 2,0 mm)", rationale: "Proporciona fijación bicortical estable contra la rotación manteniendo perfil bajo dorsal." },
        { implantId: "miniplate-t", label: "Miniplaca en T en cuello distal", rationale: "Está pensada para trazos metafisarios/cuello, no centrada en diáfisis media." },
        { implantId: "kwires", label: "Agujas K simples sin control rotacional", rationale: "En trazos diafisarios con malrotación severa ofrecen menor control rotacional que una miniplaca." },
      ],
    },
    step4SafetyCheck: {
      prompt: "¿Qué precaución de instrumental es crítica en Volia al preparar miniplacas de mano?",
      options: [
        "No mezclar cajas de 1,5 mm (09-0469), 2,0 mm (09-0470) y 2,7 mm (09-0471): cada una usa su broca y tornillo específico",
        "Usar broca de 3,5 mm para tornillos de 1,5 mm",
        "Colocar tornillos de fémur en la falange",
      ],
      answer: 0,
      feedback: "Correcto: mantener separadas las cajas e instrumentales de cada diámetro evita fallos en quirófano.",
    },
    voliaLink: {
      family: "miniplacas",
      hecamCode: "09-0469",
      systemNote: "Confirmar si el caso requiere módulo de 1,5 mm (falanges/hueso fino) o 2,0 mm (metacarpianos).",
    },
  },
  {
    id: "lab-hip-b2",
    regionId: "hip",
    title: "Fractura intracapsular de cuello femoral (Garden IV) en adulto mayor",
    difficulty: "Inicial",
    patientBrief: "Mujer de 82 años con caída domiciliaria, miembro inferior derecho acortado y en rotación externa. Acetábulo sano sin artrosis; fractura transcervical completamente desplazada.",
    fractureId: "b2",
    preferredView: "anterior",
    step1Diagnosis: {
      prompt: "¿Qué patrón y riesgo principal caracterizan a esta fractura intracapsular desplazada (Garden IV)?",
      options: [
        "31B2 transcervical desplazada con alto riesgo de necrosis avascular de la cabeza femoral",
        "31A1 pertrocantérica estable fuera de la cápsula",
        "44B2 bimaleolar de tobillo",
      ],
      answer: 0,
      feedback: "Correcto: en fracturas intracapsulares desplazadas (31B2) se interrumpen los vasos retinaculares y la sustitución protésica evita necrosis y reintervenciones.",
    },
    step2ReductionTarget: {
      minPct: 85,
      metricName: "Longitud del miembro y altura del trocánter mayor",
      targetText: "Restaure la altura femoral y corrija la rotación externa (≥ 85 %) antes de evaluar los componentes.",
      displacedReadout: "Cabeza desconectada en el acetábulo; fémur acortado y rotado hacia externo.",
      reducedReadout: "Eje y altura trocantérica alineados para implantar la prótesis.",
    },
    step3ImplantChoice: {
      prompt: "Con acetábulo sano y paciente de 82 años, ¿qué componente de las fichas Osteotech/Volia resuelve la fractura?",
      correctImplantId: "bipolar",
      options: [
        { implantId: "bipolar", label: "Hemiartroplastia bipolar (cabeza bipolar + vástago cementado)", rationale: "Sustituye cabeza y cuello respetando el acetábulo nativo, con estabilidad inmediata en hueso osteoporótico." },
        { implantId: "tha-uncemented", label: "Prótesis total no cementada con tornillos", rationale: "Suele reservarse para pacientes más activos o con daño acetabular previo." },
      ],
    },
    step4SafetyCheck: {
      prompt: "Según las fichas técnicas base de Volia, ¿qué medidas debe tener listas la caja de Cabeza Bipolar?",
      options: [
        "Diámetros externos de 38 a 54 mm, internos de 22 o 28 mm y cuellos modulares S, M, L y XL",
        "Placas en S de 3,5 mm derechas e izquierdas",
        "Tornillos transsindesmales de 4,5 mm",
      ],
      answer: 0,
      feedback: "Correcto: medir la cabeza nativa extraída (38–54 mm) y probar longitudes de cuello (S–XL) evita luxaciones y dismetrías.",
    },
    voliaLink: {
      family: "protesis",
      hecamCode: "09-0370",
      systemNote: "HECAM 09-0370 (prótesis bipolar con vástago largo cementado) + fichas Volia Cabeza Bipolar y Vástago con collar.",
    },
  },
  {
    id: "lab-hip-oa",
    regionId: "hip",
    title: "Coxartrosis severa en paciente activo (artroplastia total)",
    difficulty: "Intermedio",
    patientBrief: "Varón de 62 años con dolor inguinal crónico, rigidez severa y pinzamiento articular completo en cadera derecha. Buena calidad ósea femoral y acetabular.",
    fractureId: "oa",
    preferredView: "acetabulo",
    step1Diagnosis: {
      prompt: "Cuando tanto la cabeza femoral como el cartílago del acetábulo están desgastados por artrosis, ¿qué reemplazo se indica?",
      options: [
        "Prótesis parcial bipolar conservando el acetábulo desgastado",
        "Prótesis total de cadera (reemplazo femoral y acetabular)",
        "Agujas de Kirschner percutáneas",
      ],
      answer: 1,
      feedback: "Correcto: la artrosis afecta ambas superficies, por lo que requiere copa acetabular e inserto además del vástago femoral.",
    },
    step2ReductionTarget: {
      minPct: 90,
      metricName: "Centro de rotación articular y espacio protésico",
      targetText: "Recupere el centro de rotación acetabular normal (≥ 90 %) restableciendo el espacio articular perdido.",
      displacedReadout: "Pinzamiento articular superior por desgaste completo del cartílago.",
      reducedReadout: "Centro de rotación normalizado para asentar la copa acetabular.",
    },
    step3ImplantChoice: {
      prompt: "En paciente de 62 años con hueso cortical sano, ¿qué configuración del modelo 3D se implanta?",
      correctImplantId: "tha-uncemented",
      options: [
        { implantId: "tha-uncemented", label: "Prótesis total no cementada (copa porosa + tornillos 6,5 mm + vástago)", rationale: "Logra fijación por press-fit y osteointegración biológica duradera sin cemento." },
        { implantId: "bipolar", label: "Cabeza bipolar sola", rationale: "Dejaría el cartílago acetabular artrósico sin tratar, causando dolor persistente." },
      ],
    },
    step4SafetyCheck: {
      prompt: "¿Qué orientación acetabular y qué cuadrante seguro de tornillos 6,5 mm protege al paciente?",
      options: [
        "Copa a ~40° de inclinación / ~15° de anteversión y tornillos exclusivamente en el cuadrante posterosuperior",
        "Copa vertical a 75° y tornillos en el cuadrante anterosuperior",
        "No orientar la copa ni revisar los cuadrantes",
      ],
      answer: 0,
      feedback: "Correcto: respetar Lewinnek (40°/15°) y el cuadrante posterosuperior previene luxaciones y lesiones de vasos ilíacos.",
    },
    voliaLink: {
      family: "protesis",
      hecamCode: "09-0756",
      systemNote: "En HECAM existen versiones no cementadas cerámica/polietileno (09-0756) y cerámica/cerámica (09-0757).",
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
