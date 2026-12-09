"use client";

// Diagramas vectoriales SVG limpios de mediciones radiográficas y zonas de seguridad para cada región del simulador.
export default function OsteoDiagram({ regionId }: { regionId: string }) {
  if (regionId === "radius") {
    return (
      <figure className="atlas-diagram">
        <svg viewBox="0 0 360 155" role="img" aria-label="Esquema radiográfico de inclinación radial (22°), inclinación volar (11°) y línea divisoria del radio distal">
          <rect width="360" height="155" rx="10" fill="#0d171a" />
          {/* AP view */}
          <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Proyección AP · Inclinación radial</text>
          <path d="M55,138 L62,74 C63,60 44,54 42,40 L108,58 C105,72 95,78 93,138 Z" fill="#e9e0cf" fillOpacity="0.88" stroke="#c8beab" strokeWidth="1.2" />
          {/* Axis & radial inclination */}
          <line x1="77" y1="30" x2="77" y2="140" stroke="#53727d" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="34" y1="58" x2="124" y2="58" stroke="#53727d" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="40" y1="38" x2="112" y2="60" stroke="#5ce1e6" strokeWidth="1.8" />
          <path d="M88,58 A22,22 0 0 0 92,48" fill="none" stroke="#5ce1e6" strokeWidth="1.5" />
          <text x="115" y="45" fill="#5ce1e6" fontSize="10" fontWeight="700">≈ 22°</text>
          <text x="20" y="34" fill="#d9dfe2" fontSize="8.5">Estiloides</text>

          {/* Lateral view */}
          <text x="195" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Perfil lateral · Inclinación volar</text>
          <path d="M244,138 L248,74 C248,62 238,56 236,44 L290,56 C284,68 282,76 282,138 Z" fill="#e9e0cf" fillOpacity="0.88" stroke="#c8beab" strokeWidth="1.2" />
          {/* Volar plate position */}
          <path d="M239,55 L245,112" stroke="#f0c46c" strokeWidth="4" strokeLinecap="round" />
          <line x1="224" y1="42" x2="298" y2="59" stroke="#5ce1e6" strokeWidth="1.6" />
          <line x1="224" y1="56" x2="298" y2="56" stroke="#53727d" strokeDasharray="3 3" strokeWidth="1" />
          {/* Watershed line */}
          <line x1="230" y1="53" x2="255" y2="53" stroke="#ff6b7a" strokeWidth="1.6" />
          <text x="301" y="54" fill="#5ce1e6" fontSize="10" fontWeight="700">≈ 11°</text>
          <text x="190" y="72" fill="#f0c46c" fontSize="8.5">Placa volar</text>
          <text x="186" y="49" fill="#ff8f9a" fontSize="8">Línea divisoria</text>
        </svg>
        <figcaption>Referencias clave en muñeca: inclinación radial (~22°), inclinación volar (~11°) y límite distal seguro (línea divisoria) para no rozar el FPL.</figcaption>
      </figure>
    );
  }

  if (regionId === "tibia") {
    return (
      <figure className="atlas-diagram">
        <svg viewBox="0 0 360 155" role="img" aria-label="Esquema radiográfico de eje mecánico tibial y zonas de fijación">
          <rect width="360" height="155" rx="10" fill="#0d171a" />
          <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Eje tibial y tolerancia angular</text>
          {/* Tibia silhouette */}
          <path d="M72,34 L126,34 L116,58 L113,115 L122,136 L78,136 L86,115 L83,58 Z" fill="#e9e0cf" fillOpacity="0.82" stroke="#c8beab" strokeWidth="1.2" />
          {/* IM nail */}
          <line x1="99" y1="36" x2="99" y2="128" stroke="#7ec8f2" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="83" y1="48" x2="115" y2="48" stroke="#f0c46c" strokeWidth="2.2" />
          <line x1="85" y1="122" x2="113" y2="122" stroke="#f0c46c" strokeWidth="2.2" />
          <text x="136" y="46" fill="#7ec8f2" fontSize="9">Punto de entrada proximal</text>
          <text x="136" y="64" fill="#d9dfe2" fontSize="8.5">Varo / valgo aceptado: &lt; 5°</text>
          <text x="136" y="80" fill="#d9dfe2" fontSize="8.5">Antecurvatum / recurvatum: &lt; 10°</text>
          <text x="136" y="96" fill="#d9dfe2" fontSize="8.5">Acortamiento tolerado: &lt; 1 cm</text>
          <text x="136" y="114" fill="#f0c46c" fontSize="8.5">Bloqueos estáticos / dinámicos</text>
          <text x="136" y="130" fill="#ff8f9a" fontSize="8.5">Pines exfix: cara anteromedial</text>
        </svg>
        <figcaption>En diáfisis tibial manda el eje mecánico (rodilla-tobillo alineados), el control rotacional y la cobertura cutánea anteromedial.</figcaption>
      </figure>
    );
  }

  if (regionId === "femur") {
    return (
      <figure className="atlas-diagram">
        <svg viewBox="0 0 360 155" role="img" aria-label="Esquema radiográfico de cadera: ángulo 130° y Tip-Apex Distance menor a 25 mm">
          <rect width="360" height="155" rx="10" fill="#0d171a" />
          <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Cadera 31A · Ángulo 130° y TAD &lt; 25 mm</text>
          {/* Femur silhouette */}
          <path d="M68,140 L68,54 C68,42 78,36 88,42 L114,56 L132,42 A18,18 0 1 1 154,68 L130,84 L104,98 L104,140 Z" fill="#e9e0cf" fillOpacity="0.82" stroke="#c8beab" strokeWidth="1.2" />
          {/* Nail & lag screw */}
          <line x1="86" y1="42" x2="86" y2="134" stroke="#7ec8f2" strokeWidth="5" strokeLinecap="round" />
          <line x1="72" y1="84" x2="142" y2="54" stroke="#f0c46c" strokeWidth="4" strokeLinecap="round" />
          {/* Angle arc */}
          <line x1="86" y1="125" x2="86" y2="50" stroke="#53727d" strokeDasharray="3 3" strokeWidth="1" />
          <path d="M86,65 A18,18 0 0 1 102,75" fill="none" stroke="#5ce1e6" strokeWidth="1.5" />
          <text x="180" y="52" fill="#5ce1e6" fontSize="9.5" fontWeight="700">Ángulo cuello-diáfisis ≈ 130°</text>
          <text x="180" y="70" fill="#f0c46c" fontSize="9">Tornillo cefálico centro-inferior</text>
          <text x="180" y="88" fill="#d9dfe2" fontSize="8.5">TAD (AP + axial) &lt; 25 mm</text>
          <text x="180" y="106" fill="#ff8f9a" fontSize="8.5">Pared lateral &lt; 20,5 mm → clavo</text>
          <text x="180" y="124" fill="#d9dfe2" fontSize="8.5">Entrada: punta del trocánter mayor</text>
        </svg>
        <figcaption>La estabilidad en 31A depende de corregir el varo, proteger la pared lateral y mantener el tornillo cefálico con TAD &lt; 25 mm.</figcaption>
      </figure>
    );
  }

  if (regionId === "humerus") {
    return (
      <figure className="atlas-diagram">
        <svg viewBox="0 0 360 155" role="img" aria-label="Esquema radiográfico de húmero proximal: placa 5-8 mm bajo troquíter y tornillo de calcar">
          <rect width="360" height="155" rx="10" fill="#0d171a" />
          <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Húmero proximal · Regla 5–8 mm y calcar</text>
          {/* Acromion roof */}
          <path d="M52,30 L118,30" stroke="#53727d" strokeWidth="3" strokeLinecap="round" />
          <text x="48" y="26" fill="#9fb2ba" fontSize="8">Acromion</text>
          {/* Humerus */}
          <path d="M74,140 L74,78 C72,56 76,42 90,42 L106,48 A20,20 0 1 1 116,84 L104,92 L104,140 Z" fill="#e9e0cf" fillOpacity="0.82" stroke="#c8beab" strokeWidth="1.2" />
          {/* PHILOS plate */}
          <rect x="68" y="54" width="6" height="68" rx="2.5" fill="#f0c46c" />
          {/* Head screws */}
          <line x1="72" y1="60" x2="122" y2="54" stroke="#7ec8f2" strokeWidth="2.2" />
          <line x1="72" y1="69" x2="124" y2="65" stroke="#7ec8f2" strokeWidth="2.2" />
          {/* Calcar screw */}
          <line x1="72" y1="78" x2="120" y2="75" stroke="#ff6b7a" strokeWidth="2.6" />
          <line x1="72" y1="96" x2="102" y2="96" stroke="#c8d2d6" strokeWidth="2" />
          <text x="160" y="52" fill="#f0c46c" fontSize="9" fontWeight="700">Placa 5–8 mm bajo vértice del troquíter</text>
          <text x="160" y="70" fill="#7ec8f2" fontSize="8.5">Tornillos subcondrales a 5–8 mm (sin perforar)</text>
          <text x="160" y="88" fill="#ff8f9a" fontSize="8.5">Tornillo de calcar medial: evita colapso en varo</text>
          <text x="160" y="106" fill="#d9dfe2" fontSize="8.5">Ángulo cervicodiafisario ≈ 135°</text>
          <text x="160" y="124" fill="#d9dfe2" fontSize="8.5">Nervio axilar ≈ 5 cm bajo el acromion</text>
        </svg>
        <figcaption>Colocar la placa 5–8 mm distal al troquíter evita pinzamiento subacromial, y el tornillo de calcar sostiene el cuello medial.</figcaption>
      </figure>
    );
  }

  if (regionId === "clavicle") {
    return (
      <figure className="atlas-diagram">
        <svg viewBox="0 0 360 155" role="img" aria-label="Esquema anatómico de clavícula en S y zona de peligro subclavia">
          <rect width="360" height="155" rx="10" fill="#0d171a" />
          <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Clavícula en S · Longitud y espacio subclavio</text>
          <path d="M40,68 C90,52 145,56 185,68 C225,80 275,78 315,64" fill="none" stroke="#e9e0cf" strokeWidth="14" strokeLinecap="round" strokeOpacity="0.86" />
          <path d="M105,58 C145,56 175,64 235,72" fill="none" stroke="#f0c46c" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M115,92 C160,96 200,98 250,94" fill="none" stroke="#ff6b7a" strokeWidth="3" strokeDasharray="5 3" />
          <text x="30" y="46" fill="#d9dfe2" fontSize="8.5">Medial (ECM ↑)</text>
          <text x="275" y="46" fill="#d9dfe2" fontSize="8.5">Lateral / AC</text>
          <text x="122" y="45" fill="#f0c46c" fontSize="8.5">Placa anatómica en S (3,5 mm)</text>
          <text x="98" y="114" fill="#ff8f9a" fontSize="8.5">Zona crítica inferior: vasos subclavios y plexo braquial</text>
          <text x="64" y="136" fill="#5ce1e6" fontSize="8.5">Criterio quirúrgico habitual: acortamiento &gt; 2 cm o desplazamiento &gt; 100 %</text>
        </svg>
        <figcaption>La doble curva en S exige lateralidad derecha/izquierda exacta y control estricto de profundidad inferior sobre los vasos subclavios.</figcaption>
      </figure>
    );
  }

  if (regionId === "ankle") {
    return (
      <figure className="atlas-diagram">
        <svg viewBox="0 0 360 155" role="img" aria-label="Esquema radiográfico de la mortaja del tobillo: espacio claro medial, sindesmosis y maléolo lateral">
          <rect width="360" height="155" rx="10" fill="#0d171a" />
          <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Mortaja del tobillo (15°–20° rotación interna)</text>
          {/* Distal tibia & medial malleolus */}
          <path d="M52,32 L98,32 L104,88 L56,88 L52,112 L42,110 L42,84 Z" fill="#e9e0cf" fillOpacity="0.86" stroke="#c8beab" strokeWidth="1.2" />
          {/* Distal fibula */}
          <path d="M114,32 L128,32 L134,122 L116,120 L114,88 Z" fill="#e9e0cf" fillOpacity="0.86" stroke="#c8beab" strokeWidth="1.2" />
          {/* Talus */}
          <rect x="60" y="96" width="48" height="36" rx="8" fill="#d9ceba" fillOpacity="0.86" stroke="#c8beab" strokeWidth="1.2" />
          {/* Lateral plate & syndesmosis screw */}
          <rect x="128" y="54" width="5" height="60" rx="2" fill="#f0c46c" />
          <line x1="132" y1="68" x2="78" y2="66" stroke="#ff6b7a" strokeWidth="2.5" />
          <text x="155" y="50" fill="#5ce1e6" fontSize="9" fontWeight="700">Espacio claro medial (MCS) &lt; 4 mm</text>
          <text x="155" y="68" fill="#ff8f9a" fontSize="8.5">Tornillo sindesmal: 25°–30° anteromedial</text>
          <text x="155" y="86" fill="#d9dfe2" fontSize="8.5">Espacio claro tibiofibular (TFCS) &lt; 6 mm</text>
          <text x="155" y="104" fill="#f0c46c" fontSize="8.5">Placa anatómica 2,7/3,5 mm o tercio de caña</text>
          <text x="155" y="122" fill="#d9dfe2" fontSize="8.5">Ángulo talocrural ≈ 83° (longitud del peroné)</text>
        </svg>
        <figcaption>La mortaja simétrica, la longitud exacta del peroné y la reducción de la incisura definen el resultado del tobillo.</figcaption>
      </figure>
    );
  }

  if (regionId === "hand") {
    return (
      <figure className="atlas-diagram">
        <svg viewBox="0 0 360 155" role="img" aria-label="Esquema de mano: 5.º metacarpiano, ángulo del boxeador y control rotacional">
          <rect width="360" height="155" rx="10" fill="#0d171a" />
          <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Mano · 5.º Metacarpiano y miniplacas 1,5–2,7 mm</text>
          <rect x="52" y="56" width="16" height="72" rx="6" fill="#d9ceba" fillOpacity="0.82" />
          <rect x="82" y="58" width="16" height="70" rx="6" fill="#e9e0cf" fillOpacity="0.88" />
          <rect x="84" y="28" width="12" height="24" rx="5" fill="#d9ceba" fillOpacity="0.82" />
          <path d="M84,65 L96,65 M90,65 L90,104" stroke="#f0c46c" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="90" y1="28" x2="54" y2="128" stroke="#5ce1e6" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="132" y="52" fill="#ff8f9a" fontSize="9" fontWeight="700">Malrotación tolerada: 0° (cero tijera)</text>
          <text x="132" y="70" fill="#d9dfe2" fontSize="8.5">Cuello 5.º MC: hasta ~30°–40° sin rotación</text>
          <text x="132" y="88" fill="#d9dfe2" fontSize="8.5">Cuello 2.º–3.º MC: &lt; 10°–15°</text>
          <text x="132" y="106" fill="#f0c46c" fontSize="8.5">1,5 mm falanges · 2,0 mm MC · 2,4/2,7 mm pie</text>
          <text x="132" y="124" fill="#5ce1e6" fontSize="8.5">Todos los dedos convergen al escafoides</text>
        </svg>
        <figcaption>Antes de bloquear una miniplaca, flexionar el dedo para comprobar que no cruza sobre el vecino (cero malrotación).</figcaption>
      </figure>
    );
  }

  return (
    <figure className="atlas-diagram">
      <svg viewBox="0 0 360 155" role="img" aria-label="Esquema de artroplastia de cadera: zona segura de Lewinnek 40°/15° y cuadrante posterosuperior">
        <rect width="360" height="155" rx="10" fill="#0d171a" />
        <text x="16" y="20" fill="#89b8c7" fontSize="10" fontWeight="700">Artroplastia de cadera · Zona segura y cuadrantes</text>
        {/* Acetabular cup & screws */}
        <path d="M58,52 A32,32 0 0 1 116,74" fill="none" stroke="#f0c46c" strokeWidth="6" strokeLinecap="round" />
        <circle cx="88" cy="76" r="14" fill="#c8d6df" fillOpacity="0.9" />
        <path d="M84,84 L74,104 L68,136" fill="none" stroke="#c8d6df" strokeWidth="8" strokeLinecap="round" />
        <line x1="94" y1="54" x2="108" y2="34" stroke="#7ec8f2" strokeWidth="2.5" />
        <line x1="48" y1="76" x2="128" y2="76" stroke="#53727d" strokeDasharray="3 3" strokeWidth="1" />
        <text x="145" y="48" fill="#5ce1e6" fontSize="9" fontWeight="700">Inclinación copa: 40° ± 10° · Anteversión: 15° ± 10°</text>
        <text x="145" y="66" fill="#7ec8f2" fontSize="8.5">Tornillos 6,5 mm: solo cuadrante posterosuperior</text>
        <text x="145" y="84" fill="#d9dfe2" fontSize="8.5">Bipolar Volia: 38–54 mm ext. / 22 o 28 mm int.</text>
        <text x="145" y="102" fill="#f0c46c" fontSize="8.5">Cuellos modulares: S, M, L, XL (offset y longitud)</text>
        <text x="145" y="120" fill="#ff8f9a" fontSize="8.5">Evitar cuadrantes anteriores (vasos ilíacos)</text>
      </svg>
      <figcaption>La orientación acetabular (Lewinnek) y el uso exclusivo del cuadrante posterosuperior para tornillos 6,5 mm previenen luxación y lesión vascular.</figcaption>
    </figure>
  );
}
