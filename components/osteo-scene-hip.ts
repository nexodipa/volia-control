// Escena 3D de cadera derecha (Artroplastia bipolar y total) en Volia Labs.
import type * as T from "three";
import { lerpPose, type Pose } from "../lib/osteo-geometry.ts";
import {
  HIP_IMPLANT,
  acetabularCupMesh, bipolarHeadMesh, buildHipPattern, hipZoneAt, modularHeadMesh,
  type HipPatternId,
} from "../lib/osteo-hip-geometry.ts";
import { COLORS, createStage, type Entry, type SceneFactory, type Vec3, type ViewDef } from "./osteo-engine.ts";

export type { SceneController } from "./osteo-engine.ts";

export const HIP_VIEWS: Record<string, ViewDef> = {
  anterior: { pos: [2.4, 5.2, 34], target: [2.2, 5.2, 0] },
  posterior: { pos: [2.4, 5.2, -34], target: [2.2, 5.2, 0] },
  lateral: { pos: [-34, 5.2, 2], target: [1.8, 5.2, 0] },
  acetabulo: { pos: [-14, 1.5, 22], target: [4.2, 10.6, 0.4] },
  medial: { pos: [36, 5.2, 2], target: [2.2, 5.2, 0] },
};

export const createScene: SceneFactory = (THREE, OrbitControls, container, callbacks) => {
  const stage = createStage(THREE, OrbitControls, container, {
    views: HIP_VIEWS,
    first: "anterior",
    distance: { min: 6, max: 75 },
    onSelect: callbacks.onSelect,
    onBoneTap: callbacks.onBoneTap,
  });
  const { scene, boneMat, steelMat, toGeometry, addEntry, removeEntry, request, cylinderBetween } = stage;
  const cyl = (a: Vec3, b: Vec3, r: number, zone: string, base: Vec3, parent: T.Object3D) => { cylinderBetween(a, b, r, zone, base, parent); };

  const root = new THREE.Group();
  scene.add(root);

  type Fragment = { pivot: T.Group; entry: Entry; pose: Pose; kind: "acetabulum" | "head-neck" | "shaft" };
  let fragments: Fragment[] = [];
  const clearFragments = () => {
    for (const f of fragments) {
      removeEntry(f.entry);
      f.pivot.parent?.remove(f.pivot);
    }
    fragments = [];
  };

  let fractureId: HipPatternId = "none";
  const buildHip = (id: HipPatternId) => {
    clearFragments();
    fractureId = id;
    for (const piece of buildHipPattern(id).pieces) {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(toGeometry(piece.mesh), boneMat);
      mesh.position.set(-piece.displaced.pivot[0], -piece.displaced.pivot[1], -piece.displaced.pivot[2]);
      pivot.add(mesh);
      root.add(pivot);
      const base = piece.kind === "acetabulum" ? COLORS.boneDark : COLORS.bone;
      const rule = piece.kind === "acetabulum"
        ? "hip-acetabulum"
        : (x: number, y: number, z: number) => hipZoneAt(x, y, z);
      const entry = addEntry(mesh, rule, base, pivot);
      fragments.push({ pivot, entry, pose: piece.displaced, kind: piece.kind });
    }
    applyPoses();
    request();
  };

  let t = 0;
  let targetT = 0;
  const applyPoses = () => {
    for (const f of fragments) {
      const p = lerpPose(f.pose, t);
      f.pivot.position.set(f.pose.pivot[0] + p.dx, f.pose.pivot[1] + p.dy, f.pose.pivot[2] + p.dz);
      f.pivot.rotation.set(p.rx, p.ry, p.rz);
    }
    syncImplantVisibility();
  };

  const implants: Record<string, T.Group> = {
    bipolar: new THREE.Group(),
    "tha-uncemented": new THREE.Group(),
    "tha-cemented": new THREE.Group(),
  };
  for (const g of Object.values(implants)) { g.visible = false; root.add(g); }
  let wanted = new Set<string>();
  const syncImplantVisibility = () => {
    let any = false;
    for (const id of Object.keys(implants)) {
      implants[id].visible = wanted.has(id) && t < 0.05;
      any = any || implants[id].visible;
    }
    // Al montar una prótesis de cadera se oculta la cabeza/cuello femoral resecado para mostrar el reemplazo articular.
    for (const f of fragments) {
      if (f.kind === "head-neck") f.pivot.visible = !any;
    }
    stage.setImplantTranslucent(any);
  };

  // 1. Hemiartroplastia bipolar: vástago largo cementado con collar + cabeza bipolar cromo-cobalto.
  {
    const g = implants.bipolar;
    cyl(HIP_IMPLANT.stemTop, HIP_IMPLANT.stemBottomLong, 0.25, "bipolar", COLORS.steel, g);
    cyl(HIP_IMPLANT.neckStart, HIP_IMPLANT.neckEnd, 0.20, "bipolar", COLORS.steel, g);
    cyl(HIP_IMPLANT.collarFrom, HIP_IMPLANT.collarTo, 0.36, "bipolar", COLORS.wire, g);
    addEntry(new THREE.Mesh(toGeometry(bipolarHeadMesh()), steelMat), "bipolar", COLORS.wire, g);
  }

  // 2. Prótesis total no cementada: vástago poroso + cabeza modular + copa 3 orificios + 2 tornillos 6,5 mm.
  {
    const g = implants["tha-uncemented"];
    cyl(HIP_IMPLANT.stemTop, HIP_IMPLANT.stemBottomShort, 0.28, "tha-uncemented", COLORS.titaniumGold, g);
    cyl(HIP_IMPLANT.neckStart, HIP_IMPLANT.neckEnd, 0.20, "tha-uncemented", COLORS.steel, g);
    addEntry(new THREE.Mesh(toGeometry(modularHeadMesh()), steelMat), "tha-uncemented", COLORS.wire, g);
    addEntry(new THREE.Mesh(toGeometry(acetabularCupMesh()), steelMat), "tha-uncemented", COLORS.titaniumGold, g);
    for (const sc of HIP_IMPLANT.cupScrews) {
      cyl(sc.from, sc.to, 0.095, "tha-uncemented", COLORS.titaniumBlue, g);
    }
  }

  // 3. Prótesis total cementada: vástago autobloqueante + collar calcar + cabeza modular + cótilo polietileno.
  {
    const g = implants["tha-cemented"];
    cyl(HIP_IMPLANT.stemTop, HIP_IMPLANT.stemBottomShort, 0.26, "tha-cemented", COLORS.steel, g);
    cyl(HIP_IMPLANT.neckStart, HIP_IMPLANT.neckEnd, 0.20, "tha-cemented", COLORS.steel, g);
    cyl(HIP_IMPLANT.collarFrom, HIP_IMPLANT.collarTo, 0.35, "tha-cemented", COLORS.steel, g);
    addEntry(new THREE.Mesh(toGeometry(modularHeadMesh()), steelMat), "tha-cemented", COLORS.wire, g);
    addEntry(new THREE.Mesh(toGeometry(acetabularCupMesh(1.42, 0.20)), steelMat), "tha-cemented", COLORS.titaniumBlue, g);
  }

  stage.addTicker(() => {
    if (Math.abs(t - targetT) <= 0.001) return false;
    t += (targetT - t) * 0.14;
    if (Math.abs(t - targetT) <= 0.001) t = targetT;
    applyPoses();
    return true;
  });

  buildHip("none");
  t = 0; targetT = 0;
  applyPoses();

  return {
    setFracture(id) {
      if (id === fractureId) return;
      buildHip(id as HipPatternId);
      t = id === "none" ? 0 : 1;
      targetT = t;
      applyPoses();
      stage.repaintAll();
    },
    setReduced(reduced) {
      targetT = reduced ? 0 : 1;
      request();
    },
    setReduction(amount) {
      targetT = Math.max(0, Math.min(1, amount));
      request();
    },
    setImplants(on) {
      wanted = new Set(on);
      syncImplantVisibility();
      request();
    },
    setSelected: stage.setSelected,
    setView: stage.setView,
    resetView: stage.resetView,
    setAutoRotate: stage.setAutoRotate,
    setRenderMode: stage.setRenderMode,
    setBoneTranslucent: stage.setBoneTranslucent,
    setTargetBeacon: stage.setTargetBeacon,
    setTempWire: stage.setTempWire,
    playInstrumentAnim: stage.playInstrumentAnim,
    setCameraLocked: stage.setCameraLocked,
    playTapRipple: stage.playTapRipple,
    addDrillMarker: stage.addDrillMarker,
    clearDrillMarkers: stage.clearDrillMarkers,
    playBoneChips: stage.playBoneChips,
    setRiskStructures: stage.setRiskStructures,
    setRiskVisible: stage.setRiskVisible,
    setMeasureSegment: stage.setMeasureSegment,
    setBoneQuality: stage.setBoneQuality,
    setClipPlane: stage.setClipPlane,
    setLandmarkProjector: stage.setLandmarkProjector,
    captureSnapshot: stage.captureSnapshot,
    dispose: stage.dispose,
  };
};
