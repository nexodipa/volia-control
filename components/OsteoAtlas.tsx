"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ATLAS_REGIONS, atlasRegion } from "../lib/osteo-regions";
import { gradeRegionQuiz, type SceneId } from "../lib/osteo-region";
import type { HecamItem } from "../lib/hecam";
import {
  FAMILIES, FAMILY_BY_ID, MATERIALS, MATERIALS_GUIDE, REGIONS, bestPrice, buildCatalog, familyCounts, filterRows,
  type FamilyId, type Material, type Region,
} from "../lib/osteo-catalog";
import { OSTEO_LABS, labsForRegion, type OsteoLabCase } from "../lib/osteo-labs";
import { DIAMETER_GUIDE, PLATE_FUNCTIONS, SCREW_TYPES, STABILITY_CONCEPTS, TRAINING_FLASHCARDS } from "../lib/osteo-principles";
import { risksForRegion } from "../lib/osteo-anatomy-risk";
import {
  BONE_QUALITY_INFO, clipRangeForRegion, landmarksForRegion, type BoneQuality,
} from "../lib/osteo-landmarks-3d";
import { playSurgicalSound } from "../lib/osteo-sound";
import {
  procedureForRegion, SIMULATOR_GUIDE_STEPS, SURGICAL_TOOLS, type SurgicalToolId, type SurgeryStep,
} from "../lib/osteo-surgery-sim";
import type { VoliaPortfolioLine } from "../lib/volia-portfolio-guide";
import OsteoDiagram from "./OsteoDiagrams";
import { InstrumentTray, SurgicalToolIcon } from "./SurgicalInstruments";
import type { RenderMode, SceneController, SceneFactory, Vec3 } from "./osteo-engine";

type Tab = "quirofano" | "simulador" | "explorar" | "fracturas" | "implantes" | "principios" | "portafolio" | "catalogo" | "lecciones" | "quiz";

const TABS: { id: Tab; label: string }[] = [
  { id: "quirofano", label: "Quirófano" },
  { id: "simulador", label: "Simulador" },
  { id: "explorar", label: "Explorar" },
  { id: "fracturas", label: "Fracturas" },
  { id: "implantes", label: "Implantes" },
  { id: "principios", label: "Principios" },
  { id: "portafolio", label: "Volia" },
  { id: "catalogo", label: "Catálogo" },
  { id: "lecciones", label: "Lecciones" },
  { id: "quiz", label: "Quiz" },
];

/** Cada escena 3D se descarga solo cuando se elige su región. */
const SCENES: Record<SceneId, () => Promise<{ createScene: SceneFactory }>> = {
  radius: () => import("./osteo-scene"),
  tibia: () => import("./osteo-scene-tibia"),
  femur: () => import("./osteo-scene-femur"),
  humerus: () => import("./osteo-scene-humerus"),
  clavicle: () => import("./osteo-scene-clavicle"),
  ankle: () => import("./osteo-scene-ankle"),
  hand: () => import("./osteo-scene-hand"),
  hip: () => import("./osteo-scene-hip"),
};
const PAGE = 40;
const PROGRESS_KEY = "volia-osteo-learning-progress-v1";
const USED_TOOLS_KEY = "volia-osteo-used-tools-v1";
const SOUND_KEY = "volia-osteo-sound-v1";

type RegionProgress = { lessons: string[]; bestQuiz: number | null; labs?: string[]; surgeries?: string[] };
type LearningProgress = Record<string, RegionProgress>;
const loadSoundPref = (): boolean => {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(SOUND_KEY) !== "0";
  } catch { return true; }
};
const loadLearningProgress = (): LearningProgress => {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LearningProgress;
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch { /* Un almacenamiento dañado no impide usar el atlas. */ }
  return {};
};
const loadUsedTools = (): SurgicalToolId[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USED_TOOLS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter((id): id is SurgicalToolId => typeof id === "string" && id in SURGICAL_TOOLS);
      }
    }
  } catch { /* Sin almacenamiento persistente el simulador sigue igual. */ }
  return [];
};
const haptic = (pattern: number | number[]) => {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch { /* Háptica opcional según dispositivo. */ }
};

const usd = (v?: number) => v === undefined || v === null ? "—" : new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD", maximumFractionDigits: v < 10 ? 2 : 0 }).format(v);
const qty = (v?: number) => v === undefined || v === null ? "—" : new Intl.NumberFormat("es-EC", { maximumFractionDigits: 0 }).format(v);

/**
 * Volia Labs · Atlas y Simulador interactivo de osteosíntesis:
 * 5 regiones anatómicas 3D (radio distal, tibia, fémur proximal, húmero proximal y clavícula), modo Fluoroscopia (Rayos X),
 * casos clínicos guiados paso a paso, portafolio completo de Volia, catálogo HECAM, diagramas radiográficos y quiz.
 */
