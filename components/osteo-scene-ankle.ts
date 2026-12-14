// Escena 3D del tobillo derecho (tibia distal, peroné distal y astrágalo) en Volia Labs.
import type * as T from "three";
import { lerpPose, type Pose } from "../lib/osteo-geometry.ts";
import {
  FIBULA_PLATE, MEDIAL_SCREWS, THIRD_TUBULAR,
  ankleFibulaZoneAt, ankleTibiaZoneAt, buildAnkleFracture, fibulaCenterZ, fibulaLateralX, fibulaMedialX,
  plateFibulaMesh, plateThirdTubularMesh,
  type AnkleFractureId,
} from "../lib/osteo-ankle-geometry.ts";
import { COLORS, createStage, type Entry, type SceneFactory, type Vec3, type ViewDef } from "./osteo-engine.ts";

export type { SceneController } from "./osteo-engine.ts";

export const ANKLE_VIEWS: Record<string, ViewDef> = {
  mortaja: { pos: [4.5, 2.2, 26], target: [0.1, 2.2, 0] },
  anterior: { pos: [0.1, 2.2, 27], target: [0.1, 2.2, 0] },
  lateral: { pos: [27, 2.2, -0.5], target: [0.5, 2.2, 0] },
  medial: { pos: [-27, 2.2, 0.5], target: [-0.2, 2.2, 0] },
  posterior: { pos: [0.1, 2.2, -27], target: [0.1, 2.2, 0] },
};

export const createScene: SceneFactory = (THREE, OrbitControls, container, callbacks) => {
  const stage = createStage(THREE, OrbitControls, container, {
    views: ANKLE_VIEWS,
    first: "mortaja",
    distance: { min: 6, max: 65 },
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

  let fractureId: AnkleFractureId = "none";
  const buildAnkle = (id: AnkleFractureId) => {
    clearFragments();
    fractureId = id;
    for (const piece of buildAnkleFracture(id).pieces) {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(toGeometry(piece.mesh), boneMat);
      mesh.position.set(-piece.displaced.pivot[0], -piece.displaced.pivot[1], -piece.displaced.pivot[2]);
      pivot.add(mesh);
      root.add(pivot);
      const rule = piece.zone === "talus"
        ? "ankle-talus"
        : piece.zone === "fibula"
          ? (x: number, y: number) => ankleFibulaZoneAt(x, y)
          : (x: number, y: number) => ankleTibiaZoneAt(x, y);
      const base = piece.zone === "talus" ? COLORS.boneDark : COLORS.bone;
      const entry = addEntry(mesh, rule, base, pivot);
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
    "plate-fibula": new THREE.Group(),
    "third-tubular": new THREE.Group(),
    "medial-screws": new THREE.Group(),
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

  // Placa anatómica bloqueada lateral de peroné distal (2,7 / 3,5 mm).
  {
    addEntry(new THREE.Mesh(toGeometry(plateFibulaMesh()), steelMat), "plate-fibula", COLORS.titaniumGold, implants["plate-fibula"]);
    for (const s of FIBULA_PLATE.distalScrews) {
      const outer = fibulaLateralX(s.y) + 0.015 + FIBULA_PLATE.thickness;
      const inner = fibulaMedialX(s.y) + 0.06;
      const z = fibulaCenterZ(s.y) + s.dz;
      cyl([outer + 0.03, s.y, z], [inner, s.y, z], FIBULA_PLATE.distalRadius, "plate-fibula", COLORS.titaniumBlue, implants["plate-fibula"]);
      cyl([outer + 0.06, s.y, z], [outer, s.y, z], FIBULA_PLATE.distalRadius * 1.6, "plate-fibula", COLORS.titaniumBlue, implants["plate-fibula"]);
    }
    for (const y of FIBULA_PLATE.proximalScrews) {
      const outer = fibulaLateralX(y) + 0.015 + FIBULA_PLATE.thickness;
      const inner = fibulaMedialX(y) - 0.08;
      const z = fibulaCenterZ(y);
      cyl([outer + 0.03, y, z], [inner, y, z], FIBULA_PLATE.proximalRadius, "plate-fibula", COLORS.dark, implants["plate-fibula"]);
      cyl([outer + 0.07, y, z], [outer, y, z], FIBULA_PLATE.proximalRadius * 1.6, "plate-fibula", COLORS.dark, implants["plate-fibula"]);
    }
  }

  // Placa tercio de caña (3,5 mm) + tornillo transsindesmal.
  {
    addEntry(new THREE.Mesh(toGeometry(plateThirdTubularMesh()), steelMat), "third-tubular", COLORS.steel, implants["third-tubular"]);
    for (const y of THIRD_TUBULAR.screws) {
      const outer = fibulaLateralX(y) + 0.015 + THIRD_TUBULAR.thickness;
      const inner = fibulaMedialX(y) - 0.08;
      const z = fibulaCenterZ(y);
      cyl([outer + 0.03, y, z], [inner, y, z], 0.08, "third-tubular", COLORS.dark, implants["third-tubular"]);
    }
    const ss = THIRD_TUBULAR.syndesmosisScrew;
    cyl(ss.from, ss.to, ss.radius, "syndesmosis-screw", COLORS.selected, implants["third-tubular"]);
    cyl([ss.from[0] + 0.06, ss.from[1], ss.from[2]], ss.from, ss.radius * 1.7, "syndesmosis-screw", COLORS.selected, implants["third-tubular"]);
  }

  // Tornillos maleolares mediales (4,0 mm).
  {
    for (const ms of MEDIAL_SCREWS) {
      cyl(ms.from, ms.to, ms.radius, "medial-screws", COLORS.titaniumBlue, implants["medial-screws"]);
      cyl([ms.from[0] - 0.06, ms.from[1] - 0.06, ms.from[2]], ms.from, ms.radius * 1.65, "medial-screws", COLORS.titaniumBlue, implants["medial-screws"]);
    }
  }

  stage.addTicker(() => {
    if (Math.abs(t - targetT) <= 0.001) return false;
    t += (targetT - t) * 0.14;
    if (Math.abs(t - targetT) <= 0.001) t = targetT;
    applyPoses();
    return true;
  });

  buildAnkle("none");
  t = 0; targetT = 0;
  applyPoses();

  return {
    setFracture(id) {
      if (id === fractureId) return;
      buildAnkle(id as AnkleFractureId);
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
