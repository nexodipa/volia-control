// Contenido de la región «Mano y miniplacas (5.º metacarpiano)» de Volia Labs: fracturas de cuello (boxeador),
// diáfisis y base, control rotacional y portafolio de miniplacas 1,5 / 2,0 / 2,4 / 2,7 mm de Volia.
import type { RegionContent } from "./osteo-region.ts";

export const HAND_REGION: RegionContent = {
  id: "hand",
  label: "Mano / Miniplacas",
  sceneId: "hand",
  intro: "Mano derecha (5.º metacarpiano con referencia del 4.º MC): toque una zona o miniplaca para estudiar malrotación, límites angulares y sistemas 1,5–2,7 mm.",
  modelLabel: "Modelo 3D del quinto metacarpiano y miniplacas",
  views: [
    { id: "dorsal", label: "Dorsal" },
    { id: "palmar", label: "Palmar" },
    { id: "lateral", label: "Lateral" },
    { id: "oblicua", label: "Oblicua" },
  ],
  firstView: "dorsal",
  partButtons: [
    "mc-head",
    "mc-neck",
    "mc-shaft",
    "mc-base",
    "phalanx-prox",
    "mc-adjacent",
  ],
  zoneView: {
    "mc-head": "dorsal",
    "mc-neck": "lateral",
    "mc-shaft": "dorsal",
    "mc-base": "dorsal",
    "phalanx-prox": "dorsal",
    "mc-adjacent": "dorsal",
    "miniplate-t": "dorsal",
    "miniplate-straight": "dorsal",
    kwire: "oblicua",
  },
  zones: {
    "mc-head": {
      id: "mc-head",
      name: "Cabeza del 5.º metacarpiano",
      summary: "Superficie articular convexa metacarpofalángica; forma el nudillo del meñique.",
      points: [
        "En fracturas del cuello, la cabeza bascula hacia palmar; en el 5.º dedo se tolera cierta angulación (hasta ~30°–40°) si no hay rotación.",
        "La porción distal de la miniplaca en T (2,0 mm) se asienta justo proximal al cartílago articular sin invadir la cápsula MCF.",
      ],
      watch: "Colocar tornillos demasiado largos o la placa sobre la articulación causa rigidez metacarpofalángica.",
      implant: "miniplate-t",
    },
    "mc-neck": {
      id: "mc-neck",
      name: "Cuello metacarpiano (fractura del boxeador)",
      summary: "Zona metafisaria distal justo bajo la cabeza; asiento clásico de la fractura por impacto de puño cerrado.",
      points: [
        "Los músculos interóseos tiran de la cabeza hacia palmar generando deformidad con vértice dorsal.",
        "Requiere reducción y fijación cuando existe malrotación, angulación excesiva (> 40°–45° en el 5.º dedo) o pseudogarra.",
      ],
      watch: "Cualquier grado de rotación (al cerrar el puño el meñique cruza sobre el anular) es indicación quirúrgica absoluta.",
      implant: "miniplate-t",
    },
    "mc-shaft": {
      id: "mc-shaft",
      name: "Diáfisis del 5.º metacarpiano",
      summary: "Hueso tubular corto recubierto dorsalmente por los tendones extensores.",
      points: [
        "Las fracturas diafisarias se fijan con miniplacas rectas de bajo perfil (1,5 o 2,0 mm) o tornillos interfragmentarios en trazos espiroideos largos.",
        "En Volia existen 23 sistemas de miniplacas entre 1,5 mm, 2,0 mm, 2,4 mm y 2,7 mm para adaptar el perfil exacto a cada hueso de mano y pie.",
      ],
      watch: "Por encima de la diáfisis corren los tendones extensores: perfil bajo y sutura cuidadosa del periostio evitan adherencias.",
      implant: "miniplate-straight",
    },
    "mc-base": {
      id: "mc-base",
      name: "Base metacarpiana (articulación carpometacarpiana)",
      summary: "Extremo proximal donde se inserta el extensor cubital del carpo (ECU).",
      points: [
        "Las fracturas de la base del 5.º MC tienden a subluxarse hacia dorsal y proximal por tracción del ECU (lesión tipo «Bennett invertido»).",
      ],
      watch: "Vigilar subluxación CMC en proyección oblicua de 30°.",
      implant: "miniplate-straight",
    },
    "phalanx-prox": {
      id: "phalanx-prox",
      name: "Falange proximal del 5.º dedo",
      summary: "Marca la alineación digital: al flexionar las articulaciones, todos los dedos deben apuntar hacia el tubérculo del escafoides.",
      points: [
        "Una rotación de apenas 5° en el metacarpiano se traduce en ~1,5 cm de superposición («dedo en tijera») en la punta del dedo al cerrar la mano.",
      ],
      watch: "Comprobar siempre la cascada digital en flexión completa tras reducir y antes de cerrar.",
    },
    "mc-adjacent": {
      id: "mc-adjacent",
      name: "4.º metacarpiano (referencia anatómica)",
      summary: "Referencia paralela para evaluar acortamiento (< 2–3 mm) y convergencia digital.",
      points: [
        "Permite detectar en el modelo 3D cómo la malrotación del 5.º MC cruza su dedo hacia el 4.º rayo.",
      ],
      watch: "Un acortamiento > 3–5 mm debilita la extensión y altera la arcada metacarpiana.",
    },
    "miniplate-t": {
      id: "miniplate-t",
      name: "Miniplaca bloqueada en T (2,0 mm)",
      summary: "Miniplaca dorsal de bajo perfil con rama transversal distal para captar el cuello o cabeza metacarpiana.",
      points: [
        "Incluye orificios bloqueados de ángulo variable y convencionales (HECAM 09-0470).",
      ],
      watch: "Respetar la cápsula metacarpofalángica para evitar pérdida de flexión del nudillo.",
      implant: "miniplate-t",
    },
    "miniplate-straight": {
      id: "miniplate-straight",
      name: "Miniplaca recta de adaptación (1,5 / 2,0 mm)",
      summary: "Placa estrecha de bajo perfil para diáfisis y base de metacarpianos o falanges.",
      points: [
        "En falanges suele usarse diámetro 1,5 mm (HECAM 09-0469); en metacarpianos 2,0 mm (09-0470) y en pie/calcáneo 2,4–2,7 mm (09-0471).",
      ],
      watch: "Medir la longitud exacta del tornillo (habitualmente 8–14 mm) para no irritar los tendones flexores por palmar.",
      implant: "miniplate-straight",
    },
    kwire: {
      id: "kwire",
      name: "Agujas de Kirschner (enclavado intramedular / cruzado)",
      summary: "Fijación percutánea mínima (técnica de bouquet o retrógrada) con agujas de 1,0 a 1,4 mm.",
      points: [
        "Menor cicatriz y menos adherencias extensoras en fracturas de cuello del 5.º MC.",
      ],
      watch: "No da rigidez suficiente para movilización inmediata agresiva; requiere protección temporal y retiro de agujas.",
      implant: "kwires",
    },
  },
  implants: {
    "miniplate-t": {
      id: "miniplate-t",
      name: "Miniplaca bloqueada en T 2,0 mm",
      tagline: "Estabilidad angular de bajo perfil para cuello y metáfisis de metacarpianos.",
      indications: [
        "Fractura del cuello del 5.º metacarpiano con malrotación o angulación severa (> 40°–45°).",
        "Fracturas metafisarias proximales o distales que permiten movilización temprana.",
      ],
      technique: [
        "Incisión dorsal curvilínea cuidando ramas sensitivas dorsales del nervio cubital.",
        "Retraer el aparato extensor y reducir la angulación dorsal y la rotación digital.",
        "Asentar la miniplaca en T 2,0 mm proximal a la cápsula articular y fijar primero la rama distal.",
        "Comprobar flexo-extensión pasiva completa antes de cerrar.",
      ],
      complications: [
        "Rigidez de la articulación metacarpofalángica por adherencia extensora.",
        "Protusión palmar de tornillos sobre el túnel flexor.",
      ],
      hecam: [
        { code: "09-0470", role: "Sistema de miniplacas bloqueadas 2,0 mm ángulo variable y convencional" },
        { code: "09-0471", role: "Sistema de miniplacas 2,7 mm ángulo variable (hueso mediano / pie)" },
      ],
    },
    "miniplate-straight": {
      id: "miniplate-straight",
      name: "Miniplaca recta 1,5 / 2,0 mm",
      tagline: "Fijación anatómica de perfil bajo para diáfisis y base metacarpiana o falángica.",
      indications: [
        "Fracturas diafisarias inestables, múltiples o con malrotación (77.5.2A).",
        "Fracturas de base metacarpiana o falanges (usando módulo 1,5 mm).",
      ],
      technique: [
        "Abordaje dorsal longitudinal entre los tendones extensores.",
        "Corregir la rotación comprobando que el dedo apunte al escafoides al flexionarlo.",
        "Colocar al menos 2 tornillos bicorticales (4 corticales) a cada lado del trazo.",
      ],
      complications: [
        "Adherencia tendinosa extensora o prominencia bajo la piel fina del dorso.",
        "Mezclar instrumental de 1,5 mm con 2,0 mm si no se prepara la caja correcta.",
      ],
      hecam: [
        { code: "09-0469", role: "Sistema de miniplacas bloqueadas 1,5 mm ángulo variable y convencional" },
        { code: "09-0470", role: "Sistema de miniplacas bloqueadas 2,0 mm ángulo variable y convencional" },
      ],
    },
    kwires: {
      id: "kwires",
      name: "Agujas de Kirschner (enclavado percutáneo)",
      tagline: "Alternativa mínimamente invasiva (bouquet intramedular o fijación cruzada).",
      indications: [
        "Fracturas cerradas del cuello del 5.º metacarpiano sin conminución severa.",
        "Pacientes con partes blandas comprometidas o donde se evita incisión dorsal.",
      ],
      technique: [
        "Maniobra de Jahss (flexión 90° de MCF e interfalángica proximal empujando hacia dorsal).",
        "Introducir 2 agujas de K finas precurvadas por vía proximal dorsal hacia la cabeza (técnica bouquet).",
      ],
      complications: [
        "Migración o infección superficial del trayecto de la aguja.",
        "Pérdida secundaria de reducción rotacional si no se inmoviliza adecuadamente.",
      ],
      hecam: [
        { code: "09-0211", role: "Clavos / agujas de Kirschner de acero quirúrgico" },
      ],
    },
  },
  patterns: {
    none: {
      id: "none",
      ao: "Sin fractura",
      name: "Metacarpiano normal",
      summary: "Alineación paralela al 4.º metacarpiano sin rotación ni angulación del cuello.",
      lookFor: ["Arcada metacarpiana conservada.", "Cascada digital normal en flexión."],
      stability: "Anatomía íntegra.",
      usual: [],
      why: "Referencia normal para comparar angulación y rotación.",
    },
    neck: {
      id: "neck",
      ao: "77.5.3A",
      name: "Cuello del 5.º MC (del boxeador)",
      classic: "Angulación volar de la cabeza metacarpiana",
      summary: "Fractura distal metafisaria con caída palmar de la cabeza y prominencia dorsal del foco.",
      lookFor: ["Ángulo en proyección lateral u oblicua (> 40° sugiere cirugía).", "Rotación clínica del meñique al cerrar el puño."],
      stability: "Inestable si hay conminución palmar o angulación severa.",
      usual: ["miniplate-t", "kwires"],
      why: "Las agujas en bouquet evitan incisión; la miniplaca en T 2,0 mm permite movilización temprana sin férula prolongada.",
    },
    shaft: {
      id: "shaft",
      ao: "77.5.2A",
      name: "Diafisaria con malrotación",
      classic: "Acortamiento y superposición digital (tijera)",
      summary: "Fractura del cuerpo metacarpiano donde la rotación desplaza el meñique hacia el 4.º dedo.",
      lookFor: ["Acortamiento respecto al 4.º MC.", "Cruce del eje digital al flexionar."],
      stability: "Inestable rotacionalmente.",
      usual: ["miniplate-straight", "miniplate-t"],
      why: "La miniplaca dorsal de 2,0 mm controla la rotación de forma inmediata y permite rehabilitación precoz.",
    },
    base: {
      id: "base",
      ao: "77.5.1A",
      name: "Base del 5.º metacarpiano",
      classic: "Tracción proximal del extensor cubital del carpo",
      summary: "Fractura proximal cercana a la articulación carpometacarpiana.",
      lookFor: ["Escalón o subluxación en la base del 5.º MC.", "Desplazamiento dorsal/proximal."],
      stability: "Inestable por tracción tendinosa del ECU.",
      usual: ["miniplate-straight", "kwires"],
      why: "Miniplaca en L/T/recta 2,0 mm o agujas K hacia el 4.º MC y ganchoso.",
    },
  },
  patternOrder: ["none", "neck", "shaft", "base"],
  measuresCaption: "Cinco criterios en fracturas de mano y miniplacas",
  measures: [
    { name: "Malrotación clínica", normal: "0° (cero tijera)", note: "Cualquier malrotación al flexionar obliga a corregir quirúrgicamente." },
    { name: "Angulación cuello 5.º MC", normal: "< 30°–40° (en 2.º–3.º MC < 10°–15°)", note: "Los dedos cubitales toleran más angulación que los radiales." },
    { name: "Acortamiento metacarpiano", normal: "< 2–3 mm", note: "Acortamiento mayor provoca déficit de extensión («extensor lag»)." },
    { name: "Diámetro en falanges / mano fina", normal: "1,5 mm a 2,0 mm", note: "En pie y articulaciones pequeñas sube a 2,4–2,7 mm." },
    { name: "Longitud de tornillos", normal: "8 a 14 mm habituales", note: "Evitar sobrepasar hacia el túnel flexor palmar." },
  ],
  lessons: [
    {
      id: "m1",
      title: "La regla de oro en la mano: 0° de malrotación",
      summary: "Por qué 5° de giro arruinan el agarre de la mano.",
      body: [
        "En el 5.º metacarpiano el cuerpo tolera cierto acortamiento y hasta 30°–40° de angulación en el cuello, pero no tolera la malrotación.",
        "Una rotación de apenas 5° hace que el meñique cruce sobre el anular al cerrar el puño («dedo en tijera»). Por eso siempre se revisa la cascada de flexión hacia el escafoides antes de bloquear los tornillos.",
      ],
    },
    {
      id: "m2",
      title: "Por qué los dedos radiales toleran menos angulación que los cubitales",
      summary: "Movilidad CMC: 2.º y 3.º rígidos vs 4.º y 5.º móviles.",
      body: [
        "Las bases del 2.º y 3.º metacarpianos son prácticamente rígidas, mientras que las del 4.º y 5.º tienen 15°–30° de movilidad carpometacarpiana para compensar.",
        "Por eso una fractura del cuello del 2.º o 3.º metacarpiano requiere reducción casi anatómica (> 10°–15° ya molesta), mientras que el 5.º («boxeador») acepta más angulación si no hay rotación ni pseudogarra.",
      ],
    },
    {
      id: "m3",
      title: "Cómo elegir entre 1,5 mm, 2,0 mm, 2,4 mm y 2,7 mm en Volia",
      summary: "Guía práctica de los 23 sistemas de miniplacas del catálogo.",
      body: [
        "1,5 mm (HECAM 09-0469): falanges proximales, medias y distales o huesos muy finos. 2,0 mm (HECAM 09-0470): metacarpianos y antepié.",
        "2,4 mm y 2,7 mm (HECAM 09-0471): base de metacarpianos grandes, carpo/tarso, cabeza radial, peroné o fragmentos articulares pequeños.",
      ],
    },
    {
      id: "m4",
      title: "Formas de miniplaca: recta, en T, en Y, en H y condilar",
      summary: "Para qué sirve cada geometría del portafolio Volia.",
      body: [
        "La placa recta o de adaptación cubre diáfisis; la placa en T o en L abraza la metáfisis justo bajo el cartílago sin invadir la articulación.",
        "Las placas en Y o condilares captan trazos en T/Y articulares de la cabeza metacarpiana o falángica, y la placa en H fija osteotomías o artrodesis cortas.",
      ],
    },
    {
      id: "m5",
      title: "Cuidado de partes blandas y compatibilidad de cajas",
      summary: "Detalles clave para conversación con el especialista y logística.",
      body: [
        "Los tendones extensores corren pegados al dorso del hueso: utilizar perfil bajo y sutura del periostio sobre la placa reduce la rigidez postoperatoria.",
        "En Volia nunca se deben mezclar tornillos ni destornilladores entre diámetros (1,5 vs 2,0 vs 2,4 vs 2,7 mm): cada módulo trae su propia broca y guía bloqueada.",
      ],
    },
  ],
  quiz: [
    { q: "¿Cuál es la deformidad menos tolerable en una fractura de metacarpiano?", options: ["Malrotación (dedo en tijera al cerrar el puño)", "Angulación de 15° en el 5.º MC", "Acortamiento de 1 mm", "Edema dorsal leve"], answer: 0, why: "Incluso 5° de rotación provocan superposición de los dedos al flexionar y requieren cirugía." },
    { q: "Al flexionar todos los dedos normalmente, hacia qué hueso apuntan sus puntas?", options: ["Hacia el tubérculo del escafoides", "Hacia la estiloides cubital", "Paralelos sin converger", "Hacia el húmero"], answer: 0, why: "Todos los dedos convergen de forma natural hacia el polo proximal/tubérculo del escafoides." },
    { q: "¿Qué diámetro de miniplacas es el estándar para falanges finas de la mano?", options: ["1,5 mm", "3,5 mm", "4,5 mm", "6,5 mm"], answer: 0, why: "Las falanges emplean típicamente sistemas de 1,5 mm (HECAM 09-0469) y los metacarpianos 2,0 mm." },
    { q: "¿Cómo se conoce clásicamente la fractura del cuello del 5.º metacarpiano?", options: ["Fractura del boxeador", "Fractura de Barton", "Fractura de Monteggia", "Fractura de Pouteau-Colles"], answer: 0, why: "Ocurre típicamente al golpear con el puño cerrado sobre el 5.º nudillo." },
    { q: "¿Hacia dónde se angula normalmente la cabeza en la fractura del cuello del 5.º MC?", options: ["Hacia palmar (vértice dorsal)", "Hacia dorsal", "Hacia radial siempre", "Hacia proximal sin inclinación"], answer: 0, why: "Los músculos interóseos flexionan la cabeza hacia palmar dejando un vértice dorsal prominente." },
    { q: "¿Qué geometría de miniplaca está pensada para captar un fragmento corto justo bajo la articulación MCF?", options: ["Miniplaca en T (o en L)", "Placa tercio de caña 3,5 mm", "Clavo cefalomedular", "Placa de reconstrucción pélvica"], answer: 0, why: "La barra transversal de la miniplaca en T permite colocar dos tornillos paralelos en el segmento corto." },
    { q: "¿Por qué el 5.º MC tolera más angulación que el 2.º MC?", options: ["Porque la articulación CMC del 5.º dedo tiene ~15°–30° de movilidad compensadora", "Porque el 5.º dedo no tiene tendones extensores", "Porque es más grueso que el fémur", "Porque no se usa al agarrar"], answer: 0, why: "Las bases de los metacarpianos 4.º y 5.º son móviles, mientras 2.º y 3.º son rígidos." },
    { q: "¿Qué técnica percutánea usa dos agujas finas intramedulares en la fractura del boxeador?", options: ["Enclavado en bouquet con agujas de Kirschner", "Fijación con placa PHILOS", "Artroplastia bipolar", "Fijador de Ilizarov"], answer: 0, why: "El enclavado intramedular en ramillete (bouquet) estabiliza el cuello sin incisión abierta." },
    { q: "¿Qué código HECAM corresponde a miniplacas bloqueadas de 2,0 mm?", options: ["09-0470", "09-0358", "09-0704", "09-0499"], answer: 0, why: "09-0469 es 1,5 mm, 09-0470 es 2,0 mm y 09-0471 es 2,7 mm en la programación HECAM." },
    { q: "¿Qué estructura corre inmediatamente sobre el dorso del metacarpiano y puede adherirse a la placa?", options: ["Los tendones extensores", "La arteria cubital en el canal de Guyon", "El nervio mediano", "El pronador cuadrado"], answer: 0, why: "El aparato extensor corre directamente sobre el dorso metacarpiano, por eso las miniplacas son de perfil bajo." },
  ],
  quizPraise: "Excelente dominio de mano y miniplacas. Ya manejas el control rotacional y los sistemas 1,5 a 2,7 mm de Volia.",
  sources: [
    { title: "AO Surgery Reference: Metacarpal fractures (hand)", url: "https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/hand-metacarpals" },
    { title: "Management of fifth metacarpal neck fractures (PMC6484969)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6484969/" },
  ],
  catalogModel: {
    miniplacas: "miniplate-t",
    "agujas-cables": "kwires",
  },
};
