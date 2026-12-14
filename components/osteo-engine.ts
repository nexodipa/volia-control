// Motor 3D común de las regiones del Atlas de osteosíntesis: renderizador, cámara, selección por toque, pintura de
// la zona elegida, vistas con transición y bucle de dibujo. Cada región (radio, tibia...) arma su esqueleto,
// sus fracturas y sus implantes encima de este motor. Recibe el módulo `three` ya cargado.
import type * as T from "three";
import type { OrbitControls as OrbitControlsType } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { AnatomyRiskStructure } from "../lib/osteo-anatomy-risk.ts";
import type { MeshData } from "../lib/osteo-geometry.ts";
import type { BoneQuality } from "../lib/osteo-landmarks-3d.ts";
import {
  boneNoise3D, classifyBoneSurface, computeBoneUVs, createSurgicalTextures, weldSmoothNormals,
} from "./osteo-textures.ts";

export type Three = typeof T;
export type Vec3 = [number, number, number];
export type ViewDef = { pos: Vec3; target: Vec3 };
export type ZoneRule = string | ((x: number, y: number, z: number) => string);
export type Entry = { mesh: T.Mesh; rule: ZoneRule; base: Vec3; isBone?: boolean; zones?: string[]; anatColors?: Float32Array };
export type RenderMode = "anatomico" | "fluoroscopia";
export type InstrumentAnimKind =
  | "clamp"
  | "kwire"
  | "implant"
  | "drill"
  | "depth-gauge"
  | "screwdriver"
  | "caliper"
  | "carm";
export type ToolAnimSpec = { tool: InstrumentAnimKind; pos: Vec3; dir: Vec3 };
export type BeaconSpec = { pos: Vec3; dir: Vec3; label?: string } | null;
export type TempWireSpec = { from: Vec3; to: Vec3 } | null;
export type ClipPlaneSpec = { axis: "x" | "y" | "z"; value: number } | null;
export type ProjectedPin = { id: string; x: number; y: number; visible: boolean };

export const COLORS = {
  background: 0x15191b,
  xrayBg: 0x05090d,
  bone: [0.87, 0.81, 0.70] as Vec3,
  boneDark: [0.76, 0.69, 0.56] as Vec3,
  steel: [0.68, 0.73, 0.79] as Vec3,
  titaniumGold: [0.78, 0.68, 0.42] as Vec3,
  titaniumBlue: [0.42, 0.62, 0.78] as Vec3,
  wire: [0.86, 0.88, 0.9] as Vec3,
  dark: [0.42, 0.47, 0.52] as Vec3,
  selected: [0.86, 0.14, 0.2] as Vec3,
  xrayBone: [0.72, 0.84, 0.92] as Vec3,
  xrayImplant: [0.97, 0.99, 1.0] as Vec3,
};

export type StageOptions = {
  views: Record<string, ViewDef>;
  first: string;
  distance?: { min: number; max: number };
  onSelect(zone: string | null): void;
  onBoneTap?(zone: string, point: Vec3): void;
  /** Se llama al cambiar de vista, para que la región oculte lo que tapa. */
  onView?(view: string): void;
};

