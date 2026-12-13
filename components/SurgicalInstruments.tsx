"use client";

import { SURGICAL_TOOLS, type SurgicalToolId } from "../lib/osteo-surgery-sim";

const TOOL_ORDER: SurgicalToolId[] = [
  "clamp",
  "kwire",
  "implant",
  "drill",
  "depth-gauge",
  "screwdriver",
  "caliper",
  "carm",
];

export function SurgicalToolIcon({ toolId, className = "" }: { toolId: SurgicalToolId; className?: string }) {
  switch (toolId) {
    case "clamp":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 6c-3 4-2 9 2 12l7 9" />
          <path d="M24 6c3 4 2 9-2 12l-7 9" />
          <circle cx="11" cy="29" r="3" />
          <circle cx="25" cy="29" r="3" />
          <path d="M15 21h6" />
        </svg>
      );
    case "kwire":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 29L27 9" />
          <path d="M25 7l4 0l0 4l-4-4z" fill="currentColor" />
          <path d="M11 22l3 3M15 18l3 3M19 14l3 3" strokeWidth="1.4" />
        </svg>
      );
    case "implant":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 7h14c2 0 3 2 2 5l-3 14c-.4 2-1.6 4-3.6 4h-4.8c-2 0-3.2-2-3.6-4L9 12c-1-3 0-5 2-5z" />
          <circle cx="14" cy="11" r="1.4" fill="currentColor" />
          <circle cx="22" cy="11" r="1.4" fill="currentColor" />
          <circle cx="18" cy="17" r="1.4" fill="currentColor" />
          <circle cx="18" cy="23" r="1.4" fill="currentColor" />
        </svg>
      );
    case "drill":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="13" y="4" width="10" height="7" rx="2" />
          <path d="M15 11v12h6V11" />
          <path d="M18 23v9" />
          <path d="M16 25l4 2M16 28l4 2" strokeWidth="1.5" />
        </svg>
      );
    case "depth-gauge":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="13" y="5" width="10" height="12" rx="2" />
          <path d="M16 9h4M16 12h3M16 15h4" strokeWidth="1.4" />
          <path d="M18 17v13h4" />
        </svg>
      );
    case "screwdriver":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 5h10l-1 10h-8L13 5z" />
          <rect x="15" y="15" width="6" height="3" rx="1" />
          <path d="M18 18v12" />
          <path d="M16 30h4" />
        </svg>
      );
    case "caliper":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="11" r="5" />
          <path d="M18 16v14" />
          <path d="M15 20l6 2M15 24l6 2M15 28l6 2" strokeWidth="1.4" />
        </svg>
      );
    case "carm":
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 8a10 10 0 1 0 0 20" />
          <rect x="21" y="5" width="7" height="5" rx="1.5" />
          <rect x="21" y="26" width="7" height="5" rx="1.5" />
          <path d="M18 18h4M20 16v4" strokeWidth="1.4" />
        </svg>
      );
  }
}

export function InstrumentTray({
  selectedTool,
  expectedTool,
  usedTools,
  onSelectTool,
  mode,
  disabled = false,
}: {
  selectedTool: SurgicalToolId | null;
  expectedTool?: SurgicalToolId;
  usedTools?: Set<SurgicalToolId>;
  onSelectTool: (toolId: SurgicalToolId | null) => void;
  mode: "guided" | "free";
  disabled?: boolean;
}) {
  const activeTool = selectedTool ? SURGICAL_TOOLS[selectedTool] : null;
  const testedCount = usedTools ? TOOL_ORDER.filter((id) => usedTools.has(id)).length : 0;

  return (
    <section className="atlas-tray-wrap" aria-label="Bandeja de instrumental quirúrgico">
      <div className="atlas-tray-head">
        <span>Bandeja quirúrgica · {mode === "guided" ? "Toma el instrumento y toca el hueso" : "Práctica libre en el visor 3D"}</span>
        {selectedTool && (
          <button type="button" className="atlas-tray-clear" onClick={() => onSelectTool(null)}>
            Soltar ({SURGICAL_TOOLS[selectedTool].shortName})
          </button>
        )}
      </div>
      <div className="atlas-tools-progress">
        <div className="atlas-tools-progress-text">
          <span>Instrumentos probados</span>
          <b>{testedCount}/{TOOL_ORDER.length}</b>
        </div>
        <div className="atlas-tools-progress-bar" aria-hidden="true">
          <span style={{ width: `${Math.round((testedCount / TOOL_ORDER.length) * 100)}%` }} />
        </div>
      </div>
      <div className="atlas-tray" role="group" aria-label="Instrumentos quirúrgicos disponibles">
        {TOOL_ORDER.map((id) => {
          const tool = SURGICAL_TOOLS[id];
          const isSelected = selectedTool === id;
          const isExpected = mode === "guided" && expectedTool === id && !isSelected;
          const isDone = Boolean(usedTools?.has(id)) && !isSelected && !isExpected;
          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              className={`atlas-tool-btn${isSelected ? " active" : ""}${isExpected ? " expected" : ""}${isDone ? " done" : ""}`}
              onClick={() => onSelectTool(isSelected ? null : id)}
              title={`${tool.name} — ${tool.role}`}
            >
              <SurgicalToolIcon toolId={id} className="atlas-tool-ico" />
              <span className="atlas-tool-name">{tool.shortName}</span>
              {isExpected && <span className="atlas-tool-badge">Siguiente</span>}
              {isSelected && <span className="atlas-tool-badge held">En mano</span>}
              {isDone && <span className="atlas-tool-badge done" aria-label="Instrumento probado">✓</span>}
            </button>
          );
        })}
      </div>
      {activeTool && (
        <div className="atlas-tool-info">
          <div className="atlas-card-head">
            <strong>{activeTool.name}</strong>
            <small>{activeTool.spec}</small>
          </div>
          <div className="atlas-tool-grid-details">
            <div>
              <span>¿Qué hace?</span>
              <p>{activeTool.role}</p>
            </div>
            <div>
              <span>Cómo usarlo en el 3D</span>
              <p>{activeTool.howToUse}</p>
            </div>
            <div>
              <span>Efecto en el hueso</span>
              <p>{activeTool.biomechanicalEffect}</p>
            </div>
            <div className="atlas-tool-mistake">
              <span>Evita este error</span>
              <p>{activeTool.commonMistake}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
