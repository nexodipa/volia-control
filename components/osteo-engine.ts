// Motor 3D común de las regiones del Atlas de osteosíntesis: renderizador, cámara, selección por toque, pintura de
// la zona elegida, vistas con transición y bucle de dibujo. Cada región (radio, tibia...) arma su esqueleto,
// sus fracturas y sus implantes encima de este motor. Recibe el módulo `three` ya cargado.
import type * as T from "three";
import type { OrbitControls as OrbitControlsType } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { MeshData } from "../lib/osteo-geometry.ts";
import {
  boneNoise3D, classifyBoneSurface, computeBoneUVs, createSurgicalTextures, weldSmoothNormals,
} from "./osteo-textures.ts";

export type Three = typeof T;
export type Vec3 = [number, number, number];
export type ViewDef = { pos: Vec3; target: Vec3 };
export type ZoneRule = string | ((x: number, y: number, z: number) => string);
export type Entry = { mesh: T.Mesh; rule: ZoneRule; base: Vec3; isBone?: boolean };
export type RenderMode = "anatomico" | "fluoroscopia";

export const COLORS = {
  background: 0x15191b,
  xrayBg: 0x05090d,
  bone: [0.91, 0.87, 0.79] as Vec3,
  boneDark: [0.8, 0.74, 0.62] as Vec3,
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
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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
  scene.add(new THREE.HemisphereLight(0xf6f8fa, 0x242a2e, 0.72));
  const key = new THREE.DirectionalLight(0xfff5e8, 1.55);
  key.position.set(6, 9, 12);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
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
  const fill = new THREE.DirectionalLight(0xd9ecff, 0.5);
  fill.position.set(-7, 2, 4);
  camera.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.55);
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
  let userTranslucent = false;
  let implantTranslucent = false;
  let currentView = opts.first;
  let dirty = true;
  const request = () => { dirty = true; };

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
  boneMat.roughnessMap = textures.boneRoughnessMap;
  boneMat.clearcoat = 0.09;
  boneMat.clearcoatRoughness = 0.48;
  boneMat.sheen = 0.22;
  boneMat.sheenRoughness = 0.65;
  boneMat.sheenColor = new THREE.Color(0xfff4e0);
  boneMat.envMapIntensity = 0.55;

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
    boneMat.transparent = translucent;
    boneMat.opacity = xray ? 0.34 : userTranslucent ? 0.45 : implantTranslucent ? 0.55 : 1;
    boneMat.depthWrite = !translucent;
    boneMat.emissive.setHex(xray ? 0x102836 : 0x000000);
    boneMat.roughness = xray ? 0.9 : 0.72;
    boneMat.clearcoat = xray ? 0 : 0.09;
    boneMat.sheen = xray ? 0 : 0.22;
    boneMat.envMapIntensity = xray ? 0.15 : 0.55;
    boneMat.map = xray ? null : textures.boneAlbedoMap;
    boneMat.bumpMap = xray ? null : textures.boneBumpMap;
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

  const paint = (e: Entry) => {
    const g = e.mesh.geometry;
    const pos = g.getAttribute("position");
    const norm = g.getAttribute("normal");
    const col = g.getAttribute("color");
    const xray = renderMode === "fluoroscopia";
    const isBone = e.isBone ?? e.mesh.material === boneMat;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const zone = typeof e.rule === "function" ? e.rule(x, y, z) : e.rule;
      let c: Vec3;
      if (zone === selected) {
        c = COLORS.selected;
      } else if (xray) {
        c = isBone ? COLORS.xrayBone : COLORS.xrayImplant;
      } else if (isBone && norm) {
        const nx = norm.getX(i), ny = norm.getY(i);
        const surface = classifyBoneSurface(zone, nx, ny);
        const n = boneNoise3D(x, y, z);
        if (surface === "cartilage") {
          const s = 0.96 + 0.06 * n;
          c = [0.86 * s, 0.90 * s, 0.93 * s];
        } else if (surface === "trabecular") {
          const s = 0.86 + 0.24 * n;
          c = [0.76 * s, 0.60 * s, 0.46 * s];
        } else if (surface === "metaphysis") {
          const s = 0.92 + 0.12 * n;
          c = [0.90 * s, 0.84 * s, 0.72 * s];
        } else {
          const shade = (0.91 + 0.13 * n) * (0.96 + 0.05 * ny);
          c = [e.base[0] * shade, e.base[1] * shade, e.base[2] * shade];
        }
      } else {
        c = e.base;
      }
      col.setXYZ(i, c[0], c[1], c[2]);
    }
    col.needsUpdate = true;
  };
  const addEntry = (mesh: T.Mesh, rule: ZoneRule, base: Vec3, parent: T.Object3D) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const e: Entry = { mesh, rule, base, isBone: mesh.material === boneMat };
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
  let down: { x: number; y: number } | null = null;
  const visibleChain = (o: T.Object3D | null) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

  const pick = (clientX: number, clientY: number): string | null => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(entries.map((e) => e.mesh).filter((m) => visibleChain(m)), false);
    if (!hits.length) return null;
    const hit = hits[0];
    const entry = entries.find((e) => e.mesh === hit.object);
    if (!entry) return null;
    if (typeof entry.rule !== "function") return entry.rule;
    const local = entry.mesh.worldToLocal(hit.point.clone());
    return entry.rule(local.x, local.y, local.z);
  };
  const onDown = (ev: PointerEvent) => { down = { x: ev.clientX, y: ev.clientY }; };
  const onUp = (ev: PointerEvent) => {
    if (!down) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
    down = null;
    if (moved > 5) return;
    opts.onSelect(pick(ev.clientX, ev.clientY));
  };
  const onContextLost = (ev: Event) => { ev.preventDefault(); };
  const onContextRestored = () => { request(); };
  renderer.domElement.addEventListener("pointerdown", onDown);
  renderer.domElement.addEventListener("pointerup", onUp);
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

  // ---------- bucle ----------
  let raf = 0;
  let disposed = false;
  const loop = () => {
    if (disposed) return;
    raf = requestAnimationFrame(loop);
    for (const tick of tickers) if (tick()) request();
    if (tween) {
      tween.k = Math.min(1, tween.k + 0.06);
      const e = (1 - Math.cos(Math.PI * tween.k)) / 2;
      camera.position.lerpVectors(tween.from, tween.to, e);
      controls.target.lerpVectors(tween.fromT, tween.toT, e);
      if (tween.k >= 1) tween = null;
      request();
    }
    const moving = controls.update();
    if (controls.autoRotate && !tween) request();
    if (dirty || moving) {
      renderer.render(scene, camera);
      dirty = false;
    }
  };
  loop();

  const observer = new ResizeObserver(() => {
    renderer.setSize(width(), height());
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    request();
  });
  observer.observe(container);

  return {
    scene, entries, boneMat, steelMat,
    toGeometry, material, addEntry, removeEntry, repaintAll, request, cylinderBetween, setView, resetView,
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
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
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
  dispose(): void;
};
export type SceneCallbacks = { onSelect(zone: string | null): void };
export type SceneFactory = (THREE: Three, OrbitControls: typeof OrbitControlsType, container: HTMLElement, callbacks: SceneCallbacks) => SceneController;
