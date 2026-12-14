// Escena 3D del húmero proximal derecho en el Atlas de osteosíntesis, sobre el motor común (osteo-engine.ts).
import type * as T from "three";
import { lerpPose, type Pose } from "../lib/osteo-geometry.ts";
import {
  NAIL, PLATE,
  buildHumerusFracture, headScrewEnds, humerusZoneAt, lateralCortexX, medialCortexX, plateMesh, plateOuterX,
  type HumerusFractureId,
} from "../lib/osteo-humerus-geometry.ts";
import { COLORS, createStage, type Entry, type SceneFactory, type Vec3, type ViewDef } from "./osteo-engine.ts";

export type { SceneController } from "./osteo-engine.ts";

export const HUMERUS_VIEWS: Record<string, ViewDef> = {
  anterior: { pos: [0.6, 4.2, 34], target: [0.6, 4.2, 0] },
  posterior: { pos: [0.6, 4.2, -34], target: [0.6, 4.2, 0] },
  lateral: { pos: [-34, 4.4, 0], target: [0.4, 4.4, 0] },
  medial: { pos: [34, 4.4, 0], target: [0.6, 4.4, 0] },
  superior: { pos: [-4, 26, 10], target: [0.4, 6.2, 0] },
};

export const createScene: SceneFactory = (THREE, OrbitControls, container, callbacks) => {
  const stage = createStage(THREE, OrbitControls, container, {
    views: HUMERUS_VIEWS,
    first: "anterior",
    distance: { min: 6, max: 75 },
    onSelect: callbacks.onSelect,
    onBoneTap: callbacks.onBoneTap,
  });
  const { scene, boneMat, steelMat, toGeometry, addEntry, removeEntry, request, cylinderBetween } = stage;
  const cyl = (a: Vec3, b: Vec3, r: number, zone: string, base: Vec3, parent: T.Object3D) => { cylinderBetween(a, b, r, zone, base, parent); };

  const root = new THREE.Group();
  scene.add(root);

  type Fragment = { pivot: T.Group; entry: Entry; pose: Pose };
  let fragments: Fragment[] = [];
  const clearFragments = () => {
    for (const f of fragments) {
      removeEntry(f.entry);
      f.pivot.parent?.remove(f.pivot);
    }
    fragments = [];
  };

  let fractureId: HumerusFractureId = "none";
  const buildHumerus = (id: HumerusFractureId) => {
    clearFragments();
    fractureId = id;
    for (const piece of buildHumerusFracture(id).pieces) {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(toGeometry(piece.mesh), boneMat);
      mesh.position.set(-piece.displaced.pivot[0], -piece.displaced.pivot[1], -piece.displaced.pivot[2]);
      pivot.add(mesh);
      root.add(pivot);
      const entry = addEntry(mesh, (x, y, z) => humerusZoneAt(x, y, z), COLORS.bone, pivot);
      fragments.push({ pivot, entry, pose: piece.displaced });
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

  const implants: Record<string, T.Group> = { plate: new THREE.Group(), nail: new THREE.Group() };
  for (const g of Object.values(implants)) { g.visible = false; root.add(g); }
  let wanted = new Set<string>();
  const syncImplantVisibility = () => {
    let any = false;
    for (const id of Object.keys(implants)) {
      implants[id].visible = wanted.has(id) && t < 0.05;
      any = any || implants[id].visible;
    }
    stage.setImplantTranslucent(any);
  };

  // Placa lateral bloqueada tipo PHILOS 3.5 mm con tornillos cefálicos, tornillo de calcar y diafisarios.
  {
    addEntry(new THREE.Mesh(toGeometry(plateMesh()), steelMat), "plate", COLORS.titaniumGold, implants.plate);
    for (const s of PLATE.headScrews) {
      const e = headScrewEnds(s);
      cyl(e.from, e.to, PLATE.headScrewRadius, "head-screw", COLORS.titaniumBlue, implants.plate);
      cyl([e.from[0] - 0.05, e.from[1], e.from[2]], e.from, PLATE.headScrewRadius * 1.6, "head-screw", COLORS.titaniumBlue, implants.plate);
    }
    const calcar = headScrewEnds(PLATE.calcarScrew);
    cyl(calcar.from, calcar.to, PLATE.headScrewRadius * 1.05, "calcar-screw", COLORS.selected, implants.plate);
    cyl([calcar.from[0] - 0.05, calcar.from[1], calcar.from[2]], calcar.from, PLATE.headScrewRadius * 1.65, "calcar-screw", COLORS.selected, implants.plate);
    for (const y of PLATE.shaftScrews) {
      const outer = plateOuterX(y);
      const end = medialCortexX(y) - 0.12;
      cyl([outer - 0.04, y, 0], [end, y, 0], PLATE.shaftScrewRadius, "shaft-screw", COLORS.dark, implants.plate);
      cyl([outer - 0.09, y, 0], [outer, y, 0], PLATE.shaftScrewRadius * 1.7, "shaft-screw", COLORS.dark, implants.plate);
    }
  }

  // Clavo endomedular de húmero proximal.
  {
    const [a, b, c] = NAIL.path;
    cyl(a, b, NAIL.radius, "nail", COLORS.titaniumBlue, implants.nail);
    cyl(b, c, NAIL.radius, "nail", COLORS.titaniumBlue, implants.nail);
    for (const s of NAIL.proximalScrews) {
      cyl(s.from, s.to, NAIL.screwRadius, "nail", COLORS.titaniumGold, implants.nail);
    }
    const y = NAIL.distalLock.y;
    const l = lateralCortexX(y) - 0.16, m = medialCortexX(y) + 0.18;
    cyl([l, y, 0], [m, y, 0], NAIL.distalLock.radius, "nail", COLORS.dark, implants.nail);
  }

  stage.addTicker(() => {
    if (Math.abs(t - targetT) <= 0.001) return false;
    t += (targetT - t) * 0.14;
    if (Math.abs(t - targetT) <= 0.001) t = targetT;
    applyPoses();
    return true;
  });

  buildHumerus("none");
  t = 0; targetT = 0;
  applyPoses();

  return {
    setFracture(id) {
      if (id === fractureId) return;
      buildHumerus(id as HumerusFractureId);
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
