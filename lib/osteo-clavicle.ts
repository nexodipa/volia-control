// Contenido de la región «Clavícula» del Atlas de osteosíntesis: fracturas de diáfisis (AO/OTA 15.2) y
// tercio lateral (15.3) y su fijación con placas anatómicas precontorneadas en S y placas laterales.
// Material de formación comercial interno; pendiente de revisión por un traumatólogo. No lleva datos de pacientes.
import type { RegionContent } from "./osteo-region.ts";

export const CLAVICLE_REGION: RegionContent = {
  id: "clavicle",
  label: "Clavícula",
  sceneId: "clavicle",
  intro: "Clavícula derecha (curva en S): toque un segmento o implante para revisar criterios quirúrgicos, riesgo subclavio y sistemas Volia.",
  modelLabel: "Modelo 3D de la clavícula derecha",
  views: [
    { id: "anterior", label: "Anterior" },
    { id: "superior", label: "Superior" },
    { id: "posterior", label: "Posterior" },
    { id: "lateral", label: "Lateral" },
  ],
  firstView: "anterior",
  partButtons: [
    "clavicle-medial", "clavicle-midshaft", "clavicle-subclavian", "clavicle-lateral", "clavicle-ac",
  ],
  zoneView: {
    "clavicle-medial": "anterior",
    "clavicle-midshaft": "superior",
    "clavicle-subclavian": "anterior",
    "clavicle-lateral": "superior",
    "clavicle-ac": "lateral",
    "plate-shaft": "superior",
    "plate-lateral": "superior",
    "screw-shaft": "anterior",
    "screw-lat": "anterior",
  },
  zones: {
    "clavicle-medial": {
      id: "clavicle-medial",
      name: "Tercio medial (esternal)",
      summary: "Segmento grueso de concavidad posterior y convexidad anterior, donde se inserta el esternocleidomastoideo.",
      points: [
        "En las fracturas diafisarias, el esternocleidomastoideo tira del fragmento medial hacia arriba y atrás.",
        "Su cortical gruesa aloja los 3 tornillos mediales de la placa en S.",
      ],
      watch: "Detrás de la articulación esternoclavicular pasan los grandes vasos del mediastino superior; las fracturas mediales son poco frecuentes pero requieren evaluación cuidadosa.",
    },
    "clavicle-midshaft": {
      id: "clavicle-midshaft",
      name: "Tercio medio (diáfisis)",
      summary: "Zona de transición de sección tubular a plana; concentra cerca del 80 % de todas las fracturas de clavícula.",
      points: [
        "Carece de inserciones musculares protectoras directas y absorbe fuerzas axiales en caídas sobre el hombro.",
        "Acortamientos > 2 cm o desplazamiento completo (> 100 %) suelen beneficiarse de fijación con placa anatómica en S (HECAM 09-0499).",
      ],
      watch: "Por su posición subcutánea, las placas superiores mal perfiladas pueden generar molestia bajo la piel o la correa del bolso.",
      implant: "plate-shaft",
    },
    "clavicle-subclavian": {
      id: "clavicle-subclavian",
      name: "Cara inferior y espacio subclavio",
      summary: "Zona de peligro vascular y nervioso inmediatamente bajo el tercio medio clavicular.",
      points: [
        "La vena subclavia, la arteria subclavia y los troncos del plexo braquial pasan justo debajo de la cortical inferior.",
        "Al perforar de superior a inferior para placa superior, se controla la salida de la broca con tope o separador romo inferior.",
      ],
      watch: "Un tornillo demasiado largo hacia abajo amenaza la vena/arteria subclavia o el ápex pleural.",
    },
    "clavicle-lateral": {
      id: "clavicle-lateral",
      name: "Tercio lateral (externo)",
      summary: "Segmento ancho y aplanado donde se insertan los ligamentos coracoclaviculares (conoide y trapezoide).",
      points: [
        "Cuando el trazo ocurre medial a los ligamentos coracoclaviculares (Neer II), el fragmento medial asciende de forma marcada y tiende a la pseudoartrosis si no se opera.",
        "Las placas anatómicas de tercio externo (HECAM 09-0497) se ensanchan en el extremo lateral para colocar múltiples tornillos de 2,7 mm en un fragmento corto.",
      ],
      watch: "Un fragmento distal muy corto (< 1,5 cm) no permite tornillos de 3,5 mm convencionales: requiere placa con clúster lateral de 2,7 mm o botón coracoclavicular.",
      implant: "plate-lateral",
    },
    "clavicle-ac": {
      id: "clavicle-ac",
      name: "Articulación acromioclavicular (AC)",
      summary: "Articulación plana entre el extremo distal de la clavícula y el acromion.",
      points: [
        "Los tornillos de la placa lateral deben quedar estrictamente dentro de la clavícula sin invadir el espacio articular AC.",
        "Para luxaciones acromioclaviculares agudas o crónicas Volia/HECAM contempla kits de reparación AC (09-0488 y 09-0272).",
      ],
      watch: "Invadir la articulación AC con un tornillo produce dolor crónico al elevar el brazo.",
    },
    "plate-shaft": {
      id: "plate-shaft",
      name: "Placa anatómica en S para diáfisis (3,5 mm)",
      summary: "Placa precontorneada en S que sigue la doble curvatura de la clavícula derecha o izquierda.",
      points: [
        "La anatomía en S reduce la necesidad de doblar la placa manualmente durante la cirugía y acorta el tiempo quirúrgico.",
        "Se buscan al menos 3 tornillos bicorticales (6 corticales) a cada lado del trazo.",
      ],
      watch: "Siempre confirmar lateralidad (derecha o izquierda) en la caja antes de abrir el empaque estéril.",
      implant: "plate-shaft",
    },
    "plate-lateral": {
      id: "plate-lateral",
      name: "Placa anatómica de tercio externo (2,7 / 3,5 mm)",
      summary: "Placa ensanchada lateralmente con clúster de orificios de 2,7 mm para el extremo distal y 3,5 mm en diáfisis.",
      points: [
        "Permite captar fragmentos distales pequeños sin necesidad de cruzar el espacio subacromial con una placa gancho.",
      ],
      watch: "Comprobar en la proyección cefálica/caudal que los tornillos laterales no penetren la articulación AC.",
      implant: "plate-lateral",
    },
    "screw-shaft": {
      id: "screw-shaft",
      name: "Tornillos diafisarios 3,5 mm",
      summary: "Tornillos corticales o bloqueados que atraviesan ambas corticales respetando el espacio subclavio.",
      points: [
        "Las longitudes típicas en clavícula media van de 14 a 20 mm según el espesor anatómico.",
      ],
      watch: "Medir con exactitud para evitar sobrepasar más de 1–2 mm por la cortical inferior.",
      implant: "plate-shaft",
    },
    "screw-lat": {
      id: "screw-lat",
      name: "Clúster de tornillos laterales 2,7 mm",
      summary: "Múltiples tornillos bloqueados finos en el fragmento distal aplanado.",
      points: [
        "Su menor diámetro (2,7 mm) permite colocar 4 o más tornillos sin estallar el hueso distal fino.",
      ],
      watch: "Confirmar que la caja incluya brocas y destornilladores compatibles con 2,7 y 3,5 mm.",
      implant: "plate-lateral",
    },
  },
  implants: {
    "plate-shaft": {
      id: "plate-shaft",
      name: "Placa anatómica en S de clavícula (3,5 mm)",
      tagline: "Fijación anatómica superior para fracturas de tercio medio con acortamiento o conminución.",
      indications: [
        "Fracturas de diáfisis clavicular (15.2A / 15.2B) con acortamiento > 2 cm o desplazamiento completo (> 100 %).",
        "Fracturas con tercer fragmento verticalizado que amenaza la piel.",
        "Hombro flotante (fractura simultánea de clavícula y cuello escapular) o pseudoartrosis.",
      ],
      technique: [
        "Posición en silla de playa; abordaje horizontal siguiendo las líneas cutáneas sobre la clavícula.",
        "Proteger las ramas del nervio supraclavicular en el tejido subcutáneo.",
        "Reducir el fragmento en cuña o el cabalgamiento restaurando la longitud y la curva en S.",
        "Fijar la placa superior precontorneada con 3 tornillos a cada lado controlando la profundidad inferior.",
      ],
      complications: [
        "Molestia subcutánea o prominencia del implante que lleva a retiro tras consolidación.",
        "Parestesia o entumecimiento bajo la cicatriz por lesión de nervios supraclaviculares.",
        "Lesión vascular subclavia (rara pero grave) al brocar demasiado profundo.",
      ],
      hecam: [
        { code: "09-0499", role: "Sistemas de placas anatómicas 3,5 mm para diáfisis de clavícula (acero quirúrgico)" },
      ],
    },
    "plate-lateral": {
      id: "plate-lateral",
      name: "Placa anatómica de tercio externo (2,7 / 3,5 mm)",
      tagline: "Placa con cabeza distal ensanchada para fijar el extremo acromial sin cruzar la articulación.",
      indications: [
        "Fracturas inestables del tercio lateral (15.3A / Neer II) con rotura de ligamentos coracoclaviculares.",
        "Fracturas distales con fragmento lateral pequeño donde una placa recta no logra agarre.",
      ],
      technique: [
        "Abordaje lateral sobre la clavícula distal sin abrir innecesariamente la articulación acromioclavicular.",
        "Reducir el ascenso del fragmento medial hacia el nivel del extremo lateral.",
        "Asentar la placa anatómica lateral (2,7/3,5 mm) y colocar primero los tornillos bloqueados laterales.",
        "Comprobar estabilidad vertical; si persiste inestabilidad coracoclavicular puede asociarse sutura o botón.",
      ],
      complications: [
        "Pérdida de fijación si el fragmento lateral es extremadamente conminuto o pequeño.",
        "Invasión inadvertida de la articulación AC por tornillos demasiado laterales.",
      ],
      hecam: [
        { code: "09-0497", role: "Sistemas de placas anatómicas 2,7/3,5 mm para tercio externo de clavícula" },
        { code: "09-0488", role: "Kit de reparación acromioclavicular" },
        { code: "09-0272", role: "Kits para reparación AC con sistema doble mini placa" },
      ],
    },
  },
  patterns: {
    none: {
      id: "none",
      ao: "Sin fractura",
      name: "Clavícula normal",
      summary: "Curva en S íntegra desde la articulación esternoclavicular hasta el acromion.",
      lookFor: ["Longitud simétrica respecto al lado sano.", "Espacio coracoclavicular conservado (~11–13 mm)."],
      stability: "Anatomía íntegra.",
      usual: [],
      why: "Referencia normal para comparar elevación o acortamiento.",
    },
    m2a: {
      id: "m2a",
      ao: "15.2A",
      name: "Diafisaria simple",
      classic: "Allman grupo I simple",
      summary: "Trazo único en el tercio medio; el fragmento medial asciende por el ECM y el lateral desciende por el peso del brazo.",
      lookFor: ["Pérdida de continuidad cortical en tercio medio.", "Grado de acortamiento axial y desplazamiento vertical."],
      stability: "Inestable cuando supera el 100 % de desplazamiento o 2 cm de acortamiento.",
      usual: ["plate-shaft"],
      why: "Cuando tiene indicación quirúrgica, la placa anatómica en S restaura longitud y rotación de forma predecible.",
    },
    m2b: {
      id: "m2b",
      ao: "15.2B",
      name: "Diafisaria con fragmento en cuña",
      classic: "Tercio medio con tercer fragmento (Allman I)",
      summary: "Fractura multifragmentaria de tercio medio con cuña libre y marcado acortamiento (> 2 cm).",
      lookFor: ["Tercer fragmento rotado (a veces vertical bajo la piel).", "Acortamiento clavicular marcado."],
      stability: "Inestable; mayor tasa de pseudoartrosis sintomática si se trata de forma conservadora.",
      usual: ["plate-shaft"],
      why: "Requiere placa anatómica en S puente o con fijación del fragmento en cuña.",
    },
    lat3a: {
      id: "lat3a",
      ao: "15.3A",
      name: "Tercio lateral extraarticular (Neer II)",
      classic: "Fractura distal inestable",
      summary: "Trazo lateral medial a los ligamentos coracoclaviculares (o con rotura del conoide) con gran elevación del muñón medial.",
      lookFor: ["Ascenso marcado del segmento medial.", "Tamaño disponible del fragmento acromial distal para alojar tornillos."],
      stability: "Muy inestable; alta tasa de pseudoartrosis sin fijación.",
      usual: ["plate-lateral"],
      why: "La placa anatómica de tercio externo (2,7/3,5 mm) coloca varios tornillos finos en el fragmento lateral.",
    },
  },
  patternOrder: ["none", "m2a", "m2b", "lat3a"],
  measuresCaption: "Cinco criterios en radiografía de clavícula",
  measures: [
    { name: "Acortamiento clavicular", normal: "< 1,5–2,0 cm", note: "Acortamientos > 2 cm afectan la biomecánica escapular." },
    { name: "Desplazamiento vertical", normal: "< 100 % del diámetro", note: "Sin contacto cortical aumenta el riesgo de no unión." },
    { name: "Distancia coracoclavicular", normal: "11–13 mm (simétrica)", note: "Su aumento indica lesión de ligamentos CC." },
    { name: "Longitud de tornillos", normal: "Bicortical justa (+1 mm)", note: "Evita lesión de vasos subclavios inferiores." },
    { name: "Espacio articular AC", normal: "2–4 mm libre de implante", note: "Ningún tornillo debe cruzar hacia el acromion." },
  ],
  lessons: [
    {
      id: "c1",
      title: "Por qué la clavícula tiene forma de S y por qué importa en la placa",
      summary: "Anatomía subcutánea y lateralidad obligatoria derecha/izquierda.",
      body: [
        "Vista desde arriba, la clavícula describe una S suave: convexa hacia adelante en su mitad medial (para dejar paso a los vasos subclavios) y cóncava hacia adelante en su mitad lateral.",
        "Por esa doble curva, una placa anatómica derecha NO calza en una clavícula izquierda. En Volia, verificar el lado antes de despachar o abrir el implante es regla básica.",
      ],
    },
    {
      id: "c2",
      title: "Cuándo se opera una fractura de diáfisis de clavícula",
      summary: "Los criterios de acortamiento (> 2 cm), desplazamiento > 100 % y riesgo cutáneo.",
      body: [
        "Muchas fracturas no desplazadas consolidan bien con cabestrillo. La cirugía con placa anatómica se indica principalmente ante desplazamiento completo (> 100 % sin contacto óseo), acortamiento superior a 2 cm, fracturas abiertas, compromiso neurovascular o amenaza de perforación de la piel por un fragmento verticalizado.",
      ],
    },
    {
      id: "c3",
      title: "La zona de peligro subclavia y los nervios supraclaviculares",
      summary: "Dos estructuras anatómicas críticas durante el abordaje y brocado.",
      body: [
        "En superficie, justo bajo la piel, cruzan las ramas sensitivas del nervio supraclavicular: cuidarlas evita zonas adormecidas molestas sobre el pecho.",
        "En profundidad, bajo la cortical inferior del tercio medio, discurren la vena subclavia, la arteria subclavia y el plexo braquial. Medir cada tornillo con precisión es obligatorio.",
      ],
    },
    {
      id: "c4",
      title: "Tercio medio (3,5 mm) vs tercio externo (2,7 / 3,5 mm)",
      summary: "Por qué el tercio lateral necesita un diseño de placa distinto.",
      body: [
        "El tercio lateral de la clavícula es más ancho y plano, y tras una fractura Neer II suele quedar un fragmento distal corto donde no caben tres tornillos de 3,5 mm en línea.",
        "Por eso existen placas anatómicas específicas de tercio externo (HECAM 09-0497) que combinan caña diafisaria de 3,5 mm con un abanico de tornillos bloqueados de 2,7 mm.",
      ],
    },
    {
      id: "c5",
      title: "Portafolio Volia en clavícula y articulación AC",
      summary: "Qué diferencia las placas diafisarias, laterales y los kits acromioclaviculares.",
      body: [
        "En el catálogo Volia / HECAM hay cuatro grupos claros: placas en S de diáfisis 3,5 mm (09-0499), placas de tercio externo 2,7/3,5 mm (09-0497) y sistemas de reparación acromioclavicular (09-0488 y 09-0272).",
        "Al recibir una solicitud hospitalaria conviene preguntar de inmediato si es diáfisis o tercio lateral, el lado (derecho/izquierdo) y la cantidad de orificios.",
      ],
    },
  ],
  quiz: [
    { q: "¿Qué porcentaje aproximado de fracturas de clavícula ocurren en el tercio medio (diáfisis)?", options: ["≈ 15 %", "≈ 40 %", "≈ 80 %", "≈ 99 %"], answer: 2, why: "Cerca del 80 % de las fracturas claviculares afectan el tercio medio." },
    { q: "¿Qué músculo eleva el fragmento medial en una fractura de clavícula?", options: ["Esternocleidomastoideo (ECM)", "Deltoides", "Supraespinoso", "Tríceps"], answer: 0, why: "El ECM se inserta en el tercio medial y tracciona ese fragmento hacia superior y posterior." },
    { q: "¿A partir de qué acortamiento se suele considerar indicación quirúrgica en diáfisis clavicular?", options: ["Mayor a 2 mm", "Mayor a 2 cm (20 mm)", "Mayor a 6 cm", "No se mide el acortamiento"], answer: 1, why: "Un acortamiento > 2 cm (20 mm) o desplazamiento completo suele indicar osteosíntesis." },
    { q: "¿Qué estructuras anatómicas corren peligro si una broca o tornillo sobrepasa la cortical inferior media?", options: ["Tendón de Aquiles", "Vasos subclavios y plexo braquial", "Nervio radial en el codo", "Arteria femoral"], answer: 1, why: "La vena y arteria subclavias y el plexo braquial pasan inmediatamente bajo la clavícula media." },
    { q: "¿Por qué las placas anatómicas en S de clavícula tienen lado derecho e izquierdo?", options: ["Solo por estética", "Por la doble curvatura anatómica en S de la clavícula", "Porque cambian el diámetro del tornillo", "Para diferenciar acero de titanio"], answer: 1, why: "La clavícula es convexa hacia adelante en medial y cóncava hacia adelante en lateral." },
    { q: "¿Qué diámetro de tornillos suele usarse en el clúster distal de la placa de tercio externo?", options: ["1,0 mm", "2,7 mm (combinado con 3,5 mm en diáfisis)", "6,5 mm de esponjosa", "8,0 mm cefálico"], answer: 1, why: "El diseño 2,7/3,5 mm permite colocar varios tornillos finos en el fragmento distal corto." },
    { q: "¿Qué ligamentos estabilizan verticalmente la clavícula distal frente al ascenso en fracturas Neer II?", options: ["Ligamentos cruzados", "Ligamentos coracoclaviculares (conoide y trapezoide)", "Ligamento anular", "Ligamento deltoideo"], answer: 1, why: "Cuando la fractura ocurre medial a los ligamentos coracoclaviculares, el fragmento medial asciende." },
    { q: "¿Cuál es la complicación local más frecuente por el abordaje superficial sobre la clavícula?", options: ["Hipoestesia bajo la cicatriz por ramas del nervio supraclavicular", "Parálisis del pie", "Rigidez de muñeca", "Rotura del bíceps distal"], answer: 0, why: "Las ramas sensitivas supraclaviculares cruzan directamente sobre la clavícula." },
    { q: "¿Qué código HECAM corresponde a placas anatómicas 3,5 mm para diáfisis de clavícula?", options: ["09-0499", "09-0358", "09-0200", "09-0704"], answer: 0, why: "09-0499 es el sistema de placas anatómicas 3,5 mm para diáfisis de clavícula." },
    { q: "Al colocar una placa lateral de clavícula, ¿qué articulación nunca debe ser invadida por los tornillos?", options: ["Articulación acromioclavicular (AC)", "Articulación glenohumeral inferior", "Articulación radiocarpiana", "Articulación tibioastragalina"], answer: 0, why: "Los tornillos laterales deben quedar dentro del extremo acromial de la clavícula sin entrar en la AC." },
  ],
  quizPraise: "Excelente dominio de la clavícula. Ya diferencias diáfisis, tercio externo, riesgo subclavio y sistemas Volia.",
  sources: [
    { title: "AO Surgery Reference: Clavicle shaft and lateral fractures (15.2–15.3)", url: "https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/clavicle" },
    { title: "Operative vs nonoperative treatment of displaced midshaft clavicle fractures (PMC5380054)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5380054/" },
    { title: "Precontoured locking plates for distal clavicle fractures (PMC4181931)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4181931/" },
  ],
  catalogModel: {
    "placas-anatomicas": "plate-shaft",
    "partes-blandas": "plate-lateral",
  },
};