export default function OsteoAtlas({ onOpenQuote, publicMode = false, dataUrl = "/data/hecam-2026.json" }: {
  onOpenQuote?: () => void;
  /** Versión pública (Atlas aparte): sin precios ni cotizador; el catálogo solo muestra códigos, nombres y familias. */
  publicMode?: boolean;
  /** Dónde está la lista del HECAM; en la versión pública es una copia sin precios. */
  dataUrl?: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneController | null>(null);
  const onSceneSelectRef = useRef<(z: string | null) => void>(() => {});
  const onBoneTapRef = useRef<(z: string, p: Vec3) => void>(() => {});
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [tab, setTab] = useState<Tab>("quirofano");
  const [regionId, setRegionId] = useState("radius");
  const reg = atlasRegion(regionId);
  const [view, setView] = useState(reg.firstView);
  const [zone, setZone] = useState<string | null>(null);
  const [fracture, setFracture] = useState("none");
  const [reductionPct, setReductionPct] = useState(100);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [renderMode, setRenderMode] = useState<RenderMode>("anatomico");
  const [boneTranslucent, setBoneTranslucent] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [portfolioLines, setPortfolioLines] = useState<VoliaPortfolioLine[] | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Estado del Simulador / Labs guiados.
  const [activeLabId, setActiveLabId] = useState<string | null>(null);
  const [labStep, setLabStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [labStep1Answer, setLabStep1Answer] = useState<number | null>(null);
  const [labStep3Choice, setLabStep3Choice] = useState<string | null>(null);
  const [labStep4Answer, setLabStep4Answer] = useState<number | null>(null);
  const pendingSceneSync = useRef<{ fractureId: string; view: string; reductionPct: number; implants: Set<string> } | null>(null);

  // Estado del Quirófano interactivo con bandeja 3D.
  const [surgeryMode, setSurgeryMode] = useState<"guided" | "free">("guided");
  const [surgeryStarted, setSurgeryStarted] = useState(false);
  const [surgeryStepIdx, setSurgeryStepIdx] = useState(0);
  const [selectedTool, setSelectedTool] = useState<SurgicalToolId | null>(null);
  const [surgeryFeedback, setSurgeryFeedback] = useState<{ kind: "ok" | "warn" | "info"; text: string; readout?: string } | null>(null);
  const [surgeryReadouts, setSurgeryReadouts] = useState<string[]>([]);
  const [cameraLocked, setCameraLocked] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showRisks, setShowRisks] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [boneQuality, setBoneQuality] = useState<BoneQuality>("normal");
  const [clipEnabled, setClipEnabled] = useState(false);
  const [clipPct, setClipPct] = useState(52);
  const pinElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<Vec3[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadSoundPref);
  const [surgeryMistakes, setSurgeryMistakes] = useState(0);
  const [surgerySeconds, setSurgerySeconds] = useState(0);
  const [surgeryScore, setSurgeryScore] = useState<{ pct: number; seconds: number; mistakes: number; rank: string } | null>(null);
  const [usedToolsList, setUsedToolsList] = useState<SurgicalToolId[]>(loadUsedTools);
  const [canvasToast, setCanvasToast] = useState<{ kind: "ok" | "warn" | "info"; title: string; detail: string } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [hecam, setHecam] = useState<HecamItem[] | null>(null);
  const [hecamError, setHecamError] = useState("");
  const [family, setFamily] = useState<FamilyId | "">("");
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<Region | "">("");
  const [material, setMaterial] = useState<Material | "">("");
  const [onlyPriced, setOnlyPriced] = useState(false);
  const [sort, setSort] = useState<"codigo" | "menor" | "mayor">("codigo");
  const [limit, setLimit] = useState(PAGE);
  const [lesson, setLesson] = useState<string | null>(null);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [step, setStep] = useState(0);
  const [learningProgress, setLearningProgress] = useState<LearningProgress>(loadLearningProgress);

  const usedTools = useMemo(() => new Set<SurgicalToolId>(usedToolsList), [usedToolsList]);
  const markToolUsed = (toolId: SurgicalToolId) => {
    setUsedToolsList((prev) => {
      if (prev.includes(toolId)) return prev;
      const next = [...prev, toolId];
      try { localStorage.setItem(USED_TOOLS_KEY, JSON.stringify(next)); } catch { /* Ignora cuota llena. */ }
      return next;
    });
  };
  const showToast = (kind: "ok" | "warn" | "info", title: string, detail: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setCanvasToast({ kind, title, detail });
    toastTimerRef.current = setTimeout(() => { setCanvasToast(null); }, 4500);
  };
  useEffect(() => {
    if (!surgeryStarted || surgeryScore !== null) return;
    const id = setInterval(() => {
      setSurgerySeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [surgeryStarted, surgeryScore]);
  useEffect(() => () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }, []);

  const selectTool = (toolId: SurgicalToolId | null) => {
    setSelectedTool(toolId);
    if (toolId) {
      haptic(14);
      playSurgicalSound("tap", soundEnabled);
    }
  };
  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try { localStorage.setItem(SOUND_KEY, next ? "1" : "0"); } catch { /* Ignora si no hay espacio. */ }
      if (next) playSurgicalSound("tap", true);
      return next;
    });
  };
  const toggleMeasureMode = () => {
    setMeasurePoints([]);
    scene.current?.setMeasureSegment?.(null, null);
    setMeasureMode((prev) => {
      const next = !prev;
      if (next) {
        showToast("info", "Regla calibradora 3D activa", "Toca dos puntos en el hueso para medir en milímetros.");
      }
      return next;
    });
  };
  const clearMeasure = () => {
    setMeasurePoints([]);
    scene.current?.setMeasureSegment?.(null, null);
  };

  const regionProgress = learningProgress[regionId] ?? { lessons: [], bestQuiz: null, labs: [] };
  const completedLessons = new Set(regionProgress.lessons);
  const completedLabs = new Set(regionProgress.labs ?? []);
  const lessonPercent = reg.lessons.length ? Math.round(completedLessons.size / reg.lessons.length * 100) : 0;
  const totalCompletedLabs = useMemo(
    () => Object.values(learningProgress).reduce((acc, p) => acc + (p.labs?.length ?? 0), 0),
    [learningProgress],
  );
  const totalCompletedSurgeries = useMemo(
    () => Object.values(learningProgress).reduce((acc, p) => acc + (p.surgeries?.length ?? 0), 0),
    [learningProgress],
  );
  const saveRegionProgress = (targetRegionId: string, next: RegionProgress) => {
    setLearningProgress((prev) => {
      const all = { ...prev, [targetRegionId]: next };
      try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(all)); } catch { /* El atlas sigue disponible si no hay espacio. */ }
      return all;
    });
  };
  const toggleLessonComplete = (id: string) => {
    const lessons = new Set(regionProgress.lessons);
    if (lessons.has(id)) lessons.delete(id); else lessons.add(id);
    saveRegionProgress(regionId, { ...regionProgress, lessons: [...lessons] });
  };
  const markLabComplete = (lab: OsteoLabCase) => {
    const prev = learningProgress[lab.regionId] ?? { lessons: [], bestQuiz: null, labs: [] };
    const labs = new Set(prev.labs ?? []);
    if (labs.has(lab.id)) return;
    labs.add(lab.id);
    saveRegionProgress(lab.regionId, { ...prev, labs: [...labs] });
  };
  const markSurgeryComplete = (targetRegionId: string) => {
    const prev = learningProgress[targetRegionId] ?? { lessons: [], bestQuiz: null, labs: [], surgeries: [] };
    const surgeries = new Set(prev.surgeries ?? []);
    if (surgeries.has(targetRegionId)) return;
    surgeries.add(targetRegionId);
    saveRegionProgress(targetRegionId, { ...prev, surgeries: [...surgeries] });
  };
  const recordQuizScore = (pct: number) => {
    const current = learningProgress[regionId] ?? { lessons: [], bestQuiz: null, labs: [] };
    if (current.bestQuiz !== null && current.bestQuiz >= pct) return;
    saveRegionProgress(regionId, { ...current, bestQuiz: pct });
  };

  const quiz = reg.quiz;
  const result = gradeRegionQuiz(reg, answers);
  const finished = step >= quiz.length;

  // La escena se crea al elegir la región; `three` se descarga solo al abrir este módulo.
  const sceneId = reg.sceneId;
  useEffect(() => {
    let alive = true;
    let controller: SceneController | null = null;
    (async () => {
      try {
        const [sceneMod, THREE, controlsMod] = await Promise.all([
          SCENES[sceneId](),
          import("three"),
          import("three/examples/jsm/controls/OrbitControls.js"),
        ]);
        if (!alive || !holder.current) return;
        controller = sceneMod.createScene(THREE, controlsMod.OrbitControls, holder.current, {
          onSelect: (z) => onSceneSelectRef.current(z),
          onBoneTap: (z, p) => onBoneTapRef.current(z, p),
        });
        scene.current = controller;
        controller.setRenderMode(renderMode);
        controller.setBoneTranslucent(boneTranslucent);
        controller.setAutoRotate(autoRotate);
        controller.setBoneQuality?.(boneQuality);
        controller.setRiskStructures?.(risksForRegion(sceneId));
        controller.setRiskVisible?.(showRisks);
        const pending = pendingSceneSync.current;
        if (pending) {
          controller.setFracture(pending.fractureId);
          controller.setReduction(1 - pending.reductionPct / 100);
          controller.setImplants(pending.implants);
          controller.setView(pending.view);
          pendingSceneSync.current = null;
        }
        setStatus("ready");
      } catch {
        if (alive) setStatus("error");
      }
    })();
    return () => { alive = false; controller?.dispose(); scene.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- renderMode y boneTranslucent se sincronizan en su propio efecto
  }, [sceneId]);

  useEffect(() => { scene.current?.setSelected(zone); }, [zone, status]);
  useEffect(() => { scene.current?.setRenderMode(renderMode); }, [renderMode, status]);
  useEffect(() => { scene.current?.setBoneTranslucent(boneTranslucent); }, [boneTranslucent, status]);
  useEffect(() => { scene.current?.setAutoRotate(autoRotate); }, [autoRotate, status]);
  useEffect(() => { scene.current?.setCameraLocked?.(cameraLocked); }, [cameraLocked, status]);
  useEffect(() => { scene.current?.setRiskVisible?.(showRisks); }, [showRisks, status]);
  useEffect(() => { scene.current?.setBoneQuality?.(boneQuality); }, [boneQuality, status]);
  useEffect(() => {
    if (status !== "ready") return;
    if (!clipEnabled) {
      scene.current?.setClipPlane?.(null);
      return;
    }
    const range = clipRangeForRegion(sceneId);
    const value = range.min + (range.max - range.min) * (clipPct / 100);
    scene.current?.setClipPlane?.({ axis: range.axis, value });
  }, [clipEnabled, clipPct, sceneId, status]);
  useEffect(() => {
    if (status !== "ready") return;
    if (!showLabels) {
      scene.current?.setLandmarkProjector?.([], null);
      return;
    }
    const pins = landmarksForRegion(sceneId);
    scene.current?.setLandmarkProjector?.(
      pins.map((p) => ({ id: p.id, pos: p.pos })),
      (projected) => {
        for (const item of projected) {
          const el = pinElsRef.current.get(item.id);
          if (!el) continue;
          el.style.opacity = item.visible ? "1" : "0";
          el.style.pointerEvents = item.visible ? "auto" : "none";
          el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      },
    );
    return () => { scene.current?.setLandmarkProjector?.([], null); };
  }, [showLabels, sceneId, status]);

  // Portafolio Volia (85 KB de sistemas) se carga solo al abrir la pestaña Volia.
  useEffect(() => {
    if (tab !== "portafolio" || portfolioLines) return;
    let alive = true;
    import("../lib/volia-portfolio-guide")
      .then((m) => { if (alive) setPortfolioLines(m.VOLIA_PORTFOLIO_LINES); })
      .catch(() => {});
    return () => { alive = false; };
  }, [tab, portfolioLines]);

  // Los precios se cargan solo cuando se abre implantes o catálogo.
  useEffect(() => {
    if ((tab !== "implantes" && tab !== "catalogo") || hecam) return;
    let alive = true;
    fetch(dataUrl, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => { if (alive) setHecam(d.items); })
      .catch((e) => { if (alive) setHecamError(`No se pudo cargar el catálogo del HECAM (${e.message}).`); });
    return () => { alive = false; };
  }, [tab, hecam, dataUrl]);

  const deferredQuery = useDeferredValue(query);
  const catalogActive = tab === "catalogo" || tab === "implantes";
  const byCode = useMemo(() => new Map((hecam ?? []).map((i) => [i.c, i])), [hecam]);
  const catalog = useMemo(() => (hecam ? buildCatalog(hecam) : []), [hecam]);
  const counts = useMemo(
    () => (catalogActive && catalog.length ? familyCounts(catalog) : ({} as Record<FamilyId, number>)),
    [catalogActive, catalog],
  );
  const rows = useMemo(() => {
    if (!catalogActive || !catalog.length) return [];
    const out = filterRows(catalog, { family, query: deferredQuery, region, material, onlyPriced });
    if (sort === "codigo") return out.sort((a, b) => a.code.localeCompare(b.code));
    const p = (r: (typeof out)[number]) => bestPrice(r) ?? (sort === "menor" ? Infinity : -Infinity);
    return out.sort((a, b) => (sort === "menor" ? p(a) - p(b) : p(b) - p(a)));
  }, [catalogActive, catalog, family, deferredQuery, region, material, onlyPriced, sort]);
  const selectedFamily = family ? FAMILY_BY_ID[family] : null;
  const resetCatalogPage = () => setLimit(PAGE);

  const changeRegion = (id: string, opts?: { keepTab?: boolean; sync?: { fractureId: string; view: string; reductionPct: number; implants: Set<string> } }) => {
    if (id === regionId) return;
    const next = atlasRegion(id);
    pendingSceneSync.current = opts?.sync ?? null;
    setStatus("loading");
    setRegionId(id);
    setView(opts?.sync?.view ?? next.firstView);
    setZone(null);
    setFracture(opts?.sync?.fractureId ?? "none");
    setReductionPct(opts?.sync?.reductionPct ?? 100);
    setShown(opts?.sync?.implants ?? new Set());
    setLesson(null);
    setAnswers([]);
    setStep(0);
    if (!opts?.keepTab) setActiveLabId(null);
    setSurgeryStarted(false);
    setSurgeryStepIdx(0);
    setSelectedTool(null);
    setSurgeryFeedback(null);
    setSurgeryReadouts([]);
    setSurgeryScore(null);
    setSurgeryMistakes(0);
    setMeasurePoints([]);
    setClipEnabled(false);
    setCanvasToast(null);
    scene.current?.setTargetBeacon?.(null);
    scene.current?.setTempWire?.(null);
    scene.current?.clearDrillMarkers?.();
    scene.current?.setMeasureSegment?.(null, null);
    scene.current?.setClipPlane?.(null);
  };

  const pickFracture = (id: string) => {
    const nextPct = id === "none" ? 100 : 0;
    setFracture(id);
    setReductionPct(nextPct);
    scene.current?.setFracture(id);
    scene.current?.setReduction(1 - nextPct / 100);
  };

  const updateReductionPct = (pct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    setReductionPct(clamped);
    scene.current?.setReduction(1 - clamped / 100);
  };

  const toggleImplant = (id: string) => {
    const next = new Set(shown);
    if (next.has(id)) next.delete(id); else next.add(id);
    setShown(next);
    scene.current?.setImplants(next);
    if (next.has(id) && reductionPct < 100) updateReductionPct(100);
  };

  const mountImplantOnly = (id: string) => {
    const next = new Set([id]);
    setShown(next);
    scene.current?.setImplants(next);
    if (reductionPct < 100) updateReductionPct(100);
  };

  const goView = (v: string) => { setView(v); scene.current?.setView(v); };
  const selectPart = (z: string) => {
    setZone(z);
    const v = reg.zoneView[z];
    if (v) goView(v);
  };

  const startLab = (lab: OsteoLabCase) => {
    setActiveLabId(lab.id);
    setLabStep(1);
    setLabStep1Answer(null);
    setLabStep3Choice(null);
    setLabStep4Answer(null);
    setTab("simulador");
    if (lab.regionId !== regionId) {
      changeRegion(lab.regionId, {
        keepTab: true,
        sync: { fractureId: lab.fractureId, view: lab.preferredView, reductionPct: 0, implants: new Set() },
      });
    } else {
      setZone(null);
      setShown(new Set());
      scene.current?.setImplants(new Set());
      setFracture(lab.fractureId);
      setReductionPct(0);
      scene.current?.setFracture(lab.fractureId);
      scene.current?.setReduction(1);
      goView(lab.preferredView);
    }
  };

  const openRegionFromPortfolio = (targetRegionId?: string, targetFamily?: FamilyId) => {
    if (targetFamily) {
      setFamily(targetFamily);
      resetCatalogPage();
      setTab("catalogo");
      return;
    }
    if (targetRegionId) {
      changeRegion(targetRegionId);
      setTab("explorar");
    }
  };

  const info = zone ? reg.zones[zone] ?? null : null;
  const pattern = reg.patterns[fracture] ?? reg.patterns.none;
  const activeLab = activeLabId ? OSTEO_LABS.find((l) => l.id === activeLabId) ?? null : null;
  const regionLabs = labsForRegion(regionId);
  const reduced = reductionPct >= 95;
  const procedure = procedureForRegion(reg.sceneId);
  const regionRisks = risksForRegion(reg.sceneId);
  const regionLandmarks = landmarksForRegion(reg.sceneId);
  const clipRange = clipRangeForRegion(reg.sceneId);
  const qualityMeta = BONE_QUALITY_INFO[boneQuality];

  const capturePhoto = () => {
    const rawUrl = scene.current?.captureSnapshot?.();
    if (!rawUrl) {
      showToast("warn", "Captura no disponible", "Espera a que cargue el modelo 3D.");
      return;
    }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth || 1280;
      c.height = img.naturalHeight || 720;
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.fillStyle = renderMode === "fluoroscopia" ? "#05090d" : "#15191b";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        ctx.fillStyle = "rgba(16, 45, 41, 0.9)";
        ctx.fillRect(0, 0, c.width, 46);
        ctx.fillStyle = "#38d9c0";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("VOLIA LABS · SIMULADOR DE OSTEOSÍNTESIS", 18, 29);
        ctx.fillStyle = "#ffffff";
        ctx.font = "16px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(
          `${reg.label} · ${qualityMeta.label} · ${renderMode === "fluoroscopia" ? "Fluoroscopia" : "Vista anatómica"}`,
          c.width - 18,
          29,
        );
      }
      const outUrl = ctx ? c.toDataURL("image/png") : rawUrl;
      const a = document.createElement("a");
      a.href = outUrl;
      a.download = `volia-labs-${reg.sceneId}.png`;
      a.click();
      playSurgicalSound("carm", soundEnabled);
      showToast("ok", "Foto 3D exportada", `Imagen clínica guardada: volia-labs-${reg.sceneId}.png`);
    };
    img.src = rawUrl;
  };

  const copyClinicalReport = async () => {
    if (!surgeryScore) return;
    const lines = [
      `VOLIA LABS · REPORTE DE PRÁCTICA QUIRÚRGICA`,
      `Región: ${reg.label} (${procedure.title})`,
      `Calidad ósea: ${qualityMeta.label}`,
      `Desempeño: ${surgeryScore.rank} | Precisión: ${surgeryScore.pct}% | Tiempo: ${surgeryScore.seconds} s | Desaciertos: ${surgeryScore.mistakes}`,
      ...(surgeryReadouts.length ? [`Mediciones: ${surgeryReadouts.join(" / ")}`] : []),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      playSurgicalSound("measure", soundEnabled);
      showToast("ok", "Reporte copiado", "Resumen clínico copiado al portapapeles.");
    } catch {
      showToast("info", "Resumen disponible", lines.join(" · "));
    }
  };
  const measuredDistanceMm = measurePoints.length === 2
    ? (Math.hypot(
        measurePoints[1][0] - measurePoints[0][0],
        measurePoints[1][1] - measurePoints[0][1],
        measurePoints[1][2] - measurePoints[0][2],
      ) * 10).toFixed(1)
    : null;
  const currentSurgeryStep = surgeryStarted && surgeryStepIdx < procedure.steps.length ? procedure.steps[surgeryStepIdx] : null;
  const regionSurgeryDone = Boolean(regionProgress.surgeries?.includes(reg.sceneId));

  const startGuidedSurgery = () => {
    setTab("quirofano");
    setSurgeryMode("guided");
    setSurgeryStarted(true);
    setSurgeryStepIdx(0);
    setSurgeryMistakes(0);
    setSurgerySeconds(0);
    setSurgeryScore(null);
    setSelectedTool(null);
    setSurgeryReadouts([]);
    setZone(null);
    setShown(new Set());
    scene.current?.setImplants(new Set());
    scene.current?.setTempWire?.(null);
    scene.current?.clearDrillMarkers?.();
    setFracture(procedure.fractureId);
    setReductionPct(0);
    scene.current?.setFracture(procedure.fractureId);
    scene.current?.setReduction(1);
    const firstStep = procedure.steps[0];
    goView(firstStep.view);
    const msg = `Paso 1: selecciona «${SURGICAL_TOOLS[firstStep.toolId].shortName}» en la bandeja y toca el marcador verde cian en el hueso.`;
    setSurgeryFeedback({ kind: "info", text: msg });
    showToast("info", "Cirugía 3D iniciada", msg);
  };

  const applyStepAction = (stepDef: SurgeryStep, tapPos: Vec3, guided: boolean) => {
    const pos = guided ? stepDef.targetPos : tapPos;
    const dir = stepDef.targetDir;
    markToolUsed(stepDef.toolId);
    scene.current?.playTapRipple?.(pos, "ok");
    haptic([18, 28, 28]);
    playSurgicalSound(stepDef.toolId, soundEnabled);
    scene.current?.playInstrumentAnim?.({ tool: stepDef.toolId, pos, dir });
    if (stepDef.toolId === "drill" || stepDef.toolId === "kwire" || stepDef.toolId === "caliper") {
      scene.current?.playBoneChips?.(pos, dir);
    }
    if (stepDef.actionEffect === "drill_pilot" || stepDef.toolId === "drill") {
      scene.current?.addDrillMarker?.(pos, dir);
    }
    if (stepDef.actionEffect === "reduce") {
      updateReductionPct(100);
    } else if (stepDef.actionEffect === "temp_wire") {
      scene.current?.setTempWire?.({
        from: pos,
        to: [pos[0] + dir[0] * 2.4, pos[1] + dir[1] * 2.4, pos[2] + dir[2] * 2.4],
      });
    } else if (stepDef.actionEffect === "show_implant") {
      mountImplantOnly(procedure.implantId);
    } else if (stepDef.actionEffect === "measure_depth" && stepDef.measurementReadout) {
      setSurgeryReadouts((prev) =>
        prev.includes(stepDef.measurementReadout!) ? prev : [...prev, stepDef.measurementReadout!],
      );
    } else if (stepDef.actionEffect === "lock_screw") {
      mountImplantOnly(procedure.implantId);
      scene.current?.setTempWire?.(null);
    } else if (stepDef.actionEffect === "fluoro_check") {
      setRenderMode("fluoroscopia");
      scene.current?.setTempWire?.(null);
    }
  };

  const completeGuidedStep = (stepDef: SurgeryStep, tapPos: Vec3) => {
    applyStepAction(stepDef, tapPos, true);
    const nextIdx = surgeryStepIdx + 1;
    setSurgeryStepIdx(nextIdx);
    setSelectedTool(null);
    if (nextIdx < procedure.steps.length) {
      const nextStep = procedure.steps[nextIdx];
      goView(nextStep.view);
      const nextText = `¡Excelente! ${stepDef.title}. Siguiente (${nextStep.stepNumber}/6): toma «${SURGICAL_TOOLS[nextStep.toolId].shortName}».`;
      setSurgeryFeedback({
        kind: "ok",
        text: nextText,
        readout: stepDef.measurementReadout,
      });
      showToast(
        "ok",
        stepDef.title,
        stepDef.measurementReadout
          ? `${stepDef.measurementReadout} · ${SURGICAL_TOOLS[stepDef.toolId].biomechanicalEffect}`
          : SURGICAL_TOOLS[stepDef.toolId].biomechanicalEffect,
      );
    } else {
      markSurgeryComplete(reg.sceneId);
      const elapsedSec = Math.max(1, surgerySeconds);
      const pct = Math.max(40, 100 - surgeryMistakes * 12);
      const rank = pct >= 90 ? "Cirujano Experto" : pct >= 70 ? "Aprobado" : "En formación";
      setSurgeryScore({ pct, seconds: elapsedSec, mistakes: surgeryMistakes, rank });
      playSurgicalSound("complete", soundEnabled);
      const doneText = `¡Cirugía 3D completada! Osteosíntesis de ${reg.label} estabilizada y verificada.`;
      setSurgeryFeedback({
        kind: "ok",
        text: doneText,
        readout: stepDef.measurementReadout,
      });
      showToast("ok", "¡Cirugía completada!", `${rank} · ${pct}% de precisión en ${elapsedSec} s`);
    }
  };

  useEffect(() => {
    if (status !== "ready") return;
    if (tab === "quirofano" && surgeryMode === "guided" && currentSurgeryStep) {
      scene.current?.setTargetBeacon?.({
        pos: currentSurgeryStep.targetPos,
        dir: currentSurgeryStep.targetDir,
        label: currentSurgeryStep.title,
      });
    } else {
      scene.current?.setTargetBeacon?.(null);
    }
  }, [tab, surgeryMode, currentSurgeryStep, status]);

  useEffect(() => {
    onSceneSelectRef.current = (z) => {
      if (tab === "quirofano" || selectedTool || measureMode) return;
      setZone(z);
      if (z) setTab("explorar");
    };
    onBoneTapRef.current = (tappedZone, point) => {
      if (measureMode) {
        const nextPts = measurePoints.length >= 2 ? [point] : [...measurePoints, point];
        setMeasurePoints(nextPts);
        scene.current?.setMeasureSegment?.(nextPts[0], nextPts[1] ?? null);
        scene.current?.playTapRipple?.(point, "ok");
        haptic(18);
        playSurgicalSound("measure", soundEnabled);
        if (nextPts.length === 2) {
          const mm = (Math.hypot(
            nextPts[1][0] - nextPts[0][0],
            nextPts[1][1] - nextPts[0][1],
            nextPts[1][2] - nextPts[0][2],
          ) * 10).toFixed(1);
          showToast("ok", `Distancia medida: ${mm} mm`, "Referencia calibrada sobre el modelo 3D.");
        }
        return;
      }
      if (tab !== "quirofano") return;
      if (surgeryMode === "free" || (!surgeryStarted && selectedTool)) {
        if (!surgeryStarted && selectedTool && surgeryMode === "guided") {
          setSurgeryMode("free");
        }
        if (!selectedTool) {
          setSurgeryFeedback({ kind: "info", text: "Elige cualquier instrumento de la bandeja inferior para probarlo en el hueso 3D." });
          return;
        }
        const dir: Vec3 = [0, 0, -1];
        markToolUsed(selectedTool);
        scene.current?.playTapRipple?.(point, "ok");
        haptic([18, 28, 28]);
        playSurgicalSound(selectedTool, soundEnabled);
        scene.current?.playInstrumentAnim?.({ tool: selectedTool, pos: point, dir });
        if (selectedTool === "drill" || selectedTool === "kwire" || selectedTool === "caliper") {
          scene.current?.playBoneChips?.(point, dir);
        }
        const toolMeta = SURGICAL_TOOLS[selectedTool];
        if (selectedTool === "clamp") {
          updateReductionPct(100);
          setSurgeryFeedback({ kind: "ok", text: "Pinza de reducción aplicada: fragmentos alineados al 100 %." });
          showToast("ok", toolMeta.shortName, toolMeta.biomechanicalEffect);
        } else if (selectedTool === "kwire") {
          scene.current?.setTempWire?.({ from: point, to: [point[0] - 0.9, point[1] + 0.85, point[2] - 1.2] });
          setSurgeryFeedback({ kind: "ok", text: "Aguja de Kirschner (K-wire 1.6 mm) colocada de forma provisional." });
          showToast("ok", toolMeta.shortName, toolMeta.biomechanicalEffect);
        } else if (selectedTool === "implant") {
          const impId = procedure.implantId || Object.keys(reg.implants)[0];
          mountImplantOnly(impId);
          const msg = `Implante Volia (${reg.implants[impId]?.name ?? impId}) posicionado sobre el hueso.`;
          setSurgeryFeedback({ kind: "ok", text: msg });
          showToast("ok", toolMeta.shortName, msg);
        } else if (selectedTool === "drill") {
          scene.current?.addDrillMarker?.(point, dir);
          setSurgeryFeedback({ kind: "ok", text: "Túnel óseo labrado coaxial a través de guía de broca." });
          showToast("ok", "Túnel perforado", toolMeta.biomechanicalEffect);
        } else if (selectedTool === "depth-gauge") {
          const estMm = 14 + (Math.round(Math.abs(point[0] * 3 + point[1] * 2)) % 24);
          const readout = `Lectura libre: ${estMm} mm bicortical`;
          setSurgeryReadouts((prev) => [readout, ...prev.slice(0, 3)]);
          setSurgeryFeedback({ kind: "ok", text: "Medidor de profundidad enganchado en cortical opuesta.", readout });
          showToast("ok", `${estMm} mm medidos`, toolMeta.biomechanicalEffect);
        } else if (selectedTool === "screwdriver") {
          setSurgeryFeedback({ kind: "ok", text: "Tornillo bloqueado con limitador dinamométrico." });
          showToast("ok", toolMeta.shortName, toolMeta.biomechanicalEffect);
        } else if (selectedTool === "caliper") {
          setSurgeryFeedback({ kind: "ok", text: "Foco / canal preparado y medido para el implante." });
          showToast("ok", toolMeta.shortName, toolMeta.biomechanicalEffect);
        } else if (selectedTool === "carm") {
          const nextMode = renderMode === "fluoroscopia" ? "anatomico" : "fluoroscopia";
          setRenderMode(nextMode);
          const msg = nextMode === "fluoroscopia" ? "Arco en C activado (Fluoroscopia)." : "Arco en C desactivado (Vista anatómica).";
          setSurgeryFeedback({ kind: "ok", text: msg });
          showToast("ok", "Arco en C", msg);
        }
        return;
      }

      if (!surgeryStarted || !currentSurgeryStep) return;
      if (!selectedTool) {
        const msg = `Primero toma «${SURGICAL_TOOLS[currentSurgeryStep.toolId].shortName}» de la bandeja quirúrgica.`;
        scene.current?.playTapRipple?.(point, "warn");
        haptic([35, 25, 35]);
        playSurgicalSound("warn", soundEnabled);
        setSurgeryFeedback({ kind: "warn", text: msg });
        showToast("warn", "Falta seleccionar herramienta", msg);
        return;
      }
      if (selectedTool !== currentSurgeryStep.toolId) {
        const msg = `Tienes «${SURGICAL_TOOLS[selectedTool].shortName}». Para el paso ${currentSurgeryStep.stepNumber} necesitas «${SURGICAL_TOOLS[currentSurgeryStep.toolId].name}».`;
        setSurgeryMistakes((m) => m + 1);
        scene.current?.playTapRipple?.(point, "warn");
        haptic([35, 25, 35]);
        playSurgicalSound("warn", soundEnabled);
        setSurgeryFeedback({ kind: "warn", text: msg });
        showToast("warn", "Otro instrumento requerido", msg);
        return;
      }
      const dist = Math.hypot(
        point[0] - currentSurgeryStep.targetPos[0],
        point[1] - currentSurgeryStep.targetPos[1],
        point[2] - currentSurgeryStep.targetPos[2],
      );
      if (tappedZone !== "beacon-target" && currentSurgeryStep.toolId !== "carm" && dist > 5.0) {
        const msg = `Apunta cerca del marcador verde cian sobre el hueso para ejecutar: ${currentSurgeryStep.title}.`;
        setSurgeryMistakes((m) => m + 1);
        scene.current?.playTapRipple?.(point, "warn");
        haptic([35, 25, 35]);
        playSurgicalSound("warn", soundEnabled);
        setSurgeryFeedback({ kind: "warn", text: msg });
        showToast("warn", "Toca el marcador luminoso", msg);
        return;
      }
      completeGuidedStep(currentSurgeryStep, point);
    };
  });

  return (
    <div className="atlas">
      <div className="atlas-hero">
        <div className="atlas-hero-copy">
          <span className="atlas-badge">Volia Labs · Simulador y portafolio educativo</span>
          <strong>Laboratorio de osteosíntesis y portafolio Volia</strong>
          <p>{reg.intro}</p>
          <div className="atlas-learning-progress" aria-live="polite">
            <span>Instrumentos: <b>{usedTools.size}/8</b></span>
            <span>Cirugías 3D: <b>{totalCompletedSurgeries}/{ATLAS_REGIONS.length}</b></span>
            <span>Labs completados: <b>{totalCompletedLabs}/{OSTEO_LABS.length}</b></span>
            <span>Lecciones ({reg.label}): <b>{completedLessons.size}/{reg.lessons.length}</b> ({lessonPercent}%)</span>
            <span>Mejor quiz: <b>{regionProgress.bestQuiz === null ? "Sin completar" : `${regionProgress.bestQuiz}%`}</b></span>
          </div>
        </div>
        <div className="atlas-hero-media">
          {/* eslint-disable-next-line @next/next/no-img-element -- compatible con Next.js y build estático Vite */}
          <img src="/atlas/hero-osteosintesis.webp" alt="Ilustración de osteosíntesis anatómica con placas y clavos quirúrgicos" decoding="async" fetchPriority="high" />
        </div>
      </div>

      <div className="atlas-intro">
        <div className="atlas-regions" role="group" aria-label="Región anatómica del simulador">
          {ATLAS_REGIONS.map((r) => (
            <button key={r.id} type="button" className={r.id === regionId ? "active" : ""} aria-pressed={r.id === regionId} onClick={() => changeRegion(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
        <small>{publicMode ? "Material de formación de Volia S.A.S." : "Material interno de formación."} Pendiente de revisión por un traumatólogo; no reemplaza el criterio clínico.</small>
      </div>

      <div className="atlas-stage">
        <div className="atlas-viewer-col">
        <div className={`atlas-viewer ${fullscreen ? "fullscreen" : ""}${(selectedTool || measureMode) && status === "ready" ? " tool-armed" : ""}`}>
          <div className="atlas-canvas" ref={holder} aria-label={reg.modelLabel} role="img" />
          {renderMode === "fluoroscopia" && status === "ready" && (
            <div className="atlas-carm-overlay" aria-hidden="true">
              <span>ARCO EN C · FLUOROSCOPIA</span>
            </div>
          )}
          {showLabels && status === "ready" && (
            <div className="atlas-3d-pins" aria-label="Etiquetas anatómicas 3D">
              {regionLandmarks.map((pin) => (
                <button
                  key={pin.id}
                  type="button"
                  className={`atlas-3d-pin${zone === pin.zoneId ? " active" : ""}`}
                  ref={(el) => {
                    if (el) pinElsRef.current.set(pin.id, el);
                    else pinElsRef.current.delete(pin.id);
                  }}
                  onClick={() => selectPart(pin.zoneId)}
                >
                  {pin.label}
                </button>
              ))}
            </div>
          )}
          {selectedTool && !measureMode && status === "ready" && (
            <div className="atlas-tool-pill" role="status">
              <SurgicalToolIcon toolId={selectedTool} className="atlas-pill-ico" />
              <span>En mano: <b>{SURGICAL_TOOLS[selectedTool].shortName}</b> · toca el hueso</span>
              <button type="button" onClick={() => selectTool(null)}>Soltar</button>
            </div>
          )}
          {measureMode && status === "ready" && (
            <div className="atlas-measure-hud" role="status">
              <span>
                {measuredDistanceMm
                  ? <>Medición 3D: <b>{measuredDistanceMm} mm</b></>
                  : measurePoints.length === 1
                    ? "Punto A marcado · toca Punto B"
                    : "Regla 3D · toca Punto A en el hueso"}
              </span>
              {measurePoints.length > 0 && (
                <button type="button" onClick={clearMeasure}>Limpiar</button>
              )}
              <button type="button" onClick={toggleMeasureMode}>Cerrar</button>
            </div>
          )}
          {canvasToast && status === "ready" && (
            <div className={`atlas-canvas-toast ${canvasToast.kind}`} role="status">
              <strong>{canvasToast.title}</strong>
              <span>{canvasToast.detail}</span>
            </div>
          )}
          {status === "loading" && <div className="atlas-overlay">Cargando el modelo 3D…</div>}
          {status === "error" && <div className="atlas-overlay">Este dispositivo no pudo mostrar el modelo 3D. El simulador teórico, el portafolio y las lecciones siguen disponibles.</div>}

          <div className="atlas-views" role="group" aria-label="Vistas y herramientas de laboratorio">
            {reg.views.map((v) => (
              <button key={v.id} type="button" className={view === v.id ? "active" : ""} onClick={() => goView(v.id)}>{v.label}</button>
            ))}
            <span className="atlas-view-sep" aria-hidden="true" />
            <button
              type="button"
              className={`atlas-tool-xray ${renderMode === "fluoroscopia" ? "active" : ""}`}
              aria-pressed={renderMode === "fluoroscopia"}
              onClick={() => setRenderMode((m) => m === "anatomico" ? "fluoroscopia" : "anatomico")}
              title="Alternar vista de Rayos X / arco en C para ver tornillos y clavos internos"
            >
              {renderMode === "fluoroscopia" ? "Rayos X: ON" : "Rayos X"}
            </button>
            <button
              type="button"
              className={boneTranslucent ? "active" : ""}
              aria-pressed={boneTranslucent}
              onClick={() => setBoneTranslucent((v) => !v)}
              title="Hacer el hueso semitransparente"
            >
              Hueso translúcido
            </button>
            <button
              type="button"
              className={autoRotate ? "active" : ""}
              aria-pressed={autoRotate}
              onClick={() => setAutoRotate((v) => !v)}
              title="Rotación continua 360°"
            >
              {autoRotate ? "Giro: ON" : "Girar 360°"}
            </button>
            <button
              type="button"
              className={showRisks ? "active" : ""}
              aria-pressed={showRisks}
              onClick={() => setShowRisks((v) => !v)}
              title="Mostrar nervios, arterias y tendones cercanos en riesgo"
            >
              Nervios / Vasos
            </button>
            <button
              type="button"
              className={measureMode ? "active" : ""}
              aria-pressed={measureMode}
              onClick={toggleMeasureMode}
              title="Medir distancia 3D entre dos puntos en milímetros"
            >
              {measureMode ? "Regla: ON" : "Medir 3D"}
            </button>
            <button
              type="button"
              className={clipEnabled ? "active" : ""}
              aria-pressed={clipEnabled}
              onClick={() => setClipEnabled((v) => !v)}
              title="Abrir corte coronal para ver clavos y tornillos dentro del hueso"
            >
              Corte 3D
            </button>
            <button
              type="button"
              className={showLabels ? "active" : ""}
              aria-pressed={showLabels}
              onClick={() => setShowLabels((v) => !v)}
              title="Mostrar etiquetas anatómicas flotantes en 3D"
            >
              Etiquetas 3D
            </button>
            <button
              type="button"
              onClick={capturePhoto}
              title="Exportar captura clínica PNG del modelo 3D"
            >
              Foto 3D
            </button>
            <button
              type="button"
              className={soundEnabled ? "active" : ""}
              aria-pressed={soundEnabled}
              onClick={toggleSound}
              title="Activar o silenciar efectos de sonido quirúrgicos"
            >
              {soundEnabled ? "Sonido: ON" : "Silencio"}
            </button>
            <button
              type="button"
              className={cameraLocked ? "active" : ""}
              aria-pressed={cameraLocked}
              onClick={() => setCameraLocked((v) => !v)}
              title="Fijar rotación para tocar el hueso con precisión táctil"
            >
              {cameraLocked ? "Cámara fija" : "Fijar cámara"}
            </button>
            <button type="button" onClick={() => scene.current?.resetView()} title="Centrar cámara en la vista actual">
              Centrar
            </button>
            <button
              type="button"
              className={fullscreen ? "active" : ""}
              aria-pressed={fullscreen}
              onClick={() => setFullscreen((v) => !v)}
              title="Ampliar visor 3D a pantalla completa"
            >
              {fullscreen ? "Salir" : "Ampliar"}
            </button>
          </div>

          {clipEnabled && status === "ready" && (
            <div className="atlas-clip-bar">
              <label htmlFor="atlas-clip-slider">
                <span>{clipRange.label}</span>
                <b>{clipPct}%</b>
              </label>
              <input
                id="atlas-clip-slider"
                type="range"
                min={5}
                max={100}
                step={1}
                value={clipPct}
                onChange={(e) => setClipPct(Number(e.target.value))}
              />
            </div>
          )}

          {fracture !== "none" && status === "ready" && (
            <div className="atlas-reduction-bar">
              <label htmlFor="atlas-reduction-slider">
                <span>Reducción anatómica</span>
                <b>{reductionPct}%</b>
              </label>
              <input
                id="atlas-reduction-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={reductionPct}
                onChange={(e) => updateReductionPct(Number(e.target.value))}
              />
            </div>
          )}

          {status === "ready" && !zone && (
            <div className={`atlas-hint ${fracture !== "none" ? "above-bar" : ""}`}>
              Arrastre para girar · pellizque para acercar · toque una zona para estudiarla
            </div>
          )}
          {info && <div className={`atlas-hint on ${fracture !== "none" ? "above-bar" : ""}`}>{info.name}</div>}
        </div>

        {tab === "quirofano" && (
          <InstrumentTray
            selectedTool={selectedTool}
            expectedTool={surgeryStarted && currentSurgeryStep ? currentSurgeryStep.toolId : undefined}
            usedTools={usedTools}
            onSelectTool={selectTool}
            mode={surgeryMode}
            disabled={status !== "ready"}
          />
        )}
        </div>

        <aside className="atlas-panel">
          <div className="atlas-tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>

          {tab === "quirofano" && (
            <div className="atlas-body">
              <article className="atlas-card">
                <div className="atlas-card-head">
                  <h3>Quirófano interactivo · {reg.label}</h3>
                  <div className="atlas-actions">
                    {regionSurgeryDone && <span className="atlas-lesson-done">Cirugía completada</span>}
                    <button
                      type="button"
                      className={showGuide ? "active" : ""}
                      aria-expanded={showGuide}
                      onClick={() => setShowGuide((v) => !v)}
                    >
                      {showGuide ? "Ocultar guía" : "¿Cómo funciona?"}
                    </button>
                  </div>
                </div>
                <p>{procedure.title}</p>
                <small>{procedure.indication}</small>
                <div className="atlas-bone-quality" role="group" aria-label="Calidad ósea del paciente">
                  <span>Calidad ósea:</span>
                  {(["normal", "osteoporotic"] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      className={boneQuality === q ? "active" : ""}
                      aria-pressed={boneQuality === q}
                      onClick={() => setBoneQuality(q)}
                    >
                      {BONE_QUALITY_INFO[q].label}
                    </button>
                  ))}
                </div>
                <div className={`atlas-osteo-alert ${boneQuality}`}>
                  <strong>{qualityMeta.cortexSummary}</strong>
                  <small>{qualityMeta.voliaGuidance} · {qualityMeta.alert}</small>
                </div>
                <div className="atlas-submode-bar" role="group" aria-label="Modo de práctica quirúrgica">
                  <button
                    type="button"
                    className={surgeryMode === "guided" ? "active" : ""}
                    onClick={() => { setSurgeryMode("guided"); setSurgeryFeedback(null); }}
                  >
                    Cirugía guiada (6 pasos)
                  </button>
                  <button
                    type="button"
                    className={surgeryMode === "free" ? "active" : ""}
                    onClick={() => { setSurgeryMode("free"); setSurgeryFeedback({ kind: "info", text: "Modo libre activo: elige cualquier instrumento en la bandeja y úsalo sobre el hueso 3D." }); }}
                  >
                    Práctica libre de instrumental
                  </button>
                </div>
              </article>

              {showRisks && (
                <article className="atlas-card atlas-risk-legend">
                  <div className="atlas-card-head">
                    <h3>Estructuras en riesgo · {reg.label}</h3>
                    <button type="button" onClick={() => setShowRisks(false)}>Ocultar</button>
                  </div>
                  <ul>
                    {regionRisks.map((rk) => (
                      <li key={rk.id}>
                        <span className={`atlas-risk-dot ${rk.kind}`} aria-hidden="true" />
                        <div>
                          <strong>{rk.name}</strong>
                          <small>{rk.warning}</small>
                        </div>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {showGuide && (
                <article className="atlas-card atlas-guide-card">
                  <h3>Cómo usar el simulador táctil</h3>
                  <ol className="atlas-guide-list">
                    {SIMULATOR_GUIDE_STEPS.map((g) => (
                      <li key={g.number}>
                        <span className="atlas-step-num">{g.number}</span>
                        <div>
                          <strong>{g.title}</strong>
                          <small>{g.detail}</small>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="atlas-lab-nav">
                    <button type="button" className="active" onClick={() => { setShowGuide(false); startGuidedSurgery(); }}>
                      Iniciar cirugía guiada
                    </button>
                    <button type="button" onClick={() => { setShowGuide(false); setSurgeryMode("free"); selectTool("clamp"); }}>
                      Probar los 8 instrumentos
                    </button>
                  </div>
                </article>
              )}

              {surgeryFeedback && (
                <article className={`atlas-card atlas-feedback ${surgeryFeedback.kind}`} aria-live="polite">
                  <p>{surgeryFeedback.text}</p>
                  {surgeryFeedback.readout && (
                    <div className="atlas-readout">
                      <span>Medición intraoperatoria:</span>
                      <b>{surgeryFeedback.readout}</b>
                    </div>
                  )}
                </article>
              )}

              {surgeryMode === "guided" ? (
                !surgeryStarted ? (
                  <article className="atlas-card">
                    <h3>Secuencia quirúrgica ({procedure.steps.length} pasos)</h3>
                    <p>Inicia el caso quirúrgico en 3D para cargar la fractura desplazada, seguir los marcadores luminosos y utilizar el instrumental real paso a paso.</p>
                    <ol className="atlas-surgery-steps">
                      {procedure.steps.map((s) => (
                        <li key={s.id}>
                          <span className="atlas-step-num">{s.stepNumber}</span>
                          <div>
                            <strong>{s.title}</strong>
                            <small>{SURGICAL_TOOLS[s.toolId].shortName}</small>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <div className="atlas-lab-nav">
                      <button type="button" className="active" onClick={startGuidedSurgery}>
                        {regionSurgeryDone ? "Repetir cirugía 3D" : "Iniciar cirugía 3D"}
                      </button>
                    </div>
                  </article>
                ) : currentSurgeryStep ? (
                  <article className="atlas-card">
                    <div className="atlas-card-head">
                      <span className="atlas-step-pill">Paso {currentSurgeryStep.stepNumber} de {procedure.steps.length}</span>
                      <button type="button" onClick={startGuidedSurgery}>Reiniciar</button>
                    </div>
                    <h3>{currentSurgeryStep.title}</h3>
                    <p>{currentSurgeryStep.instruction}</p>
                    <div className="atlas-surgery-tool-req">
                      <SurgicalToolIcon toolId={currentSurgeryStep.toolId} className="atlas-req-ico" />
                      <div>
                        <strong>Instrumento requerido: {SURGICAL_TOOLS[currentSurgeryStep.toolId].name}</strong>
                        <small>{currentSurgeryStep.clinicalPearl}</small>
                      </div>
                    </div>
                    {surgeryReadouts.length > 0 && (
                      <div className="atlas-readout-list">
                        {surgeryReadouts.map((r) => <span key={r} className="atlas-readout">{r}</span>)}
                      </div>
                    )}
                    <div className="atlas-lab-nav">
                      <button
                        type="button"
                        onClick={() => selectTool(currentSurgeryStep.toolId)}
                        className={selectedTool === currentSurgeryStep.toolId ? "active" : ""}
                      >
                        {selectedTool === currentSurgeryStep.toolId ? "Instrumento listo" : `Tomar ${SURGICAL_TOOLS[currentSurgeryStep.toolId].shortName}`}
                      </button>
                      <button
                        type="button"
                        className="active"
                        onClick={() => completeGuidedStep(currentSurgeryStep, currentSurgeryStep.targetPos)}
                      >
                        Aplicar en marcador 3D
                      </button>
                    </div>
                  </article>
                ) : (
                  <article className="atlas-card atlas-score-card">
                    <h3>¡Cirugía 3D finalizada!</h3>
                    <p>Completaste los 6 pasos de {procedure.title} en {reg.label}.</p>
                    {surgeryScore && (
                      <div className="atlas-score-grid">
                        <div><span>Desempeño</span><b>{surgeryScore.rank}</b></div>
                        <div><span>Precisión</span><b>{surgeryScore.pct}%</b></div>
                        <div><span>Tiempo</span><b>{surgeryScore.seconds} s</b></div>
                        <div><span>Desaciertos</span><b>{surgeryScore.mistakes}</b></div>
                      </div>
                    )}
                    {surgeryReadouts.length > 0 && (
                      <div className="atlas-readout-list">
                        {surgeryReadouts.map((r) => <span key={r} className="atlas-readout">{r}</span>)}
                      </div>
                    )}
                    <div className="atlas-lab-nav">
                      <button type="button" onClick={() => setRenderMode((m) => m === "fluoroscopia" ? "anatomico" : "fluoroscopia")}>
                        {renderMode === "fluoroscopia" ? "Ver anatómico" : "Ver control Rayos X"}
                      </button>
                      <button type="button" onClick={copyClinicalReport}>
                        Copiar reporte clínico
                      </button>
                      <button type="button" className="active" onClick={startGuidedSurgery}>Repetir cirugía 3D</button>
                    </div>
                  </article>
                )
              ) : (
                <article className="atlas-card">
                  <h3>Práctica libre de instrumental</h3>
                  <p>Selecciona cualquier herramienta en la bandeja inferior y toca el hueso para ver su acción 3D y biomecánica sin restricciones de secuencia.</p>
                  {surgeryReadouts.length > 0 && (
                    <div className="atlas-readout-list">
                      {surgeryReadouts.map((r) => <span key={r} className="atlas-readout">{r}</span>)}
                    </div>
                  )}
                  <div className="atlas-lab-nav">
                    <button type="button" onClick={() => pickFracture(procedure.fractureId)}>
                      Cargar fractura ({procedure.fractureId.toUpperCase()})
                    </button>
                    <button type="button" onClick={() => { setShown(new Set()); scene.current?.setImplants(new Set()); scene.current?.setTempWire?.(null); scene.current?.clearDrillMarkers?.(); }}>
                      Limpiar implantes
                    </button>
                  </div>
                </article>
              )}
            </div>
          )}

          {tab === "simulador" && (
            <div className="atlas-body">
              {!activeLab ? (
                <>
                  <article className="atlas-card">
                    <h3>Casos guiados · {reg.label}</h3>
                    <p>Practique paso a paso en el visor 3D: clasifique la fractura AO/OTA, ejecute la reducción continua, seleccione el implante correcto y verifique las zonas de riesgo con Rayos X.</p>
                  </article>
                  {regionLabs.map((lab) => {
                    const done = completedLabs.has(lab.id);
                    return (
                      <article className="atlas-card atlas-lab-card" key={lab.id}>
                        <div className="atlas-card-head">
                          <div>
                            <span className={`atlas-diff ${lab.difficulty.toLowerCase()}`}>{lab.difficulty}</span>
                            {done && <span className="atlas-lesson-done">Lab completado</span>}
                          </div>
                          <button type="button" className="active" onClick={() => startLab(lab)}>
                            {done ? "Repetir caso" : "Iniciar caso 3D"}
                          </button>
                        </div>
                        <h3>{lab.title}</h3>
                        <p>{lab.patientBrief}</p>
                        <small>{lab.voliaLink.systemNote}</small>
                      </article>
                    );
                  })}
                  <details className="atlas-card">
                    <summary>Ver todos los casos del simulador ({OSTEO_LABS.length} en {ATLAS_REGIONS.length} regiones)</summary>
                    <ul className="atlas-lab-all">
                      {OSTEO_LABS.map((lab) => {
                        const r = atlasRegion(lab.regionId);
                        const done = (learningProgress[lab.regionId]?.labs ?? []).includes(lab.id);
                        return (
                          <li key={lab.id}>
                            <div>
                              <b>{r.label}</b> · {lab.title}
                              {done && <small> (Completado)</small>}
                            </div>
                            <button type="button" onClick={() => startLab(lab)}>Abrir</button>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                </>
              ) : (
                <article className="atlas-card atlas-lab-runner">
                  <div className="atlas-card-head">
                    <span className={`atlas-diff ${activeLab.difficulty.toLowerCase()}`}>Paso {Math.min(labStep, 4)} de 4 · {activeLab.difficulty}</span>
                    <button type="button" className="ghost" onClick={() => setActiveLabId(null)}>Volver a casos</button>
                  </div>
                  <h3>{activeLab.title}</h3>
                  <p>{activeLab.patientBrief}</p>

                  {labStep === 1 && (
                    <div className="atlas-lab-step">
                      <h4>1. Diagnóstico y patrón AO/OTA</h4>
                      <p>{activeLab.step1Diagnosis.prompt}</p>
                      <div className="atlas-options">
                        {activeLab.step1Diagnosis.options.map((opt, idx) => {
                          const answered = labStep1Answer !== null;
                          const cls = !answered ? "" : idx === activeLab.step1Diagnosis.answer ? "right" : idx === labStep1Answer ? "wrong" : "";
                          return (
                            <button key={opt} type="button" className={cls} disabled={answered} onClick={() => setLabStep1Answer(idx)}>{opt}</button>
                          );
                        })}
                      </div>
                      {labStep1Answer !== null && (
                        <>
                          <p className="atlas-why">{activeLab.step1Diagnosis.feedback}</p>
                          <div className="atlas-actions">
                            <button type="button" className="active" onClick={() => setLabStep(2)}>Continuar a reducción 3D</button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {labStep === 2 && (
                    <div className="atlas-lab-step">
                      <h4>2. Reducción anatómica en vivo</h4>
                      <p>{activeLab.step2ReductionTarget.targetText}</p>
                      <div className="atlas-lab-meter">
                        <div className="atlas-lab-meter-head">
                          <span>{activeLab.step2ReductionTarget.metricName}</span>
                          <b>{reductionPct}%</b>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={reductionPct}
                          aria-label="Control de reducción del caso"
                          onChange={(e) => updateReductionPct(Number(e.target.value))}
                        />
                        <p className={reductionPct >= activeLab.step2ReductionTarget.minPct ? "atlas-why" : "atlas-watch"}>
                          {reductionPct >= activeLab.step2ReductionTarget.minPct
                            ? activeLab.step2ReductionTarget.reducedReadout
                            : activeLab.step2ReductionTarget.displacedReadout}
                        </p>
                      </div>
                      <div className="atlas-actions">
                        <button type="button" onClick={() => updateReductionPct(100)}>Completar reducción (100 %)</button>
                        <button
                          type="button"
                          className="active"
                          disabled={reductionPct < activeLab.step2ReductionTarget.minPct}
                          onClick={() => { updateReductionPct(100); setLabStep(3); }}
                        >
                          Elegir implante
                        </button>
                      </div>
                    </div>
                  )}

                  {labStep === 3 && (
                    <div className="atlas-lab-step">
                      <h4>3. Selección y montaje del implante</h4>
                      <p>{activeLab.step3ImplantChoice.prompt}</p>
                      <div className="atlas-options">
                        {activeLab.step3ImplantChoice.options.map((opt) => {
                          const chosen = labStep3Choice === opt.implantId;
                          const isRight = opt.implantId === activeLab.step3ImplantChoice.correctImplantId;
                          const cls = labStep3Choice === null ? "" : isRight ? "right" : chosen ? "wrong" : "";
                          return (
                            <button
                              key={opt.implantId}
                              type="button"
                              className={cls}
                              onClick={() => {
                                setLabStep3Choice(opt.implantId);
                                mountImplantOnly(opt.implantId);
                              }}
                            >
                              <b>{opt.label}</b>
                            </button>
                          );
                        })}
                      </div>
                      {labStep3Choice && (
                        <>
                          <p className="atlas-why">
                            {activeLab.step3ImplantChoice.options.find((o) => o.implantId === labStep3Choice)?.rationale}
                          </p>
                          <div className="atlas-actions">
                            <button type="button" onClick={() => setRenderMode((m) => m === "anatomico" ? "fluoroscopia" : "anatomico")}>
                              {renderMode === "fluoroscopia" ? "Volver a vista anatómica" : "Comprobar en Rayos X"}
                            </button>
                            {labStep3Choice === activeLab.step3ImplantChoice.correctImplantId && (
                              <button type="button" className="active" onClick={() => setLabStep(4)}>Verificación final</button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {labStep === 4 && (
                    <div className="atlas-lab-step">
                      <h4>4. Control de seguridad y soporte Volia</h4>
                      <p>{activeLab.step4SafetyCheck.prompt}</p>
                      <div className="atlas-options">
                        {activeLab.step4SafetyCheck.options.map((opt, idx) => {
                          const answered = labStep4Answer !== null;
                          const cls = !answered ? "" : idx === activeLab.step4SafetyCheck.answer ? "right" : idx === labStep4Answer ? "wrong" : "";
                          return (
                            <button key={opt} type="button" className={cls} disabled={answered} onClick={() => setLabStep4Answer(idx)}>{opt}</button>
                          );
                        })}
                      </div>
                      {labStep4Answer !== null && (
                        <>
                          <p className="atlas-why">{activeLab.step4SafetyCheck.feedback}</p>
                          <div className="atlas-actions">
                            <button type="button" className="active" onClick={() => { markLabComplete(activeLab); setLabStep(5); }}>
                              Finalizar caso
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {labStep === 5 && (
                    <div className="atlas-lab-step">
                      <span className="atlas-lesson-done">Caso completado</span>
                      <h4>Resumen quirúrgico y comercial Volia</h4>
                      <p>{activeLab.voliaLink.systemNote}</p>
                      <p><small>Código de referencia HECAM: <b>{activeLab.voliaLink.hecamCode}</b></small></p>
                      <div className="atlas-actions">
                        <button type="button" className="active" onClick={() => openRegionFromPortfolio(undefined, activeLab.voliaLink.family)}>
                          Ver familia en el catálogo
                        </button>
                        <button type="button" onClick={() => setActiveLabId(null)}>Otro caso</button>
                      </div>
                    </div>
                  )}
                </article>
              )}
            </div>
          )}

          {tab === "explorar" && (
            <div className="atlas-body">
              {info ? (
                <article className="atlas-card">
                  <h3>{info.name}</h3>
                  <p>{info.summary}</p>
                  <ul>{info.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  {info.watch && <p className="atlas-watch"><b>Qué vigilar.</b> {info.watch}</p>}
                  <div className="atlas-actions">
                    {info.implant && reg.implants[info.implant] && <button type="button" onClick={() => setTab("implantes")}>Ver el implante: {reg.implants[info.implant].name}</button>}
                    <button type="button" className="ghost" onClick={() => setZone(null)}>Quitar selección</button>
                  </div>
                </article>
              ) : (
                <article className="atlas-card">
                  <h3>Elija una parte</h3>
                  <p>Toque el hueso en el modelo o elija una zona de la lista. Use el botón <b>Rayos X</b> arriba del visor para ver la cortical y los implantes por dentro.</p>
                </article>
              )}
              <div className="atlas-parts" role="group" aria-label="Partes del hueso">
                {reg.partButtons.map((z) => (
                  <button key={z} type="button" className={zone === z ? "active" : ""} onClick={() => selectPart(z)}>{reg.zones[z].name.replace(/ \(.*\)$/, "")}</button>
                ))}
              </div>
              <OsteoDiagram regionId={regionId} />
              <table className="atlas-table">
                <caption>{reg.measuresCaption}</caption>
                <tbody>
                  {reg.measures.map((m) => (
                    <tr key={m.name}><th scope="row">{m.name}<small>{m.note}</small></th><td>{m.normal}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "fracturas" && (
            <div className="atlas-body">
              <div className="atlas-choice" role="group" aria-label="Patrón de fractura">
                {reg.patternOrder.map((id) => (
                  <button key={id} type="button" className={fracture === id ? "active" : ""} onClick={() => pickFracture(id)}>
                    <b>{reg.patterns[id].ao}</b>
                    <span>{reg.patterns[id].name}</span>
                  </button>
                ))}
              </div>
              <article className="atlas-card">
                <h3>{pattern.name}</h3>
                {pattern.classic && <p className="atlas-classic">{pattern.classic}</p>}
                <p>{pattern.summary}</p>
                {fracture !== "none" && (
                  <>
                    <div className="atlas-switch" role="group" aria-label="Estado de la fractura">
                      <button type="button" className={!reduced ? "active" : ""} onClick={() => updateReductionPct(0)}>Desplazada</button>
                      <button type="button" className={reduced ? "active" : ""} onClick={() => updateReductionPct(100)}>Reducida</button>
                    </div>
                    <div className="atlas-lab-meter">
                      <div className="atlas-lab-meter-head">
                        <span>Reducción continua</span>
                        <b>{reductionPct}%</b>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={reductionPct}
                        aria-label="Porcentaje de reducción"
                        onChange={(e) => updateReductionPct(Number(e.target.value))}
                      />
                    </div>
                    <h4>Qué mirar en la radiografía</h4>
                    <ul>{pattern.lookFor.map((p) => <li key={p}>{p}</li>)}</ul>
                    <p><b>Estabilidad.</b> {pattern.stability}</p>
                    <p><b>Opciones habituales.</b> {pattern.why}</p>
                    <div className="atlas-actions">
                      {pattern.usual.map((id) => (
                        <button key={id} type="button" className={shown.has(id) ? "active" : ""} onClick={() => toggleImplant(id)}>
                          {shown.has(id) ? "Ocultar" : "Mostrar"} {reg.implants[id].name.toLowerCase()}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </article>
            </div>
          )}

          {tab === "implantes" && (
            <div className="atlas-body">
              {hecamError && <p className="atlas-watch">{hecamError}</p>}
              {Object.keys(reg.implants).map((id) => {
                const imp = reg.implants[id];
                return (
                  <article className="atlas-card" key={id}>
                    <div className="atlas-card-head">
                      <h3>{imp.name}</h3>
                      <button type="button" className={shown.has(id) ? "active" : ""} onClick={() => toggleImplant(id)} aria-pressed={shown.has(id)}>
                        {shown.has(id) ? "En el modelo" : "Mostrar en el modelo"}
                      </button>
                    </div>
                    <p>{imp.tagline}</p>
                    <details>
                      <summary>Cuándo se usa</summary>
                      <ul>{imp.indications.map((p) => <li key={p}>{p}</li>)}</ul>
                    </details>
                    <details>
                      <summary>Técnica en pocas líneas</summary>
                      <ol>{imp.technique.map((p) => <li key={p}>{p}</li>)}</ol>
                    </details>
                    <details>
                      <summary>Complicaciones</summary>
                      <ul>{imp.complications.map((p) => <li key={p}>{p}</li>)}</ul>
                    </details>
                    <table className="atlas-table prices">
                      <caption>{publicMode ? "Ítems en el HECAM 2026" : "Precios de referencia en el HECAM 2026"}</caption>
                      <thead><tr><th>Ítem</th>{!publicMode && <><th>Referencial</th><th>Adjudicado</th><th>Programado</th></>}</tr></thead>
                      <tbody>
                        {imp.hecam.map((h) => {
                          const row = byCode.get(h.code);
                          return (
                            <tr key={h.code}>
                              <th scope="row"><b>{h.code}</b> {h.role}{row && <small>{row.n}</small>}</th>
                              {!publicMode && <>
                                <td>{hecam ? usd(row?.pur) : "…"}</td>
                                <td>{hecam ? usd(row?.pua) : "…"}</td>
                                <td>{hecam ? qty(row?.q) : "…"}</td>
                              </>}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </article>
                );
              })}
              <p className="atlas-note">{publicMode
                ? "Los códigos y nombres son los de la programación 2026 del hospital (HECAM). Para disponibilidad y fichas consulte con Volia."
                : "Los precios son los públicos del hospital, no el precio de venta de Volia. Para cotizar un caso real use el cotizador."}</p>
              {onOpenQuote && <div className="atlas-actions"><button type="button" onClick={onOpenQuote}>Ir al cotizador</button></div>}
            </div>
          )}

          {tab === "principios" && (
            <div className="atlas-body">
              <article className="atlas-card atlas-flashcard">
                <div className="atlas-card-head">
                  <span className="atlas-diff">{TRAINING_FLASHCARDS[cardIndex].tag}</span>
                  <small>Tarjeta {cardIndex + 1} de {TRAINING_FLASHCARDS.length}</small>
                </div>
                <h3>{TRAINING_FLASHCARDS[cardIndex].q}</h3>
                {cardFlipped && <p className="atlas-why">{TRAINING_FLASHCARDS[cardIndex].a}</p>}
                <div className="atlas-actions">
                  <button type="button" className="active" onClick={() => setCardFlipped((f) => !f)}>
                    {cardFlipped ? "Ocultar respuesta" : "Ver respuesta"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardFlipped(false);
                      setCardIndex((i) => (i - 1 + TRAINING_FLASHCARDS.length) % TRAINING_FLASHCARDS.length);
                    }}
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardFlipped(false);
                      setCardIndex((i) => (i + 1) % TRAINING_FLASHCARDS.length);
                    }}
                  >
                    Siguiente
                  </button>
                </div>
              </article>

              <article className="atlas-card">
                <h3>Principios AO, biomecánica e instrumental Volia</h3>
                <p>Guía transversal válida para cualquier hueso: cómo funciona la estabilidad, qué hace cada placa o tornillo y qué broca e instrumental corresponde a cada diámetro.</p>
              </article>

              {STABILITY_CONCEPTS.map((st) => (
                <article className="atlas-card" key={st.id}>
                  <h3>{st.name}</h3>
                  <p><b>Curación:</b> {st.healing}</p>
                  <p><b>Micromovimiento:</b> {st.gapMotion}</p>
                  <p><b>Implantes típicos:</b> {st.implants}</p>
                  <p className="atlas-why">{st.when}</p>
                </article>
              ))}

              <article className="atlas-card">
                <h3>Cuatro funciones mecánicas de una placa</h3>
                {PLATE_FUNCTIONS.map((pf) => (
                  <details key={pf.id}>
                    <summary>{pf.name}</summary>
                    <p>{pf.principle}</p>
                    <p><small><b>Ejemplo:</b> {pf.example}</small></p>
                  </details>
                ))}
              </article>

              <article className="atlas-card">
                <h3>Tipos de tornillos quirúrgicos</h3>
                {SCREW_TYPES.map((sc) => (
                  <details key={sc.id}>
                    <summary>{sc.name}</summary>
                    <p><b>Diseño:</b> {sc.thread}</p>
                    <p><b>Uso:</b> {sc.purpose}</p>
                  </details>
                ))}
              </article>

              <article className="atlas-card">
                <h3>Guía de diámetros, brocas y cajas Volia</h3>
                <table className="atlas-table">
                  <caption>Compatibilidad rápida por sistema</caption>
                  <thead>
                    <tr>
                      <th>Sistema / Broca</th>
                      <th>Anatomía e implante</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DIAMETER_GUIDE.map((d) => (
                      <tr key={d.diameter}>
                        <th scope="row">
                          <b>{d.diameter}</b>
                          <small>{d.drillBit}</small>
                        </th>
                        <td>
                          {d.anatomy} <small>{d.typicalPlates} · {d.compatibilityRule}</small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </article>
            </div>
          )}

          {tab === "portafolio" && (
            <div className="atlas-body">
              <article className="atlas-card">
                <h3>Todo lo que hace Volia S.A.S.</h3>
                <p>Líneas de traumatología, ortopedia, artroplastia de cadera y soporte técnico-regulatorio conectadas con el simulador 3D y las referencias del HECAM.</p>
              </article>
              {!portfolioLines && <p className="atlas-note">Cargando el portafolio completo de Volia…</p>}
              {(portfolioLines ?? []).map((line) => (
                <article className="atlas-card atlas-portfolio-card" key={line.id}>
                  <div className="atlas-portfolio-media">
                    {/* eslint-disable-next-line @next/next/no-img-element -- compatible con Next.js y build estático Vite */}
                    <img src={line.image} alt={line.title} loading="lazy" decoding="async" />
                  </div>
                  <div className="atlas-portfolio-info">
                    <small>{line.systemsCountLabel}</small>
                    <h3>{line.title}</h3>
                    <p className="atlas-classic">{line.subtitle}</p>
                    <p>{line.description}</p>
                    <ul>{line.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                    <details>
                      <summary>Sistemas incluidos en esta línea ({line.systemsSample.length})</summary>
                      <ul>{line.systemsSample.map((s) => <li key={s}>{s}</li>)}</ul>
                    </details>
                    <details>
                      <summary>Checklist antes de cotizar o entrar a quirófano</summary>
                      <ul>{line.surgeonChecklist.map((c) => <li key={c}>{c}</li>)}</ul>
                    </details>
                    <div className="atlas-actions">
                      {line.regionLink && (
                        <button type="button" className="active" onClick={() => openRegionFromPortfolio(line.regionLink)}>
                          Practicar en 3D ({atlasRegion(line.regionLink).label})
                        </button>
                      )}
                      {line.catalogFamily && (
                        <button type="button" onClick={() => openRegionFromPortfolio(undefined, line.catalogFamily)}>
                          Ver ítems HECAM
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === "catalogo" && (
            <div className="atlas-body">
              {hecamError && <p className="atlas-watch">{hecamError}</p>}
              <p className="atlas-note">Todos los implantes de Traumatología de la programación 2026 del HECAM, agrupados por familia. Elija una familia para ver qué es, cómo funciona y qué mirar al cotizar.</p>
              <div className="atlas-chips" role="group" aria-label="Familias de implantes">
                <button type="button" className={family === "" ? "active" : ""} aria-pressed={family === ""} onClick={() => { setFamily(""); resetCatalogPage(); }}>Todas{hecam ? ` (${catalog.length})` : ""}</button>
                {FAMILIES.filter((f) => !hecam || counts[f.id] > 0).map((f) => (
                  <button key={f.id} type="button" className={family === f.id ? "active" : ""} aria-pressed={family === f.id} onClick={() => { setFamily(f.id); resetCatalogPage(); }}>
                    {f.name}{hecam ? ` (${counts[f.id]})` : ""}
                  </button>
                ))}
              </div>

              {selectedFamily && (
                <article className="atlas-card">
                  <div className="atlas-card-head">
                    <h3>{selectedFamily.name}</h3>
                    {reg.catalogModel[selectedFamily.id] && (
                      <button type="button" onClick={() => { const id = reg.catalogModel[selectedFamily.id]; if (!shown.has(id)) toggleImplant(id); }}>Ver en el modelo 3D: {reg.label.toLowerCase()}</button>
                    )}
                  </div>
                  <p>{selectedFamily.what}</p>
                  <h4>Cómo funciona</h4>
                  <p>{selectedFamily.principle}</p>
                  <h4>Dónde se usa</h4>
                  <p>{selectedFamily.where}</p>
                  {selectedFamily.watch.length > 0 && (
                    <details>
                      <summary>Qué hay que saber</summary>
                      <ul>{selectedFamily.watch.map((p) => <li key={p}>{p}</li>)}</ul>
                    </details>
                  )}
                  {selectedFamily.tender.length > 0 && (
                    <details>
                      <summary>Al cotizar o leer el pliego</summary>
                      <ul>{selectedFamily.tender.map((p) => <li key={p}>{p}</li>)}</ul>
                    </details>
                  )}
                </article>
              )}

              <div className="atlas-filters">
                <input type="search" value={query} placeholder="Buscar por nombre o código" aria-label="Buscar en el catálogo" onChange={(e) => { setQuery(e.target.value); resetCatalogPage(); }} />
                <select value={region} aria-label="Región" onChange={(e) => { setRegion(e.target.value as Region | ""); resetCatalogPage(); }}>
                  <option value="">Todas las regiones</option>
                  {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <select value={material} aria-label="Material" onChange={(e) => { setMaterial(e.target.value as Material | ""); resetCatalogPage(); }}>
                  <option value="">Todos los materiales</option>
                  {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                {!publicMode && <>
                  <select value={sort} aria-label="Orden" onChange={(e) => setSort(e.target.value as "codigo" | "menor" | "mayor")}>
                    <option value="codigo">Orden por código</option>
                    <option value="menor">Precio de menor a mayor</option>
                    <option value="mayor">Precio de mayor a menor</option>
                  </select>
                  <label className="atlas-check"><input type="checkbox" checked={onlyPriced} onChange={(e) => { setOnlyPriced(e.target.checked); resetCatalogPage(); }} /> Solo con precio</label>
                </>}
              </div>

              {!hecam && !hecamError && <p className="atlas-note">Cargando el catálogo…</p>}
              {hecam && (
                <>
                  <p className="atlas-note" aria-live="polite">{rows.length} {rows.length === 1 ? "ítem" : "ítems"}</p>
                  <ul className="atlas-items">
                    {rows.slice(0, limit).map((r) => (
                      <li key={r.code}>
                        <div className="atlas-item-name"><b>{r.code}</b> {r.name}</div>
                        <small>{FAMILY_BY_ID[r.family].name} · {r.region}{r.material !== "No indicado" ? ` · ${r.material}` : ""}</small>
                        {!publicMode && <dl className="atlas-item-prices">
                          <div><dt>Referencial</dt><dd>{usd(r.pur)}</dd></div>
                          <div><dt>Adjudicado</dt><dd>{usd(r.pua)}</dd></div>
                          <div><dt>Programado</dt><dd>{qty(r.q)}</dd></div>
                        </dl>}
                        {!publicMode && r.low && <small className="atlas-flag">Precio muy bajo para su familia: revisar unidad y presentación en el pliego.</small>}
                      </li>
                    ))}
                  </ul>
                  {rows.length === 0 && <p className="atlas-note">Ningún ítem coincide con los filtros.</p>}
                  {rows.length > limit && (
                    <div className="atlas-actions"><button type="button" onClick={() => setLimit((n) => n + PAGE)}>Mostrar {Math.min(PAGE, rows.length - limit)} más</button></div>
                  )}
                </>
              )}

              <details className="atlas-card">
                <summary>De qué están hechos los implantes</summary>
                {MATERIALS_GUIDE.map((m) => (
                  <section key={m.name}>
                    <h4>{m.name}</h4>
                    <ul>{m.properties.map((p) => <li key={p}>{p}</li>)}</ul>
                    <p><b>Uso típico:</b> {m.typicalUse}</p>
                    <p><small>{m.note}</small></p>
                  </section>
                ))}
              </details>

              <p className="atlas-note">{publicMode ? "" : "Los precios son los públicos del hospital (referencial de la programación y adjudicado cuando ya se contrató), no el precio de venta de Volia. "}La clasificación por familia, región y material se hizo con el nombre del ítem y puede equivocarse: la fuente es el pliego.</p>
              {onOpenQuote && <div className="atlas-actions"><button type="button" onClick={onOpenQuote}>Ir al cotizador</button></div>}
            </div>
          )}

          {tab === "lecciones" && (
            <div className="atlas-body">
              {reg.lessons.map((l, i) => (
                <article className="atlas-card lesson" key={l.id}>
                  <button type="button" className="atlas-lesson-head" aria-expanded={lesson === l.id} onClick={() => setLesson(lesson === l.id ? null : l.id)}>
                    <span className="atlas-lesson-n">{i + 1}</span>
                    <span><b>{l.title}</b><small>{l.summary}</small></span>
                  </button>
                  {completedLessons.has(l.id) && <span className="atlas-lesson-done" aria-label="Lección completada">Completada</span>}
                  {lesson === l.id && <div className="atlas-lesson-body">{l.body.map((p) => <p key={p}>{p}</p>)}
                    <button type="button" className="atlas-lesson-complete" aria-pressed={completedLessons.has(l.id)} onClick={() => toggleLessonComplete(l.id)}>{completedLessons.has(l.id) ? "Marcar como pendiente" : "Marcar lección como completada"}</button>
                  </div>}
                </article>
              ))}
              <details className="atlas-sources">
                <summary>Fuentes</summary>
                <ul>{reg.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul>
              </details>
            </div>
          )}

          {tab === "quiz" && (
            <div className="atlas-body">
              {!finished ? (
                <article className="atlas-card">
                  <small>Pregunta {step + 1} de {quiz.length}</small>
                  <h3>{quiz[step].q}</h3>
                  <div className="atlas-options">
                    {quiz[step].options.map((o, i) => {
                      const answered = answers[step] !== undefined;
                      const cls = !answered ? "" : i === quiz[step].answer ? "right" : i === answers[step] ? "wrong" : "";
                      return (
                        <button key={o} type="button" className={cls} disabled={answered} onClick={() => { const next = [...answers]; next[step] = i; setAnswers(next); }}>{o}</button>
                      );
                    })}
                  </div>
                  {answers[step] !== undefined && (
                    <>
                      <p className="atlas-why"><b>{answers[step] === quiz[step].answer ? "Correcto." : "No exactamente."}</b> {quiz[step].why}</p>
                      <div className="atlas-actions"><button type="button" onClick={() => {
                        const nextStep = step + 1;
                        if (nextStep >= quiz.length) recordQuizScore(gradeRegionQuiz(reg, answers).pct);
                        setStep(nextStep);
                      }}>{step + 1 < quiz.length ? "Siguiente" : "Ver resultado"}</button></div>
                    </>
                  )}
                </article>
              ) : (
                <article className="atlas-card">
                  <h3>{result.correct} de {result.total} correctas ({result.pct}%)</h3>
                  <p>{result.pct >= 80 ? reg.quizPraise : "Repase las lecciones donde falló y vuelva a intentarlo."}</p>
                  <small>Mejor resultado guardado en este dispositivo: {regionProgress.bestQuiz ?? result.pct}%</small>
                  <div className="atlas-actions">
                    <button type="button" onClick={() => { setAnswers([]); setStep(0); }}>Repetir el quiz</button>
                    <button type="button" className="ghost" onClick={() => setTab("lecciones")}>Ir a las lecciones</button>
                  </div>
                </article>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