export function createStage(THREE: Three, OrbitControls: typeof OrbitControlsType, container: HTMLElement, opts: StageOptions) {
  const width = () => Math.max(container.clientWidth, 200);
  const height = () => Math.max(container.clientHeight, 200);
  const first = opts.views[opts.first];

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.75 : 2));
  renderer.setSize(width(), height());
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "none";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const owned: { dispose(): void }[] = [];
  const textures = createSurgicalTextures(THREE);
  owned.push(textures);

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    owned.push(envRT);
    envScene.dispose();
    pmrem.dispose();
  } catch {
    // Si PMREM no está disponible en un contexto restringido, las luces directas mantienen el render.
  }

  const camera = new THREE.PerspectiveCamera(32, width() / height(), 0.1, 300);
  camera.position.set(...first.pos);
  scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xf2f5f7, 0x1b2428, 0.44));
  const key = new THREE.DirectionalLight(0xfff1db, 1.26);
  key.position.set(6, 9, 12);
  key.castShadow = true;
  const shadowSize = typeof window !== "undefined" && window.innerWidth < 768 ? 512 : 1024;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 45;
  key.shadow.camera.left = -18;
  key.shadow.camera.right = 18;
  key.shadow.camera.top = 18;
  key.shadow.camera.bottom = -18;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.035;
  camera.add(key);
  camera.add(key.target);
  const fill = new THREE.DirectionalLight(0xb2d2ee, 0.36);
  fill.position.set(-7, 2, 4);
  camera.add(fill);
  const rim = new THREE.DirectionalLight(0xdff6ff, 0.58);
  rim.position.set(0, 6, -10);
  camera.add(rim);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 1.6;
  controls.target.set(...first.target);
  controls.minDistance = opts.distance?.min ?? 8;
  controls.maxDistance = opts.distance?.max ?? 70;
  controls.enablePan = false;
  controls.update();

  const entries: Entry[] = [];
  const tickers: (() => boolean)[] = [];
  let selected: string | null = null;
  let renderMode: RenderMode = "anatomico";
  let boneQuality: BoneQuality = "normal";
  let userTranslucent = false;
  let implantTranslucent = false;
  let landmarkPins: { id: string; pos: Vec3 }[] = [];
  let onProjectLandmarks: ((pts: ProjectedPin[]) => void) | null = null;
  const projVec = new THREE.Vector3();
  const projectLandmarks = () => {
    if (!onProjectLandmarks || landmarkPins.length === 0) return;
    const w = width();
    const h = height();
    const out: ProjectedPin[] = landmarkPins.map((pin) => {
      projVec.set(pin.pos[0], pin.pos[1], pin.pos[2]).project(camera);
      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;
      const visible = projVec.z >= -1 && projVec.z <= 1 && x >= 8 && x <= w - 8 && y >= 8 && y <= h - 8;
      return { id: pin.id, x, y, visible };
    });
    onProjectLandmarks(out);
  };
  let currentView = opts.first;
  let raf = 0;
  let disposed = false;
  let hidden = typeof document !== "undefined" ? document.hidden : false;
  let dirty = true;
  let loopFn: (() => void) | null = null;
  const schedule = () => {
    if (disposed || hidden || raf !== 0 || !loopFn) return;
    raf = requestAnimationFrame(loopFn);
  };
  const request = () => { dirty = true; schedule(); };

  const toGeometry = (m: MeshData) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(m.positions, 3));
    g.setIndex(m.indices);
    g.computeVertexNormals();
    const rawNorm = g.getAttribute("normal");
    const welded = weldSmoothNormals(m.positions, rawNorm.array as Float32Array);
    g.setAttribute("normal", new THREE.Float32BufferAttribute(welded, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(computeBoneUVs(m.positions, welded), 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(m.positions.length).fill(1), 3));
    owned.push(g);
    return g;
  };
  const material = (rough = 0.7, metal = 0) => {
    const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rough, metalness: metal, side: THREE.DoubleSide });
    owned.push(mat);
    return mat;
  };
  const boneMat = material(0.72, 0.02);
  boneMat.map = textures.boneAlbedoMap;
  boneMat.bumpMap = textures.boneBumpMap;
  boneMat.bumpScale = 0.042;
  boneMat.normalMap = textures.boneNormalMap;
  boneMat.normalScale = new THREE.Vector2(0.55, 0.55);
  boneMat.roughnessMap = textures.boneRoughnessMap;
  boneMat.clearcoat = 0.09;
  boneMat.clearcoatRoughness = 0.48;
  boneMat.sheen = 0.22;
  boneMat.sheenRoughness = 0.65;
  boneMat.sheenColor = new THREE.Color(0xfff4e0);
  boneMat.envMapIntensity = 0.48;

  const steelMat = material(0.24, 0.86);
  steelMat.bumpMap = textures.metalBumpMap;
  steelMat.bumpScale = 0.012;
  steelMat.clearcoat = 0.22;
  steelMat.clearcoatRoughness = 0.2;
  steelMat.envMapIntensity = 1.2;

  const syncMaterials = () => {
    const xray = renderMode === "fluoroscopia";
    if (xray) renderer.setClearColor(COLORS.xrayBg, 1);
    else renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !xray;

    const translucent = xray || userTranslucent || implantTranslucent;
    const osteo = !xray && boneQuality === "osteoporotic";
    boneMat.transparent = translucent;
    boneMat.opacity = xray ? 0.34 : userTranslucent ? 0.45 : implantTranslucent ? 0.55 : 1;
    boneMat.depthWrite = !translucent;
    boneMat.color.setHex(osteo ? 0xe8d3b5 : 0xffffff);
    boneMat.emissive.setHex(xray ? 0x102836 : 0x000000);
    boneMat.roughness = xray ? 0.9 : osteo ? 0.88 : 0.72;
    boneMat.bumpScale = osteo ? 0.075 : 0.042;
    boneMat.normalScale.set(osteo ? 0.95 : 0.55, osteo ? 0.95 : 0.55);
    boneMat.clearcoat = xray ? 0 : osteo ? 0.02 : 0.09;
    boneMat.sheen = xray ? 0 : osteo ? 0.1 : 0.22;
    boneMat.envMapIntensity = xray ? 0.15 : osteo ? 0.36 : 0.48;
    boneMat.map = xray ? null : textures.boneAlbedoMap;
    boneMat.bumpMap = xray ? null : textures.boneBumpMap;
    boneMat.normalMap = xray ? null : textures.boneNormalMap;
    boneMat.roughnessMap = xray ? null : textures.boneRoughnessMap;
    boneMat.needsUpdate = true;

    steelMat.metalness = xray ? 0.1 : 0.86;
    steelMat.roughness = xray ? 0.4 : 0.24;
    steelMat.clearcoat = xray ? 0 : 0.22;
    steelMat.envMapIntensity = xray ? 0.2 : 1.2;
    steelMat.bumpMap = xray ? null : textures.metalBumpMap;
    steelMat.emissive.setHex(xray ? 0x4a6475 : 0x000000);
    steelMat.needsUpdate = true;
  };

  const precomputeEntry = (e: Entry) => {
    const g = e.mesh.geometry;
    const pos = g.getAttribute("position");
    const norm = g.getAttribute("normal");
    const isBone = e.isBone ?? e.mesh.material === boneMat;
    const zones = new Array<string>(pos.count);
    const anatColors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const zone = typeof e.rule === "function" ? e.rule(x, y, z) : e.rule;
      zones[i] = zone;
      let c: Vec3;
      if (isBone && norm) {
        const nx = norm.getX(i), ny = norm.getY(i);
        const surface = classifyBoneSurface(zone, nx, ny);
        const n = boneNoise3D(x, y, z);
        if (surface === "cartilage") {
          const s = 0.96 + 0.06 * n;
          c = [0.84 * s, 0.89 * s, 0.92 * s];
        } else if (surface === "trabecular") {
          const s = 0.86 + 0.24 * n;
          c = [0.72 * s, 0.52 * s, 0.38 * s];
        } else if (surface === "metaphysis") {
          const s = 0.90 + 0.14 * n;
          c = [0.87 * s, 0.79 * s, 0.66 * s];
        } else {
          const cavityAO = 0.95 + 0.06 * Math.abs(nx);
          const shade = (0.89 + 0.14 * n) * (0.95 + 0.06 * ny) * cavityAO;
          c = [e.base[0] * shade, e.base[1] * shade, e.base[2] * shade];
        }
      } else {
        c = e.base;
      }
      anatColors[i * 3] = c[0];
      anatColors[i * 3 + 1] = c[1];
      anatColors[i * 3 + 2] = c[2];
    }
    e.zones = zones;
    e.anatColors = anatColors;
  };

  const paint = (e: Entry) => {
    if (!e.zones || !e.anatColors) precomputeEntry(e);
    const g = e.mesh.geometry;
    const col = g.getAttribute("color");
    const zones = e.zones!;
    const anat = e.anatColors!;
    const xray = renderMode === "fluoroscopia";
    const isBone = e.isBone ?? e.mesh.material === boneMat;
    const xrayColor = isBone ? COLORS.xrayBone : COLORS.xrayImplant;
    for (let i = 0; i < zones.length; i++) {
      if (zones[i] === selected) {
        col.setXYZ(i, COLORS.selected[0], COLORS.selected[1], COLORS.selected[2]);
      } else if (xray) {
        col.setXYZ(i, xrayColor[0], xrayColor[1], xrayColor[2]);
      } else {
        const k = i * 3;
        col.setXYZ(i, anat[k], anat[k + 1], anat[k + 2]);
      }
    }
    col.needsUpdate = true;
  };
  const addEntry = (mesh: T.Mesh, rule: ZoneRule, base: Vec3, parent: T.Object3D) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const e: Entry = { mesh, rule, base, isBone: mesh.material === boneMat };
    precomputeEntry(e);
    entries.push(e);
    paint(e);
    parent.add(mesh);
    return e;
  };
  const removeEntry = (e: Entry) => {
    const i = entries.indexOf(e);
    if (i >= 0) entries.splice(i, 1);
    e.mesh.geometry.dispose();
  };
  const repaintAll = () => { entries.forEach(paint); request(); };

  const cylinderBetween = (a: Vec3, b: Vec3, radius: number, zone: string, base: Vec3, parent: T.Object3D) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(radius, radius, len, 14);
    owned.push(geo);
    geo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute("position").count * 3).fill(1), 3));
    const mesh = new THREE.Mesh(geo, steelMat);
    mesh.position.copy(va.clone().add(vb).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return addEntry(mesh, zone, base, parent);
  };

  // ---------- selección por toque ----------
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const activePointers = new Set<number>();
  let hadMultiTouch = false;
  let down: { id: number; x: number; y: number; isTouch: boolean } | null = null;
  const visibleChain = (o: T.Object3D | null) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

  let currentBeaconPos: Vec3 | null = null;
  let beaconHitMesh: T.Mesh | null = null;

  const pickAt = (clientX: number, clientY: number): { zone: string; point: Vec3 } | null => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    if (beaconHitMesh && visibleChain(beaconHitMesh)) {
      const bHits = raycaster.intersectObject(beaconHitMesh, false);
      if (bHits.length) {
        const pt = currentBeaconPos ?? ([bHits[0].point.x, bHits[0].point.y, bHits[0].point.z] as Vec3);
        return { zone: "beacon-target", point: pt };
      }
    }
    const hits = raycaster.intersectObjects(entries.map((e) => e.mesh).filter((m) => visibleChain(m)), false);
    if (!hits.length) return null;
    const hit = hits[0];
    const entry = entries.find((e) => e.mesh === hit.object);
    if (!entry) return null;
    const point: Vec3 = [hit.point.x, hit.point.y, hit.point.z];
    if (typeof entry.rule !== "function") return { zone: entry.rule, point };
    const local = entry.mesh.worldToLocal(hit.point.clone());
    return { zone: entry.rule(local.x, local.y, local.z), point };
  };

  const pick = (clientX: number, clientY: number, isTouch: boolean): { zone: string; point: Vec3 } | null => {
    const direct = pickAt(clientX, clientY);
    if (direct || !isTouch) return direct;
    for (const [dx, dy] of [[12, 0], [-12, 0], [0, 12], [0, -12]] as const) {
      const probe = pickAt(clientX + dx, clientY + dy);
      if (probe) return probe;
    }
    return null;
  };

  const onDown = (ev: PointerEvent) => {
    activePointers.add(ev.pointerId);
    if (activePointers.size > 1) {
      hadMultiTouch = true;
      down = null;
      return;
    }
    down = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, isTouch: ev.pointerType === "touch" };
  };
  const onCancel = (ev: PointerEvent) => {
    activePointers.delete(ev.pointerId);
    if (activePointers.size === 0) {
      down = null;
      hadMultiTouch = false;
    }
  };
  const onUp = (ev: PointerEvent) => {
    activePointers.delete(ev.pointerId);
    if (hadMultiTouch) {
      if (activePointers.size === 0) hadMultiTouch = false;
      down = null;
      return;
    }
    if (!down || down.id !== ev.pointerId) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
    const isTouch = down.isTouch;
    down = null;
    if (moved > (isTouch ? 14 : 6)) return;
    const picked = pick(ev.clientX, ev.clientY, isTouch);
    opts.onSelect(picked ? picked.zone : null);
    if (picked) opts.onBoneTap?.(picked.zone, picked.point);
  };
  const onContextLost = (ev: Event) => { ev.preventDefault(); };
  const onContextRestored = () => { request(); };
  renderer.domElement.addEventListener("pointerdown", onDown);
  renderer.domElement.addEventListener("pointerup", onUp);
  renderer.domElement.addEventListener("pointercancel", onCancel);
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
  controls.addEventListener("change", request);

  // ---------- vistas con transición ----------
  let tween: { from: T.Vector3; to: T.Vector3; fromT: T.Vector3; toT: T.Vector3; k: number } | null = null;
  const setView = (view: string) => {
    const v = opts.views[view];
    if (!v) return;
    currentView = view;
    tween = {
      from: camera.position.clone(), to: new THREE.Vector3(...v.pos),
      fromT: controls.target.clone(), toT: new THREE.Vector3(...v.target), k: 0,
    };
    opts.onView?.(view);
    request();
  };
  const resetView = () => setView(currentView);

  // ---------- bucle bajo demanda ----------
  const loop = () => {
    raf = 0;
    if (disposed || hidden) return;
    let active = false;
    for (const tick of tickers) if (tick()) active = true;
    if (tween) {
      tween.k = Math.min(1, tween.k + 0.06);
      const e = (1 - Math.cos(Math.PI * tween.k)) / 2;
      camera.position.lerpVectors(tween.from, tween.to, e);
      controls.target.lerpVectors(tween.fromT, tween.toT, e);
      if (tween.k >= 1) tween = null;
      active = true;
    }
    const moving = controls.update();
    if (controls.autoRotate && !tween) active = true;
    if (dirty || moving || active) {
      renderer.render(scene, camera);
      projectLandmarks();
      dirty = false;
    }
    if (dirty || moving || active) schedule();
  };
  loopFn = loop;
  const onVisibility = () => {
    hidden = typeof document !== "undefined" ? document.hidden : false;
    if (hidden) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    } else {
      request();
    }
  };
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibility);
  }
  schedule();

  const observer = new ResizeObserver(() => {
    renderer.setSize(width(), height());
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    request();
  });
  observer.observe(container);

  // ---------- instrumental quirúrgico 3D interactivo ----------
  const toolGroup = new THREE.Group();
  scene.add(toolGroup);

  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38d9c0, transparent: true, opacity: 0.88, depthTest: false });
  const beaconCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthTest: false });
  const beaconAxisMat = new THREE.MeshBasicMaterial({ color: 0x38d9c0, transparent: true, opacity: 0.48 });
  const beaconHitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  owned.push(beaconMat, beaconCoreMat, beaconAxisMat, beaconHitMat);

  const beaconGroup = new THREE.Group();
  beaconGroup.visible = false;
  const beaconRingGeo = new THREE.TorusGeometry(0.45, 0.045, 12, 32);
  const beaconCoreGeo = new THREE.SphereGeometry(0.13, 14, 12);
  const beaconAxisGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.35, 10);
  const beaconHitGeo = new THREE.SphereGeometry(0.95, 12, 10);
  owned.push(beaconRingGeo, beaconCoreGeo, beaconAxisGeo, beaconHitGeo);

  const beaconRing = new THREE.Mesh(beaconRingGeo, beaconMat);
  beaconRing.rotation.x = Math.PI / 2;
  const beaconCore = new THREE.Mesh(beaconCoreGeo, beaconCoreMat);
  const beaconAxis = new THREE.Mesh(beaconAxisGeo, beaconAxisMat);
  beaconAxis.position.y = -0.55;
  const beaconHit = new THREE.Mesh(beaconHitGeo, beaconHitMat);
  beaconHitMesh = beaconHit;
  beaconGroup.add(beaconRing, beaconCore, beaconAxis, beaconHit);
  toolGroup.add(beaconGroup);

  const drillMarkersGroup = new THREE.Group();
  toolGroup.add(drillMarkersGroup);
  const drillMarkerItems: { group: T.Group; disposables: { dispose(): void }[] }[] = [];
  const clearDrillMarkers = () => {
    while (drillMarkerItems.length) {
      const item = drillMarkerItems.pop()!;
      drillMarkersGroup.remove(item.group);
      item.disposables.forEach((d) => d.dispose());
    }
    request();
  };
  const addDrillMarker = (pos: Vec3, dir: Vec3) => {
    if (drillMarkerItems.length >= 12) {
      const oldest = drillMarkerItems.shift()!;
      drillMarkersGroup.remove(oldest.group);
      oldest.disposables.forEach((d) => d.dispose());
    }
    const mg = new THREE.Group();
    mg.position.set(...pos);
    const vDir = new THREE.Vector3(...dir);
    const approach = vDir.lengthSq() > 1e-6 ? vDir.clone().normalize().negate() : new THREE.Vector3(0, 1, 0);
    mg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), approach);
    const holeGeo = new THREE.CircleGeometry(0.12, 14);
    const rimGeo = new THREE.TorusGeometry(0.14, 0.032, 8, 18);
    const holeMat = new THREE.MeshBasicMaterial({ color: 0x0b161a, side: THREE.DoubleSide });
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x38d9c0 });
    const hole = new THREE.Mesh(holeGeo, holeMat);
    hole.rotation.x = Math.PI / 2;
    hole.position.y = 0.02;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.025;
    mg.add(hole, rim);
    drillMarkersGroup.add(mg);
    drillMarkerItems.push({ group: mg, disposables: [holeGeo, rimGeo, holeMat, rimMat] });
    request();
  };

  type ActiveRipple = {
    mesh: T.Mesh;
    geo: T.BufferGeometry;
    mat: T.MeshBasicMaterial;
    startMs: number;
    durationMs: number;
  };
  let activeRipple: ActiveRipple | null = null;
  const disposeRipple = () => {
    if (!activeRipple) return;
    toolGroup.remove(activeRipple.mesh);
    activeRipple.geo.dispose();
    activeRipple.mat.dispose();
    activeRipple = null;
    request();
  };
  const playTapRipple = (pos: Vec3, kind: "ok" | "warn" = "ok") => {
    disposeRipple();
    const geo = new THREE.TorusGeometry(0.28, 0.035, 8, 24);
    const mat = new THREE.MeshBasicMaterial({
      color: kind === "warn" ? 0xf59e0b : 0x38d9c0,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(camera.position);
    mesh.scale.setScalar(0.6);
    toolGroup.add(mesh);
    activeRipple = { mesh, geo, mat, startMs: performance.now(), durationMs: 420 };
    request();
  };

  let beaconPhase = 0;
  let tempWireGroup: T.Group | null = null;
  const tempWireOwned: { dispose(): void }[] = [];
  const disposeTempWire = () => {
    if (tempWireGroup) {
      toolGroup.remove(tempWireGroup);
      tempWireGroup = null;
    }
    while (tempWireOwned.length) tempWireOwned.pop()?.dispose();
  };

  type ActiveToolAnim = {
    group: T.Group;
    tool: InstrumentAnimKind;
    parts: T.Object3D[];
    disposables: { dispose(): void }[];
    startMs: number;
    durationMs: number;
  };
  let activeToolAnim: ActiveToolAnim | null = null;
  const disposeToolAnim = () => {
    if (!activeToolAnim) return;
    toolGroup.remove(activeToolAnim.group);
    activeToolAnim.disposables.forEach((d) => d.dispose());
    activeToolAnim = null;
    request();
  };

  const setTargetBeacon = (spec: BeaconSpec) => {
    if (!spec) {
      beaconGroup.visible = false;
      currentBeaconPos = null;
      request();
      return;
    }
    beaconGroup.visible = true;
    currentBeaconPos = [...spec.pos];
    beaconGroup.position.set(...spec.pos);
    const dir = new THREE.Vector3(...spec.dir);
    if (dir.lengthSq() > 1e-6) {
      // Alinea el eje +Y del beacon hacia afuera de la superficie (-dir = eje de aproximación del instrumento)
      const approach = dir.clone().normalize().negate();
      beaconGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), approach);
    } else {
      beaconGroup.quaternion.identity();
    }
    request();
  };

  const setTempWire = (spec: TempWireSpec) => {
    disposeTempWire();
    if (!spec) {
      request();
      return;
    }
    const va = new THREE.Vector3(...spec.from);
    const vb = new THREE.Vector3(...spec.to);
    const diff = vb.clone().sub(va);
    const len = Math.max(0.25, diff.length());
    const wireGeo = new THREE.CylinderGeometry(0.055, 0.055, len, 12);
    const tipGeo = new THREE.ConeGeometry(0.065, 0.22, 12);
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xd9e4ef,
      metalness: 0.88,
      roughness: 0.2,
    });
    tempWireOwned.push(wireGeo, tipGeo, wireMat);

    const g = new THREE.Group();
    const shaft = new THREE.Mesh(wireGeo, wireMat);
    shaft.position.copy(va.clone().add(vb).multiplyScalar(0.5));
    const unit = diff.normalize();
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);

    const tip = new THREE.Mesh(tipGeo, wireMat);
    tip.position.copy(vb.clone().addScaledVector(unit, 0.11));
    tip.quaternion.copy(shaft.quaternion);

    g.add(shaft, tip);
    toolGroup.add(g);
    tempWireGroup = g;
    request();
  };

  const playInstrumentAnim = (spec: ToolAnimSpec) => {
    disposeToolAnim();
    const g = new THREE.Group();
    g.position.set(...spec.pos);
    const dir = new THREE.Vector3(...spec.dir);
    const approach = dir.lengthSq() > 1e-6 ? dir.clone().normalize().negate() : new THREE.Vector3(0, 1, 0);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), approach);

    const disposables: { dispose(): void }[] = [];
    const parts: T.Object3D[] = [];
    const steelToolMat = new THREE.MeshStandardMaterial({ color: 0xcfd9e3, metalness: 0.88, roughness: 0.22 });
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x12786a, metalness: 0.2, roughness: 0.45 });
    const goldToolMat = new THREE.MeshStandardMaterial({ color: 0xc9a84c, metalness: 0.82, roughness: 0.28 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x38d9c0, transparent: true, opacity: 0.55 });
    disposables.push(steelToolMat, handleMat, goldToolMat, glowMat);

    const addGeo = <G extends T.BufferGeometry>(geo: G) => { disposables.push(geo); return geo; };

    if (spec.tool === "clamp") {
      const jawGeo = addGeo(new THREE.TorusGeometry(0.75, 0.08, 10, 22, Math.PI * 0.72));
      const handleGeo = addGeo(new THREE.CylinderGeometry(0.06, 0.07, 1.8, 10));
      const leftArm = new THREE.Group();
      const j1 = new THREE.Mesh(jawGeo, steelToolMat);
      j1.rotation.z = -Math.PI * 0.15;
      const h1 = new THREE.Mesh(handleGeo, goldToolMat);
      h1.position.set(-0.25, 1.4, 0);
      leftArm.add(j1, h1);

      const rightArm = new THREE.Group();
      const j2 = new THREE.Mesh(jawGeo, steelToolMat);
      j2.rotation.y = Math.PI;
      j2.rotation.z = -Math.PI * 0.15;
      const h2 = new THREE.Mesh(handleGeo, goldToolMat);
      h2.position.set(0.25, 1.4, 0);
      rightArm.add(j2, h2);

      g.add(leftArm, rightArm);
      parts.push(leftArm, rightArm);
    } else if (spec.tool === "kwire") {
      const wireGeo = addGeo(new THREE.CylinderGeometry(0.055, 0.055, 3.2, 10));
      const chuckGeo = addGeo(new THREE.CylinderGeometry(0.22, 0.16, 0.85, 14));
      const runner = new THREE.Group();
      const shaft = new THREE.Mesh(wireGeo, steelToolMat);
      shaft.position.y = 1.1;
      const chuck = new THREE.Mesh(chuckGeo, handleMat);
      chuck.position.y = 2.65;
      runner.add(shaft, chuck);
      g.add(runner);
      parts.push(runner);
    } else if (spec.tool === "drill") {
      const sleeveGeo = addGeo(new THREE.CylinderGeometry(0.2, 0.2, 1.15, 14, 1, true));
      const bitGeo = addGeo(new THREE.CylinderGeometry(0.075, 0.065, 2.7, 10));
      const bodyGeo = addGeo(new THREE.CylinderGeometry(0.34, 0.26, 0.9, 16));
      const sleeve = new THREE.Mesh(sleeveGeo, goldToolMat);
      sleeve.position.y = 0.65;
      const bitGroup = new THREE.Group();
      const bit = new THREE.Mesh(bitGeo, steelToolMat);
      bit.position.y = 1.25;
      const chuck = new THREE.Mesh(bodyGeo, handleMat);
      chuck.position.y = 2.65;
      bitGroup.add(bit, chuck);
      g.add(sleeve, bitGroup);
      parts.push(bitGroup);
    } else if (spec.tool === "depth-gauge") {
      const barrelGeo = addGeo(new THREE.CylinderGeometry(0.16, 0.16, 1.7, 12));
      const probeGeo = addGeo(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 8));
      const hookGeo = addGeo(new THREE.BoxGeometry(0.22, 0.05, 0.06));
      const barrel = new THREE.Mesh(barrelGeo, handleMat);
      barrel.position.y = 1.45;
      const probeGroup = new THREE.Group();
      const probe = new THREE.Mesh(probeGeo, steelToolMat);
      probe.position.y = 0.7;
      const hook = new THREE.Mesh(hookGeo, goldToolMat);
      hook.position.set(0.08, -0.35, 0);
      probeGroup.add(probe, hook);
      g.add(barrel, probeGroup);
      parts.push(probeGroup);
    } else if (spec.tool === "screwdriver") {
      const shaftGeo = addGeo(new THREE.CylinderGeometry(0.08, 0.065, 2.0, 10));
      const gripGeo = addGeo(new THREE.CylinderGeometry(0.28, 0.22, 1.1, 14));
      const collarGeo = addGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 14));
      const driver = new THREE.Group();
      const shaft = new THREE.Mesh(shaftGeo, steelToolMat);
      shaft.position.y = 1.05;
      const grip = new THREE.Mesh(gripGeo, handleMat);
      grip.position.y = 2.45;
      const collar = new THREE.Mesh(collarGeo, goldToolMat);
      collar.position.y = 1.9;
      driver.add(shaft, grip, collar);
      g.add(driver);
      parts.push(driver);
    } else if (spec.tool === "caliper") {
      const stemGeo = addGeo(new THREE.CylinderGeometry(0.08, 0.09, 2.2, 10));
      const headGeo = addGeo(new THREE.SphereGeometry(0.45, 16, 12));
      const rasp = new THREE.Group();
      const stem = new THREE.Mesh(stemGeo, steelToolMat);
      stem.position.y = 1.35;
      const head = new THREE.Mesh(headGeo, goldToolMat);
      head.position.y = 0.15;
      rasp.add(stem, head);
      g.add(rasp);
      parts.push(rasp);
    } else if (spec.tool === "carm") {
      const ringGeo = addGeo(new THREE.TorusGeometry(0.64, 0.04, 10, 28));
      const beamGeo = addGeo(new THREE.CylinderGeometry(0.95, 0.35, 2.4, 24, 1, true));
      const scan = new THREE.Group();
      const ring = new THREE.Mesh(ringGeo, glowMat);
      ring.rotation.x = Math.PI / 2;
      const beam = new THREE.Mesh(beamGeo, glowMat);
      beam.position.y = 0.7;
      scan.add(ring, beam);
      g.add(scan);
      parts.push(scan);
    } else {
      // "implant": destello de acoplamiento
      const haloGeo = addGeo(new THREE.TorusGeometry(0.65, 0.06, 10, 28));
      const halo = new THREE.Mesh(haloGeo, glowMat);
      halo.rotation.x = Math.PI / 2;
      g.add(halo);
      parts.push(halo);
    }

    toolGroup.add(g);
    activeToolAnim = {
      group: g,
      tool: spec.tool,
      parts,
      disposables,
      startMs: performance.now(),
      durationMs: 1150,
    };
    request();
  };

  tickers.push(() => {
    let busy = false;
    if (beaconGroup.visible) {
      beaconPhase += 0.08;
      const s = 1 + 0.16 * Math.sin(beaconPhase);
      beaconRing.scale.setScalar(s);
      beaconMat.opacity = 0.62 + 0.32 * Math.cos(beaconPhase);
      busy = true;
    }
    if (activeToolAnim) {
      const p = Math.min(1, (performance.now() - activeToolAnim.startMs) / activeToolAnim.durationMs);
      const { tool, parts } = activeToolAnim;
      if (tool === "clamp" && parts.length === 2) {
        const angle = (1 - Math.sin(p * Math.PI * 0.5)) * 0.38;
        parts[0].rotation.z = angle;
        parts[1].rotation.z = -angle;
      } else if ((tool === "drill" || tool === "kwire") && parts[0]) {
        parts[0].position.y = 0.55 * (1 - Math.sin(p * Math.PI));
        parts[0].rotation.y = p * Math.PI * 10;
      } else if (tool === "depth-gauge" && parts[0]) {
        parts[0].position.y = -0.65 * Math.sin(p * Math.PI);
      } else if (tool === "screwdriver" && parts[0]) {
        parts[0].rotation.y = p * Math.PI * 6;
        parts[0].position.y = 0.25 * (1 - p);
      } else if (tool === "caliper" && parts[0]) {
        parts[0].position.y = 0.32 * Math.sin(p * Math.PI * 3);
      } else if ((tool === "carm" || tool === "implant") && parts[0]) {
        parts[0].scale.setScalar(0.85 + 0.45 * Math.sin(p * Math.PI));
      }
      if (p >= 1) {
        disposeToolAnim();
      } else {
        busy = true;
      }
    }
    if (activeRipple) {
      const rp = Math.min(1, (performance.now() - activeRipple.startMs) / activeRipple.durationMs);
      activeRipple.mesh.lookAt(camera.position);
      activeRipple.mesh.scale.setScalar(0.6 + 2.0 * rp);
      activeRipple.mat.opacity = 0.95 * (1 - rp);
      if (rp >= 1) {
        disposeRipple();
      } else {
        busy = true;
      }
    }
    if (activeChipBurst) {
      const dt = 0.016;
      const cp = Math.min(1, (performance.now() - activeChipBurst.startMs) / activeChipBurst.durationMs);
      for (const chip of activeChipBurst.chips) {
        chip.vy -= 9.5 * dt;
        chip.mesh.position.x += chip.vx * dt;
        chip.mesh.position.y += chip.vy * dt;
        chip.mesh.position.z += chip.vz * dt;
        chip.mesh.rotation.x += 0.25;
        chip.mesh.rotation.y += 0.32;
        chip.mesh.scale.setScalar(Math.max(0.05, 1 - cp * 0.85));
      }
      activeChipBurst.mat.opacity = 0.95 * (1 - cp);
      if (cp >= 1) {
        disposeChips();
      } else {
        busy = true;
      }
    }
    return busy;
  });

  // ---------- partículas óseas, estructuras neurovasculares y regla 3D ----------
  type ChipItem = { mesh: T.Mesh; vx: number; vy: number; vz: number };
  let activeChipBurst: {
    group: T.Group;
    chips: ChipItem[];
    geo: T.BufferGeometry;
    mat: T.MeshStandardMaterial;
    startMs: number;
    durationMs: number;
  } | null = null;
  const disposeChips = () => {
    if (!activeChipBurst) return;
    toolGroup.remove(activeChipBurst.group);
    activeChipBurst.geo.dispose();
    activeChipBurst.mat.dispose();
    activeChipBurst = null;
    request();
  };
  const playBoneChips = (pos: Vec3, dir: Vec3) => {
    disposeChips();
    const g = new THREE.Group();
    const geo = new THREE.OctahedronGeometry(0.065, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0xede2cc, roughness: 0.78, transparent: true, opacity: 0.95 });
    const vDir = new THREE.Vector3(...dir);
    const out = vDir.lengthSq() > 1e-6 ? vDir.clone().normalize().negate() : new THREE.Vector3(0, 1, 0);
    const chips: ChipItem[] = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(pos[0], pos[1], pos[2]);
      const angle = (i / 14) * Math.PI * 2 + (i % 3) * 0.35;
      const spread = 1.1 + (i % 4) * 0.55;
      const vx = out.x * 2.2 + Math.cos(angle) * spread;
      const vy = out.y * 2.2 + 1.4 + (i % 3) * 0.45;
      const vz = out.z * 2.2 + Math.sin(angle) * spread;
      g.add(m);
      chips.push({ mesh: m, vx, vy, vz });
    }
    toolGroup.add(g);
    activeChipBurst = { group: g, chips, geo, mat, startMs: performance.now(), durationMs: 680 };
    request();
  };

  const riskGroup = new THREE.Group();
  riskGroup.visible = false;
  scene.add(riskGroup);
  const riskDisposables: { dispose(): void }[] = [];
  const clearRiskMeshes = () => {
    while (riskGroup.children.length) riskGroup.remove(riskGroup.children[0]);
    while (riskDisposables.length) riskDisposables.pop()?.dispose();
  };
  const setRiskStructures = (items: AnatomyRiskStructure[]) => {
    clearRiskMeshes();
    const matByKind: Record<AnatomyRiskStructure["kind"], T.MeshPhysicalMaterial> = {
      artery: new THREE.MeshPhysicalMaterial({ color: 0xc92a3a, roughness: 0.35, metalness: 0.05, clearcoat: 0.4, transparent: true, opacity: 0.88 }),
      nerve: new THREE.MeshPhysicalMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.02, clearcoat: 0.3, transparent: true, opacity: 0.9 }),
      tendon: new THREE.MeshPhysicalMaterial({ color: 0xdcd7c9, roughness: 0.5, metalness: 0.04, sheen: 0.4, transparent: true, opacity: 0.85 }),
    };
    riskDisposables.push(matByKind.artery, matByKind.nerve, matByKind.tendon);
    for (const item of items) {
      if (item.points.length < 2) continue;
      const curve = new THREE.CatmullRomCurve3(item.points.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(curve, 28, item.radius, 10, false);
      riskDisposables.push(geo);
      const mesh = new THREE.Mesh(geo, matByKind[item.kind]);
      riskGroup.add(mesh);
    }
    request();
  };
  const setRiskVisible = (on: boolean) => {
    riskGroup.visible = on;
    request();
  };

  const measureGroup = new THREE.Group();
  toolGroup.add(measureGroup);
  const measureDisposables: { dispose(): void }[] = [];
  const clearMeasure = () => {
    while (measureGroup.children.length) measureGroup.remove(measureGroup.children[0]);
    while (measureDisposables.length) measureDisposables.pop()?.dispose();
  };
  const setMeasureSegment = (from: Vec3 | null, to: Vec3 | null) => {
    clearMeasure();
    if (!from) {
      request();
      return;
    }
    const pinGeo = new THREE.SphereGeometry(0.14, 14, 12);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, depthTest: false });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x38d9c0, depthTest: false });
    measureDisposables.push(pinGeo, pinMat, lineMat);
    const p1 = new THREE.Mesh(pinGeo, pinMat);
    p1.position.set(...from);
    measureGroup.add(p1);

    if (to) {
      const p2 = new THREE.Mesh(pinGeo, pinMat);
      p2.position.set(...to);
      measureGroup.add(p2);

      const va = new THREE.Vector3(...from);
      const vb = new THREE.Vector3(...to);
      const diff = vb.clone().sub(va);
      const len = diff.length();
      if (len > 1e-4) {
        const cylGeo = new THREE.CylinderGeometry(0.045, 0.045, len, 10);
        measureDisposables.push(cylGeo);
        const bar = new THREE.Mesh(cylGeo, lineMat);
        bar.position.copy(va.clone().add(vb).multiplyScalar(0.5));
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
        measureGroup.add(bar);
      }
    }
    request();
  };

  const setCameraLocked = (locked: boolean) => {
    controls.enableRotate = !locked;
    controls.enableZoom = true;
    request();
  };

  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 10);
  const setClipPlane = (spec: ClipPlaneSpec) => {
    if (!spec) {
      if (boneMat.clippingPlanes && boneMat.clippingPlanes.length > 0) {
        boneMat.clippingPlanes = [];
        boneMat.needsUpdate = true;
      }
      request();
      return;
    }
    if (spec.axis === "x") clipPlane.normal.set(-1, 0, 0);
    else if (spec.axis === "y") clipPlane.normal.set(0, -1, 0);
    else clipPlane.normal.set(0, 0, -1);
    clipPlane.constant = spec.value;
    if (!boneMat.clippingPlanes || boneMat.clippingPlanes.length === 0) {
      boneMat.clippingPlanes = [clipPlane];
      boneMat.needsUpdate = true;
    }
    request();
  };

  const setBoneQuality = (quality: BoneQuality) => {
    if (boneQuality === quality) return;
    boneQuality = quality;
    syncMaterials();
    request();
  };

  const setLandmarkProjector = (
    pins: { id: string; pos: Vec3 }[],
    cb: ((pts: ProjectedPin[]) => void) | null,
  ) => {
    landmarkPins = pins;
    onProjectLandmarks = cb;
    projectLandmarks();
    request();
  };

  const captureSnapshot = (): string | null => {
    if (disposed) return null;
    renderer.render(scene, camera);
    try {
      return renderer.domElement.toDataURL("image/png");
    } catch {
      return null;
    }
  };

  return {
    scene, entries, boneMat, steelMat,
    toGeometry, material, addEntry, removeEntry, repaintAll, request, cylinderBetween, setView, resetView,
    setTargetBeacon, setTempWire, playInstrumentAnim, setCameraLocked, playTapRipple, addDrillMarker, clearDrillMarkers,
    playBoneChips, setRiskStructures, setRiskVisible, setMeasureSegment,
    setBoneQuality, setClipPlane, setLandmarkProjector, captureSnapshot,
    /** Registra una función que se llama en cada cuadro; si devuelve true se vuelve a dibujar. */
    addTicker(fn: () => boolean) { tickers.push(fn); },
    setSelected(zone: string | null) { selected = zone; repaintAll(); },
    setAutoRotate(on: boolean) {
      if (controls.autoRotate === on) return;
      controls.autoRotate = on;
      request();
    },
    setRenderMode(mode: RenderMode) {
      if (renderMode === mode) return;
      renderMode = mode;
      syncMaterials();
      repaintAll();
    },
    setBoneTranslucent(on: boolean) {
      if (userTranslucent === on) return;
      userTranslucent = on;
      syncMaterials();
      request();
    },
    setImplantTranslucent(on: boolean) {
      if (implantTranslucent === on) return;
      implantTranslucent = on;
      syncMaterials();
      request();
    },
    dispose() {
      disposed = true;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibility);
      }
      observer.disconnect();
      disposeToolAnim();
      disposeTempWire();
      disposeRipple();
      disposeChips();
      clearDrillMarkers();
      clearRiskMeshes();
      clearMeasure();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointercancel", onCancel);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      controls.dispose();
      owned.forEach((o) => o.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export type Stage = ReturnType<typeof createStage>;

/** Lo que el componente necesita de la escena de cualquier región. */
export type SceneController = {
  setFracture(id: string): void;
  setReduced(reduced: boolean): void;
  setReduction(amount: number): void;
  setImplants(on: Set<string>): void;
  setSelected(zone: string | null): void;
  setView(view: string): void;
  resetView(): void;
  setAutoRotate(on: boolean): void;
  setRenderMode(mode: RenderMode): void;
  setBoneTranslucent(on: boolean): void;
  setTargetBeacon?(spec: BeaconSpec): void;
  setTempWire?(spec: TempWireSpec): void;
  playInstrumentAnim?(spec: ToolAnimSpec): void;
  setCameraLocked?(locked: boolean): void;
  playTapRipple?(pos: Vec3, kind?: "ok" | "warn"): void;
  addDrillMarker?(pos: Vec3, dir: Vec3): void;
  clearDrillMarkers?(): void;
  playBoneChips?(pos: Vec3, dir: Vec3): void;
  setRiskStructures?(items: AnatomyRiskStructure[]): void;
  setRiskVisible?(on: boolean): void;
  setMeasureSegment?(from: Vec3 | null, to: Vec3 | null): void;
  setBoneQuality?(quality: BoneQuality): void;
  setClipPlane?(spec: ClipPlaneSpec): void;
  setLandmarkProjector?(pins: { id: string; pos: Vec3 }[], cb: ((pts: ProjectedPin[]) => void) | null): void;
  captureSnapshot?(): string | null;
  dispose(): void;
};
export type SceneCallbacks = {
  onSelect(zone: string | null): void;
  onBoneTap?(zone: string, point: Vec3): void;
};
export type SceneFactory = (THREE: Three, OrbitControls: typeof OrbitControlsType, container: HTMLElement, callbacks: SceneCallbacks) => SceneController;
