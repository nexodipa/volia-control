// Escena 3D de la clavícula derecha en el Atlas de osteosíntesis, sobre el motor común (osteo-engine.ts).
import type * as T from "three";
import { lerpPose, type Pose } from "../lib/osteo-geometry.ts";
import {
  LATERAL_PLATE, SHAFT_PLATE,
  acromionLandmark, buildClavicleFracture, clavicleBottomY, clavicleCenterZ, clavicleTopY, clavicleZoneAt,
  plateLateralMesh, plateShaftMesh,
  type ClavicleFractureId,
} from "../lib/osteo-clavicle-geometry.ts";
import { COLORS, createStage, type Entry, type SceneFactory, type Vec3, type ViewDef } from "./osteo-engine.ts";

export type { SceneController } from "./osteo-engine.ts";

export const CLAVICLE_VIEWS: Record<string, ViewDef> = {
  anterior: { pos: [0.3, 1.4, 24], target: [0.3, 0.1, 0] },
  superior: { pos: [0.3, 22, 2.5], target: [0.3, 0, 0] },
  posterior: { pos: [0.3, 1.4, -24], target: [0.3, 0.1, 0] },
  lateral: { pos: [17, 3.2, 11], target: [3.2, 0.1, -0.3] },
};

export const createScene: SceneFactory = (THREE, OrbitControls, container, callbacks) => {
  const stage = createStage(THREE, OrbitControls, container, {
    views: CLAVICLE_VIEWS,
    first: "anterior",
    distance: { min: 6, max: 60 },
    onSelect: callbacks.onSelect,
    onBoneTap: callbacks.onBoneTap,
  });
  const { scene, boneMat, steelMat, toGeometry, addEntry, removeEntry, request, cylinderBetween } = stage;
  const cyl = (a: Vec3, b: Vec3, r: number, zone: string, base: Vec3, parent: T.Object3D) => { cylinderBetween(a, b, r, zone, base, parent); };

  const root = new THREE.Group();
  scene.add(root);

  // Referencia anatómica del acromion en el extremo lateral para orientar la articulación AC.
  addEntry(new THREE.Mesh(toGeometry(acromionLandmark()), boneMat), "clavicle-ac", COLORS.boneDark, root);

  type Fragment = { pivot: T.Group; entry: Entry; pose: Pose };
  let fragments: Fragment[] = [];
  const clearFragments = () => {
    for (const f of fragments) {
      removeEntry(f.entry);
      f.pivot.parent?.remove(f.pivot);
    }
    fragments = [];
  };

  let fractureId: ClavicleFractureId = "none";
  const buildClavicle = (id: ClavicleFractureId) => {
    clearFragments();
    fractureId = id;
    for (const piece of buildClavicleFracture(id).pieces) {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(toGeometry(piece.mesh), boneMat);
      mesh.position.set(-piece.displaced.pivot[0], -piece.displaced.pivot[1], -piece.displaced.pivot[2]);
      pivot.add(mesh);
      root.add(pivot);
      const entry = addEntry(mesh, (x, y) => clavicleZoneAt(x, y), COLORS.bone, pivot);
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

  const implants: Record<string, T.Group> = {
    "plate-shaft": new THREE.Group(),
    "plate-lateral": new THREE.Group(),
  };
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

  // Placa anatómica en S para diáfisis clavicular (3,5 mm) con 6 tornillos bicorticales.
  {
    addEntry(new THREE.Mesh(toGeometry(plateShaftMesh()), steelMat), "plate-shaft", COLORS.steel, implants["plate-shaft"]);
    for (const x of SHAFT_PLATE.screws) {
      const top = clavicleTopY(x) + 0.015 + SHAFT_PLATE.thickness;
      const bot = clavicleBottomY(x) - 0.07;
      const z = clavicleCenterZ(x);
      cyl([x, top + 0.04, z], [x, bot, z], SHAFT_PLATE.screwRadius, "screw-shaft", COLORS.dark, implants["plate-shaft"]);
      cyl([x, top + 0.07, z], [x, top, z], SHAFT_PLATE.screwRadius * 1.65, "screw-shaft", COLORS.dark, implants["plate-shaft"]);
    }
  }

  // Placa anatómica de tercio externo (2,7 / 3,5 mm).
  {
    addEntry(new THREE.Mesh(toGeometry(plateLateralMesh()), steelMat), "plate-lateral", COLORS.titaniumGold, implants["plate-lateral"]);
    for (const x of LATERAL_PLATE.shaftScrews) {
      const top = clavicleTopY(x) + 0.015 + LATERAL_PLATE.thickness;
      const bot = clavicleBottomY(x) - 0.07;
      const z = clavicleCenterZ(x);
      cyl([x, top + 0.04, z], [x, bot, z], LATERAL_PLATE.shaftScrewRadius, "screw-shaft", COLORS.dark, implants["plate-lateral"]);
      cyl([x, top + 0.07, z], [x, top, z], LATERAL_PLATE.shaftScrewRadius * 1.6, "screw-shaft", COLORS.dark, implants["plate-lateral"]);
    }
    for (const ls of LATERAL_PLATE.lateralScrews) {
      const top = clavicleTopY(ls.x) + 0.015 + LATERAL_PLATE.thickness;
      const bot = clavicleBottomY(ls.x) - 0.05;
      const z = clavicleCenterZ(ls.x) + ls.dz;
      cyl([ls.x, top + 0.03, z], [ls.x, bot, z], LATERAL_PLATE.lateralScrewRadius, "screw-lat", COLORS.titaniumBlue, implants["plate-lateral"]);
      cyl([ls.x, top + 0.06, z], [ls.x, top, z], LATERAL_PLATE.lateralScrewRadius * 1.6, "screw-lat", COLORS.titaniumBlue, implants["plate-lateral"]);
    }
  }

  stage.addTicker(() => {
    if (Math.abs(t - targetT) <= 0.001) return false;
    t += (targetT - t) * 0.14;
    if (Math.abs(t - targetT) <= 0.001) t = targetT;
    applyPoses();
    return true;
  });

  buildClavicle("none");
  t = 0; targetT = 0;
  applyPoses();

  return {
    setFracture(id) {
      if (id === fractureId) return;
      buildClavicle(id as ClavicleFractureId);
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
