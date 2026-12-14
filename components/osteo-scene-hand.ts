// Escena 3D de mano derecha (5.º metacarpiano, falange proximal y 4.º metacarpiano de referencia) en Volia Labs.
import type * as T from "three";
import { lerpPose, type Pose } from "../lib/osteo-geometry.ts";
import {
  KWIRES_HAND, KWIRE_HAND_RADIUS, MINIPLATE_STRAIGHT, MINIPLATE_T,
  buildHandFracture, dorsalCortexZ, handZoneAt, mc4Reference, miniplateStraightMesh, miniplateTMesh, palmarCortexZ,
  type HandFractureId,
} from "../lib/osteo-hand-geometry.ts";
import { COLORS, createStage, type Entry, type SceneFactory, type Vec3, type ViewDef } from "./osteo-engine.ts";

export type { SceneController } from "./osteo-engine.ts";

export const HAND_VIEWS: Record<string, ViewDef> = {
  dorsal: { pos: [-0.6, 1.2, 23], target: [-0.6, 1.2, 0] },
  palmar: { pos: [-0.6, 1.2, -23], target: [-0.6, 1.2, 0] },
  lateral: { pos: [23, 1.2, 0], target: [-0.3, 1.2, 0] },
  oblicua: { pos: [14, 7, 17], target: [-0.5, 1.2, 0] },
};

export const createScene: SceneFactory = (THREE, OrbitControls, container, callbacks) => {
  const stage = createStage(THREE, OrbitControls, container, {
    views: HAND_VIEWS,
    first: "dorsal",
    distance: { min: 5, max: 55 },
    onSelect: callbacks.onSelect,
    onBoneTap: callbacks.onBoneTap,
  });
  const { scene, boneMat, steelMat, toGeometry, addEntry, removeEntry, request, cylinderBetween } = stage;
  const cyl = (a: Vec3, b: Vec3, r: number, zone: string, base: Vec3, parent: T.Object3D) => { cylinderBetween(a, b, r, zone, base, parent); };

  const root = new THREE.Group();
  scene.add(root);

  // 4.º metacarpiano como referencia de longitud y malrotación en tijera.
  addEntry(new THREE.Mesh(toGeometry(mc4Reference()), boneMat), "mc-adjacent", COLORS.boneDark, root);

  type Fragment = { pivot: T.Group; entry: Entry; pose: Pose };
  let fragments: Fragment[] = [];
  const clearFragments = () => {
    for (const f of fragments) {
      removeEntry(f.entry);
      f.pivot.parent?.remove(f.pivot);
    }
    fragments = [];
  };

  let fractureId: HandFractureId = "none";
  const buildHand = (id: HandFractureId) => {
    clearFragments();
    fractureId = id;
    for (const piece of buildHandFracture(id).pieces) {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(toGeometry(piece.mesh), boneMat);
      mesh.position.set(-piece.displaced.pivot[0], -piece.displaced.pivot[1], -piece.displaced.pivot[2]);
      pivot.add(mesh);
      root.add(pivot);
      const entry = addEntry(mesh, (_x, y) => handZoneAt(0, y), piece.kind === "phalanx" ? COLORS.boneDark : COLORS.bone, pivot);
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
    "miniplate-t": new THREE.Group(),
    "miniplate-straight": new THREE.Group(),
    kwires: new THREE.Group(),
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

  // Miniplaca en T 2,0 mm dorsal.
  {
    addEntry(new THREE.Mesh(toGeometry(miniplateTMesh()), steelMat), "miniplate-t", COLORS.titaniumGold, implants["miniplate-t"]);
    for (const s of MINIPLATE_T.headScrews) {
      const top = dorsalCortexZ(s.y) + 0.015 + MINIPLATE_T.thickness;
      const bot = palmarCortexZ(s.y) - 0.04;
      cyl([s.x, s.y, top + 0.02], [s.x, s.y, bot], MINIPLATE_T.screwRadius, "miniplate-t", COLORS.titaniumBlue, implants["miniplate-t"]);
    }
    for (const y of MINIPLATE_T.shaftScrews) {
      const top = dorsalCortexZ(y) + 0.015 + MINIPLATE_T.thickness;
      const bot = palmarCortexZ(y) - 0.05;
      cyl([0, y, top + 0.02], [0, y, bot], MINIPLATE_T.screwRadius, "miniplate-t", COLORS.dark, implants["miniplate-t"]);
    }
  }

  // Miniplaca recta 1,5 / 2,0 mm dorsal.
  {
    addEntry(new THREE.Mesh(toGeometry(miniplateStraightMesh()), steelMat), "miniplate-straight", COLORS.steel, implants["miniplate-straight"]);
    for (const y of MINIPLATE_STRAIGHT.screws) {
      const top = dorsalCortexZ(y) + 0.015 + MINIPLATE_STRAIGHT.thickness;
      const bot = palmarCortexZ(y) - 0.05;
      cyl([0, y, top + 0.02], [0, y, bot], MINIPLATE_STRAIGHT.screwRadius, "miniplate-straight", COLORS.dark, implants["miniplate-straight"]);
    }
  }

  // Agujas de Kirschner intramedulares (bouquet).
  for (const w of KWIRES_HAND) cyl(w.from, w.to, KWIRE_HAND_RADIUS, "kwire", COLORS.wire, implants.kwires);

  stage.addTicker(() => {
    if (Math.abs(t - targetT) <= 0.001) return false;
    t += (targetT - t) * 0.14;
    if (Math.abs(t - targetT) <= 0.001) t = targetT;
    applyPoses();
    return true;
  });

  buildHand("none");
  t = 0; targetT = 0;
  applyPoses();

  return {
    setFracture(id) {
      if (id === fractureId) return;
      buildHand(id as HandFractureId);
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
