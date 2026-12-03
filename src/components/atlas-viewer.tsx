"use client";

import Link from "next/link";
import { AtlasTour } from "@/components/atlas-tour";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { AnatomyPracticeSession } from "@/lib/anatomy-practice";
import Image from "next/image";
import {
  AnatomyPractice,
  type AtlasPracticePresentation,
} from "@/components/anatomy-practice";
import { type AtlasMode, type AtlasTourId } from "@/lib/atlas-location";
import {
  ATLAS_SELECTION_KEY,
  parseAtlasSelections,
} from "@/lib/atlas-selections";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import manifest from "@/content/generated/anatomy-meshes.json";
import { getAnatomy } from "@/content/anatomy";
import { isPubliclyReadableItem } from "@/lib/editorial";
import {
  atlasViews,
  airwayStops,
  revealStructure,
  isSelectionGesture,
  type AtlasViewId,
} from "@/lib/atlas-exploration";
import { loadAtlasBytes } from "@/lib/atlas-loading";
import { ATLAS_LAYERS, visibleMeshIds } from "@/lib/atlas-model";
import {
  atlasFocusDisplay,
  circulationFocusVisibility,
  circulationOxygenation,
} from "@/lib/atlas-circulation";

type MeshInfo = (typeof manifest.meshes)[number];

const MESHES: MeshInfo[] = manifest.meshes;
const BY_ID = new Map(MESHES.map((mesh) => [mesh.mesh, mesh]));
const PRESENT = new Set(MESHES.flatMap((mesh) => mesh.layers));

const cameraLabels = {
  anterior: "Front",
  posterior: "Back",
  left: "Patient’s left",
  right: "Patient’s right",
  superior: "Above",
} as const;
type ViewName = keyof typeof cameraLabels;
const cameraViews = Object.keys(cameraLabels) as ViewName[];

function colorForLayers(layers: string[], mesh?: string): THREE.Color {
  const oxygenation = mesh ? circulationOxygenation(mesh) : null;
  if (oxygenation)
    return new THREE.Color(oxygenation === "poorer" ? "#527fbd" : "#d76a65");
  if (layers.includes("respiratory")) return new THREE.Color("#d9b7b0");
  if (layers.includes("coronary")) return new THREE.Color("#8d3030");
  if (layers.includes("veins")) return new THREE.Color("#3d5f8a");
  if (layers.includes("arteries") || layers.includes("cardiovascular"))
    return new THREE.Color("#b94a48");
  if (layers.includes("skeletal") || layers.includes("cartilage"))
    return new THREE.Color("#e6d7c3");
  if (layers.includes("muscular")) return new THREE.Color("#c4786a");
  if (layers.includes("digestive")) return new THREE.Color("#c4a574");
  return new THREE.Color("#d7c3b0");
}

function readSavedViews() {
  return parseAtlasSelections(
    JSON.parse(window.localStorage.getItem(ATLAS_SELECTION_KEY) || "{}"),
  );
}
function disposeModel(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    materials.forEach((material) => material.dispose());
  });
}

export function AtlasViewer({
  highlight,
  focusRevision = 0,
  mode = "explore",
  tour = "airway",
  onTourChange,
  onModeChange,
  recordHref = (id: string) => `/atlas/${id}`,
  onSelectionChange,
  practiceSession,
  onPracticeSessionChange,
  onRetry,
}: {
  highlight?: string;
  focusRevision?: number;
  mode?: AtlasMode;
  tour?: AtlasTourId;
  onTourChange: (tour: AtlasTourId) => void;
  onModeChange?: (mode: AtlasMode) => void;
  recordHref?: (id: string) => string;
  onSelectionChange: (mesh: string) => void;
  practiceSession: AnatomyPracticeSession | null;
  onPracticeSessionChange: Dispatch<
    SetStateAction<AnatomyPracticeSession | null>
  >;
  onRetry: () => void;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    selected: [highlight ?? "FMA7394"],
    hidden: [] as string[],
    enabled: [] as string[],
    opacity: {} as Record<string, number>,
    clips: { sagittal: 0, coronal: 0, transverse: 0 },
    explode: 0,
    depth: 4,
    breathe: false,
    concealLabels: false,
    practice: false,
    acceptsPick: false,
  });
  const apiRef = useRef<{
    view: (name: ViewName) => void;
    shot: () => void;
    focus: (id?: string) => void;
    zoom: (factor: number) => void;
    invalidate: () => void;
  } | null>(null);
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const [resetSequence, setResetSequence] = useState(0);
  const [activeView, setActiveView] = useState<AtlasViewId | null>("airways");
  const [cameraView, setCameraView] = useState<ViewName>("anterior");
  const [touchRotation, setTouchRotation] = useState(false);
  const touchHelpId = useId();
  const [selected, setSelected] = useState<string[]>([highlight ?? "FMA7394"]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [enabled, setEnabled] = useState<string[]>([]);
  const [opacity, setOpacity] = useState<Record<string, number>>({});
  const [clips, setClips] = useState({
    sagittal: 0,
    coronal: 0,
    transverse: 0,
  });
  const [explode, setExplode] = useState(0);
  const [depth, setDepth] = useState(4);
  const [breathe, setBreathe] = useState(false);
  const [status, setStatus] = useState(
    "Loading the adult male thoracic model.",
  );
  const labelRef = useRef<HTMLSpanElement>(null);
  const [practicePresentation, setPracticePresentation] =
    useState<AtlasPracticePresentation | null>(null);
  const [practiceSetupOpen, setPracticeSetupOpen] = useState(false);
  const [practicePick, setPracticePick] = useState<{
    mesh: string | null;
    revision: number;
  }>({ mesh: null, revision: practiceSession?.minimumSelectionRevision ?? 0 });
  const [selectionName, setSelectionName] = useState("");
  const [showSave, setShowSave] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const tourFocus = useRef<string | null>(null);
  const fitPractice = useRef(false);

  useEffect(() => {
    const preset = atlasViews[0];
    const revealed =
      circulationFocusVisibility(highlight ?? "") ??
      revealStructure(
        highlight ?? preset.focus,
        [...preset.layers],
        [...preset.exclude],
      );
    setSelected([highlight ?? preset.focus]);
    setActiveView(highlight ? null : preset.id);
    tourFocus.current = highlight ?? null;
    setEnabled(revealed.enabled);
    setHidden(revealed.hidden);
    const display = atlasFocusDisplay();
    setOpacity(display.opacity);
    setClips(display.clips);
    setDepth(display.depth);
    setExplode(display.explode);
    setBreathe(display.breathe);
    stateRef.current.enabled = revealed.enabled;
    stateRef.current.hidden = revealed.hidden;
    try {
      const stored = window.localStorage.getItem("ll-atlas-views");
      if (stored) {
        setSaved(Object.keys(readSavedViews()));
      }
    } catch {
      setSaved([]);
    }
  }, [highlight, focusRevision]);

  useEffect(() => {
    if (mode !== "practice" && selected[0]) onSelectionChange(selected[0]);
  }, [mode, selected, onSelectionChange]);

  const presentPractice = useCallback(
    (presentation: AtlasPracticePresentation) => {
      setPracticePresentation(presentation);
      setPracticePick((current) => ({
        mesh: null,
        revision: current.revision,
      }));
      setSelected(
        presentation.highlightMesh ? [presentation.highlightMesh] : [],
      );
      const target = BY_ID.get(presentation.targetMesh ?? "");
      setEnabled([...new Set(["respiratory", ...(target?.layers ?? [])])]);
      setHidden(target && target.mesh !== "FMA13295" ? ["FMA13295"] : []);
      setOpacity({});
      setClips({ sagittal: 0, coronal: 0, transverse: 0 });
      setDepth(4);
      setExplode(0);
      setBreathe(false);
      setActiveView(null);
      // Reset every question so prior clipping/hidden layers cannot hide its target.
      tourFocus.current = presentation.highlightMesh;
      fitPractice.current = !presentation.highlightMesh;
    },
    [],
  );

  useEffect(() => {
    if (mode !== "practice") {
      setPracticePresentation(null);
      setPracticeSetupOpen(false);
      setPracticePick((current) => ({
        mesh: null,
        revision: current.revision,
      }));
    }
  }, [mode]);

  useEffect(() => {
    stateRef.current = {
      selected,
      hidden,
      enabled,
      opacity,
      clips,
      explode,
      depth,
      breathe,
      concealLabels:
        mode === "practice" && Boolean(practicePresentation?.concealLabels),
      practice: mode === "practice",
      acceptsPick:
        mode === "practice" &&
        !practiceSetupOpen &&
        practicePresentation?.phase === "question" &&
        practicePresentation.requiresSelection,
    };
    apiRef.current?.invalidate();
    if (tourFocus.current && ready) {
      apiRef.current?.focus(tourFocus.current);
      tourFocus.current = null;
      fitPractice.current = false;
    } else if (ready && fitPractice.current) {
      apiRef.current?.view("anterior");
      fitPractice.current = false;
    }
  }, [
    selected,
    practiceSetupOpen,
    hidden,
    enabled,
    opacity,
    clips,
    explode,
    depth,
    breathe,
    ready,
    mode,
    practicePresentation,
  ]);

  useEffect(() => {
    if (activeView) apiRef.current?.view("anterior");
  }, [activeView, resetSequence]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
      });
    } catch {
      setWebgl(false);
      setStatus("WebGL is unavailable. The structure list below still works.");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x102226);
    renderer.localClippingEnabled = true;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      mount.clientWidth / Math.max(1, mount.clientHeight),
      0.01,
      50,
    );
    const controls = new OrbitControls(camera, renderer.domElement);
    // OrbitControls sets touch-action inline. Let the page decide when to
    // reserve touch gestures for the model.
    renderer.domElement.style.removeProperty("touch-action");
    controls.enableDamping = true;
    controls.minDistance = 0.025;
    controls.maxDistance = 4;
    controls.listenToKeyEvents(mount);
    controls.target.set(0, 0, 0);
    const planes = [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), 10),
      new THREE.Plane(new THREE.Vector3(0, 0, 1), 10),
      new THREE.Plane(new THREE.Vector3(0, 1, 0), 10),
    ];
    const materials = new Map<string, THREE.MeshStandardMaterial>();
    const originals = new Map<string, THREE.Vector3>();
    const centers = new Map<string, THREE.Vector3>();
    const root = new THREE.Group();
    scene.add(root);
    scene.add(new THREE.HemisphereLight(0xf2f7f7, 0x1a2a2e, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(1, 2, -2);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xcde8f4, 0.7);
    fill.position.set(-1, 0.5, 2);
    scene.add(fill);

    let frame = 0;
    let stopped = false;
    let dirty = true;
    let pointerStart: { id: number; x: number; y: number } | null = null;
    let box = new THREE.Box3(
      new THREE.Vector3(-0.3, -0.3, -0.3),
      new THREE.Vector3(0.3, 0.3, 0.3),
    );

    function fit(view: ViewName, targetBox?: THREE.Box3) {
      if (!targetBox) {
        const allowed = new Set(
          visibleMeshIds(
            MESHES,
            stateRef.current.enabled,
            stateRef.current.hidden,
          ),
        );
        targetBox = new THREE.Box3();
        root.updateMatrixWorld(true);
        root.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (mesh.isMesh && allowed.has(mesh.name))
            targetBox!.expandByObject(mesh);
        });
        if (targetBox.isEmpty()) targetBox = box;
      }
      const size = targetBox.getSize(new THREE.Vector3());
      const center = targetBox.getCenter(new THREE.Vector3());
      const dist =
        (Math.max(size.y, size.x / camera.aspect, size.z, 0.025) /
          (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) *
        1.35;
      const sign = manifest.anteriorZSign;
      const left = manifest.patientLeftXSign;
      const position = new THREE.Vector3(0, 0, sign * dist);
      if (view === "posterior") position.set(0, 0, -sign * dist);
      if (view === "left") position.set(left * dist, 0, 0);
      if (view === "right") position.set(-left * dist, 0, 0);
      if (view === "superior")
        position.set(center.x, center.y + dist, center.z + 0.001);
      else position.add(center);
      camera.position.copy(position);
      controls.target.copy(center);
      camera.lookAt(center);
      controls.update();
      invalidate();
    }

    const mark = (stage: string) =>
      performance.mark(`lunglearn:atlas:${stage}`);
    const download = new AbortController();
    const loader = new GLTFLoader();
    mark("request");
    loadAtlasBytes(manifest.file, download.signal, 45_000, (bytes, total) => {
      if (!stopped)
        setStatus(
          `Downloading model: ${(bytes / 1_000_000).toFixed(1)}${total ? ` of ${(total / 1_000_000).toFixed(1)}` : ""} MB.`,
        );
    })
      .then((bytes) => {
        if (stopped) return null;
        mark("downloaded");
        setStatus("Model downloaded. Preparing the 3D display…");
        return loader.parseAsync(bytes, "");
      })
      .then((gltf) => {
        if (!gltf) return;
        if (stopped) {
          disposeModel(gltf.scene);
          return;
        }
        mark("parsed");
        root.add(gltf.scene);
        box = new THREE.Box3().setFromObject(gltf.scene);
        gltf.scene.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!mesh.isMesh) return;
          const info = BY_ID.get(mesh.name);
          const color = colorForLayers(info?.layers ?? [], info?.mesh);
          const material = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.62,
            metalness: 0.02,
            side: THREE.DoubleSide,
            clippingPlanes: planes,
          });
          const prior = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          prior.forEach((item) => item.dispose());
          mesh.material = material;
          materials.set(mesh.name, material);
          originals.set(mesh.name, mesh.position.clone());
          const geometry = mesh.geometry;
          geometry.computeBoundingBox();
          const center = new THREE.Vector3();
          geometry.boundingBox?.getCenter(center);
          center.applyMatrix4(mesh.matrixWorld);
          centers.set(mesh.name, center);
        });
        fit("anterior");
        // Apply visibility and render before reporting a ready display.
        cancelAnimationFrame(frame);
        tick();
        if (stopped) return;
        mark("first-frame");
        setReady(true);
        setStatus(
          `${manifest.structures} structures ready. Select a structure to explore its anatomy.`,
        );
      })
      .catch((error: unknown) => {
        failScene(
          error instanceof Error && error.message.includes("timed out")
            ? error.message
            : "The model could not be displayed. Retry 3D or continue with the anatomy records.",
        );
      });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    function pick(event: PointerEvent) {
      if (pointerStart?.id !== event.pointerId) return;
      const isTap = isSelectionGesture(pointerStart, {
        x: event.clientX,
        y: event.clientY,
      });
      pointerStart = null;
      if (!isTap) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster
        .intersectObjects(root.children, true)
        .filter((hit) => {
          const material = materials.get(hit.object.name);
          return (
            (hit.object as THREE.Mesh).isMesh &&
            hit.object.visible &&
            (material?.opacity ?? 1) > 0.2 &&
            planes.every((plane) => plane.distanceToPoint(hit.point) >= 0)
          );
        });
      const hit = hits[0];
      if (!hit) return;
      const id = hit.object.name;
      if (stateRef.current.practice) {
        if (!stateRef.current.acceptsPick) return;
        setPracticePick((current) => ({
          mesh: id,
          revision: current.revision + 1,
        }));
      }
      const current = stateRef.current.selected;
      const next = event.shiftKey
        ? current.includes(id)
          ? current.filter((item) => item !== id)
          : [...current, id]
        : [id];
      stateRef.current.selected = next;
      setSelected(next);
    }
    function beginPick(event: PointerEvent) {
      pointerStart =
        event.isPrimary && event.button === 0
          ? { id: event.pointerId, x: event.clientX, y: event.clientY }
          : null;
      // A tap can still select while the browser handles swipes and pinches.
      if (
        event.pointerType === "touch" &&
        mount?.dataset.touchRotation !== "true"
      ) {
        event.stopImmediatePropagation();
      }
    }
    function trackPick(event: PointerEvent) {
      if (
        pointerStart?.id === event.pointerId &&
        !isSelectionGesture(pointerStart, {
          x: event.clientX,
          y: event.clientY,
        })
      ) {
        pointerStart = null;
      }
    }
    function cancelPick() {
      pointerStart = null;
    }
    function keepPageScroll(event: WheelEvent) {
      // Stop OrbitControls from consuming the wheel without canceling native
      // scrolling or browser zoom.
      event.stopImmediatePropagation();
    }
    renderer.domElement.addEventListener("pointerdown", beginPick, true);
    renderer.domElement.addEventListener("pointermove", trackPick);
    renderer.domElement.addEventListener("pointerup", pick);
    renderer.domElement.addEventListener("pointercancel", cancelPick);
    renderer.domElement.addEventListener("lostpointercapture", cancelPick);
    renderer.domElement.addEventListener("wheel", keepPageScroll, {
      capture: true,
      passive: true,
    });
    function failScene(message: string) {
      if (stopped) return;
      stopScene();
      setReady(false);
      setWebgl(false);
      setStatus(message);
    }
    function contextLost() {
      failScene(
        "The 3D display was interrupted. Retry 3D here; anatomy records remain available below.",
      );
    }
    renderer.domElement.addEventListener("webglcontextlost", contextLost);
    controls.addEventListener("change", invalidate);

    apiRef.current = {
      view: fit,
      invalidate,
      focus(id) {
        const bounds = new THREE.Box3();
        root.updateMatrixWorld(true);
        root.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (mesh.isMesh && (id ? mesh.name === id : mesh.visible))
            bounds.expandByObject(mesh);
        });
        if (!bounds.isEmpty()) fit("anterior", bounds);
      },
      zoom(factor) {
        const offset = camera.position
          .clone()
          .sub(controls.target)
          .multiplyScalar(factor);
        offset.clampLength(controls.minDistance, controls.maxDistance);
        camera.position.copy(controls.target).add(offset);
        controls.update();
        invalidate();
      },
      shot() {
        const source = renderer.domElement;
        const canvas = document.createElement("canvas");
        canvas.width = source.width;
        canvas.height = source.height + 76;
        const context = canvas.getContext("2d");
        if (!context) return;
        // Copy the new frame before the browser clears the WebGL drawing buffer.
        if (!render()) return;
        context.drawImage(source, 0, 0);
        context.fillStyle = "rgba(16,34,38,0.82)";
        context.fillRect(0, source.height, canvas.width, 76);
        context.fillStyle = "#f4fbfa";
        context.font = `${Math.min(16, canvas.width / 35)}px sans-serif`;
        context.fillText(
          "BodyParts3D © Database Center for Life Science",
          12,
          source.height + 26,
          canvas.width - 24,
        );
        context.fillText(
          "CC BY 4.0 · Simplified anatomy reference · Lung Learn",
          12,
          source.height + 52,
          canvas.width - 24,
        );
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = "lung-learn-atlas.png";
        link.click();
      },
    };

    const started = performance.now();
    function invalidate() {
      dirty = true;
      if (!stopped && !frame) frame = requestAnimationFrame(tick);
    }
    function render() {
      try {
        renderer.render(scene, camera);
        return true;
      } catch {
        failScene(
          "The 3D display could not render. Retry 3D or continue with the anatomy records.",
        );
        return false;
      }
    }
    function tick() {
      frame = 0;
      if (stopped) return;
      dirty = false;
      const state = stateRef.current;
      const size = box.getSize(new THREE.Vector3());
      const min = box.min;
      const pad = 0.02;
      const sagittal = min.x - pad + (size.x + pad * 2) * state.clips.sagittal;
      const coronal = min.z - pad + (size.z + pad * 2) * state.clips.coronal;
      const transverse =
        min.y - pad + (size.y + pad * 2) * state.clips.transverse;
      planes[0].constant = -sagittal;
      planes[1].constant = -coronal;
      planes[2].constant = -transverse;
      const allowed = new Set(
        visibleMeshIds(MESHES, state.enabled, state.hidden),
      );
      root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        const info = BY_ID.get(mesh.name);
        const deepEnough = !info || info.depth <= state.depth;
        mesh.visible = allowed.has(mesh.name) && deepEnough;
        const material = materials.get(mesh.name);
        const base = originals.get(mesh.name);
        if (base) {
          const center = centers.get(mesh.name) ?? new THREE.Vector3();
          const offset = center
            .clone()
            .normalize()
            .multiplyScalar(state.explode * 0.12);
          if (state.breathe && mesh.name === "FMA13295") {
            const scale =
              1 - Math.sin(((performance.now() - started) / 1000) * 1.4) * 0.04;
            mesh.scale.set(1, scale, 1);
          } else {
            mesh.scale.set(1, 1, 1);
          }
          mesh.position.copy(base).add(offset);
        }
        if (material && info) {
          const layerOpacity = info.layers.map(
            (layer) => state.opacity[layer] ?? 1,
          );
          material.opacity = state.selected.includes(mesh.name)
            ? 1
            : Math.min(...layerOpacity);
          material.transparent = material.opacity < 0.99;
          material.emissive.set(
            state.selected.includes(mesh.name) ? "#f2d27a" : "#000000",
          );
          material.emissiveIntensity = state.selected.includes(mesh.name)
            ? 0.45
            : 0;
        }
      });
      const focus = state.selected[0];
      const focusedMesh = focus
        ? (root.getObjectByName(focus) as THREE.Mesh | undefined)
        : undefined;
      focusedMesh?.updateWorldMatrix(true, false);
      const center = focusedMesh?.geometry?.boundingBox
        ?.getCenter(new THREE.Vector3())
        .applyMatrix4(focusedMesh.matrixWorld);
      const chip = labelRef.current;
      if (chip && focus && center && !state.concealLabels) {
        const projected = center.clone().project(camera);
        const rect = renderer.domElement.getBoundingClientRect();
        chip.hidden =
          projected.z > 1 ||
          projected.z < -1 ||
          !focusedMesh?.visible ||
          planes.some((plane) => plane.distanceToPoint(center) < 0);
        const sideMargin = Math.min(rect.width / 2, 112);
        chip.style.left = `${Math.max(sideMargin, Math.min(rect.width - sideMargin, (projected.x * 0.5 + 0.5) * rect.width))}px`;
        chip.style.top = `${Math.max(66, Math.min(rect.height - 62, (-projected.y * 0.5 + 0.5) * rect.height))}px`;
        const info = BY_ID.get(focus);
        chip.textContent = info
          ? (getAnatomy(info.id)?.name ?? info.name)
          : focus;
      } else if (chip) {
        chip.hidden = true;
      }
      controls.update();
      if (render() && (state.breathe || dirty)) invalidate();
    }
    invalidate();

    const resize = new ResizeObserver(() => {
      if (stopped || !mount.clientWidth) return;
      camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      invalidate();
    });
    resize.observe(mount);

    function stopScene() {
      if (stopped) return;
      stopped = true;
      download.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      renderer.domElement.removeEventListener("pointerdown", beginPick, true);
      renderer.domElement.removeEventListener("pointermove", trackPick);
      renderer.domElement.removeEventListener("pointerup", pick);
      renderer.domElement.removeEventListener("pointercancel", cancelPick);
      renderer.domElement.removeEventListener("lostpointercapture", cancelPick);
      renderer.domElement.removeEventListener("wheel", keepPageScroll, true);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      controls.removeEventListener("change", invalidate);
      controls.dispose();

      disposeModel(root);
      root.clear();
      materials.clear();
      originals.clear();
      centers.clear();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      renderer.domElement.remove();
      if (labelRef.current) labelRef.current.hidden = true;
      apiRef.current = null;
    }
    return stopScene;
  }, []);

  function toggleLayer(id: string) {
    setActiveView(null);
    setEnabled((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function saveView() {
    const name = selectionName.trim().slice(0, 80);
    if (!name) return;
    try {
      const views = readSavedViews();
      if (Object.keys(views).length >= 50 && !views[name]) {
        setStatus(
          "You have reached the limit of 50 saved selections in this browser.",
        );
        return;
      }
      views[name] = { selected, enabled };
      window.localStorage.setItem(ATLAS_SELECTION_KEY, JSON.stringify(views));
      setSaved(Object.keys(views));
      setStatus(
        `Saved selection “${name}” in this browser. Camera position is not saved.`,
      );
      setSelectionName("");
      setShowSave(false);
    } catch {
      setStatus(
        "This browser could not save the selection. The atlas remains available.",
      );
    }
  }

  function restoreView(name: string) {
    try {
      const view = readSavedViews()[name];
      if (!view) return;
      setSelected(view.selected);
      setEnabled(view.enabled);
      setHidden([]);
      setClips({ sagittal: 0, coronal: 0, transverse: 0 });
      setDepth(4);
      setExplode(0);
      setOpacity({});
      setBreathe(false);
      setActiveView(null);
      setStatus(
        `Restored selection and layers for “${name}”. Camera and display adjustments are not saved.`,
      );
    } catch {
      setStatus("This saved selection could not be restored.");
    }
  }

  function selectStructure(id: string) {
    const next =
      (mode === "guided" ? circulationFocusVisibility(id) : null) ??
      revealStructure(id, enabled, hidden);
    setSelected([id]);
    setEnabled(next.enabled);
    setHidden(next.hidden);
    setClips({ sagittal: 0, coronal: 0, transverse: 0 });
    setDepth(4);
    setOpacity({});
    setExplode(0);
    setActiveView(null);
  }
  function applyView(id: AtlasViewId) {
    const view = atlasViews.find((item) => item.id === id)!;
    setEnabled([...view.layers]);
    setHidden([...view.exclude]);
    setSelected([view.focus]);
    setClips({ sagittal: 0, coronal: 0, transverse: 0 });
    setDepth(4);
    setExplode(0);
    setOpacity({});
    setBreathe(false);
    if (id === "breathing") setOpacity({ skeletal: 0.3, muscular: 0.2 });
    setActiveView(id);
    setCameraView("anterior");
    setResetSequence((sequence) => sequence + 1);
  }
  const selectedRecords = selected
    .map((id) => BY_ID.get(id))
    .filter((item): item is MeshInfo => Boolean(item));
  const record = selectedRecords[0]
    ? getAnatomy(selectedRecords[0].id)
    : undefined;

  function changeCamera(view: ViewName) {
    setCameraView(view);
    apiRef.current?.view(view);
  }

  return (
    <div className={`atlas-workspace atlas-mode-${mode}`}>
      {mode === "explore" && (
        <div
          className="atlas-presets"
          role="group"
          aria-label="Choose an anatomy view"
        >
          {atlasViews.map((view) => (
            <button
              key={view.id}
              type="button"
              aria-pressed={activeView === view.id}
              onClick={() => applyView(view.id)}
            >
              <strong>{view.title}</strong>
              <span>{view.description}</span>
            </button>
          ))}
        </div>
      )}
      {mode !== "practice" &&
        enabled.some((layer) =>
          [
            "cardiovascular",
            "pulmonary_circulation",
            "coronary",
            "arteries",
            "veins",
          ].includes(layer),
        ) && (
          <p className="atlas-blood-legend">
            Blood-pathway colors: blue = oxygen-poorer; red = oxygen-richer.
            These are schematic adult circulation colors, not measured
            saturation. Chamber shapes represent cavities, not heart walls.
          </p>
        )}
      <div className="atlas-explorer">
        <div
          className="atlas-stage"
          data-ready={ready}
          onKeyDown={(event) => {
            if (event.key === "Escape") setTouchRotation(false);
          }}
        >
          <div className="atlas-stage-top">
            {mode !== "practice" && (
              <label className="atlas-structure-picker">
                Choose by name
                <select
                  value={selected[0] ?? ""}
                  onChange={(event) => {
                    if (event.target.value) selectStructure(event.target.value);
                  }}
                >
                  <option value="">Select a structure</option>
                  {MESHES.map((mesh) => (
                    <option key={mesh.mesh} value={mesh.mesh}>
                      {getAnatomy(mesh.id)?.name ?? mesh.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="atlas-mobile-camera">
              Orientation
              <select
                value={cameraView}
                disabled={!ready}
                onChange={(event) =>
                  changeCamera(event.target.value as ViewName)
                }
              >
                {cameraViews.map((view) => (
                  <option value={view} key={view}>
                    {cameraLabels[view]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div
            className="atlas-camera atlas-camera-views"
            role="group"
            aria-label="Camera views"
          >
            {cameraViews.map((view) => (
              <button
                type="button"
                key={view}
                className="btn-quiet"
                disabled={!ready}
                aria-pressed={cameraView === view}
                onClick={() => changeCamera(view)}
              >
                {cameraLabels[view]}
              </button>
            ))}
          </div>
          <div
            className="viewport"
            ref={mountRef}
            data-touch-rotation={touchRotation}
            role="group"
            tabIndex={ready ? 0 : undefined}
            aria-label="Interactive adult male thoracic model. Arrow keys pan. Camera and structure controls are available outside the model."
          >
            {!ready && (
              <div className="atlas-stage-message">
                <Image
                  src="/anatomy/thoracic-preview.png"
                  alt=""
                  width={576}
                  height={576}
                  className="atlas-loading-image"
                />
                <strong>
                  {webgl
                    ? "Loading the anatomy model"
                    : "Continue learning without 3D"}
                </strong>
                <p>
                  {webgl
                    ? "Downloading and preparing the model. The anatomy records work while you wait."
                    : "Your browser could not display this model. Retry or use the named anatomy records."}
                </p>
                {!webgl && (
                  <button type="button" className="btn" onClick={onRetry}>
                    Retry 3D
                  </button>
                )}
                <Link href="/atlas#records">Read anatomy records →</Link>
              </div>
            )}
            {ready && (
              <>
                <span className="atlas-orientation">
                  Adult male · {cameraLabels[cameraView]} starting view
                </span>
                <button
                  type="button"
                  className="atlas-touch-toggle"
                  aria-describedby={touchHelpId}
                  onClick={() => setTouchRotation((active) => !active)}
                >
                  {touchRotation ? "Done rotating" : "Rotate with touch"}
                </button>
              </>
            )}
            <span ref={labelRef} className="label-chip" hidden />
          </div>
          {ready && (
            <p className="atlas-touch-help" id={touchHelpId}>
              {touchRotation
                ? "Drag to rotate or pinch to zoom. Choose Done rotating to scroll again."
                : "Swipe to scroll the page. Tap a structure to select it."}
            </p>
          )}
          <p className="atlas-status" role="status">
            {status}
          </p>
          <div
            className="atlas-camera"
            role="group"
            aria-label="Model controls"
          >
            <button
              type="button"
              className="btn-quiet"
              disabled={!ready}
              onClick={() => apiRef.current?.zoom(0.8)}
            >
              Zoom in
            </button>
            <button
              type="button"
              className="btn-quiet"
              disabled={!ready}
              onClick={() => apiRef.current?.zoom(1.25)}
            >
              Zoom out
            </button>
            <button
              type="button"
              className="btn-quiet"
              disabled={!ready || !selected.length}
              onClick={() => {
                setCameraView("anterior");
                apiRef.current?.focus(selected[0]);
              }}
            >
              Focus selected
            </button>
            {mode !== "practice" && (
              <button
                type="button"
                className="btn-quiet"
                disabled={!ready || !selected.length}
                onClick={() => {
                  setHidden(
                    MESHES.map((mesh) => mesh.mesh).filter(
                      (id) => !selected.includes(id),
                    ),
                  );
                  setEnabled([...PRESENT]);
                  setDepth(4);
                  setClips({ sagittal: 0, coronal: 0, transverse: 0 });
                  setOpacity({});
                  setActiveView(null);
                }}
              >
                Isolate selection
              </button>
            )}
            {mode !== "practice" && (
              <button
                type="button"
                className="btn-quiet"
                onClick={() => applyView("airways")}
              >
                Reset atlas
              </button>
            )}
            {mode === "practice" && (
              <button
                type="button"
                className="btn-quiet"
                disabled={!ready}
                onClick={() => changeCamera("anterior")}
              >
                Reset camera
              </button>
            )}
          </div>
          <details className="atlas-instructions">
            <summary>How to move and select</summary>
            <p>
              With a mouse, drag to rotate, click to select, and Shift-click to
              compare. Use the zoom buttons to change the scale. Arrow keys pan
              when the model is focused. Use the camera controls to choose a
              starting view.
            </p>
          </details>
          {!webgl ? (
            <p className="banner">
              The 3D model is unavailable right now. Retry or use the anatomy
              records and text questions.
            </p>
          ) : null}
          {mode === "explore" && (
            <details className="atlas-more">
              <summary>Display tools and saved selections</summary>
              <div className="toolbar">
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={!selected.length}
                  onClick={() =>
                    setHidden((current) => [
                      ...new Set([...current, ...selected]),
                    ])
                  }
                >
                  Hide selected
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={!selected.length}
                  onClick={() => {
                    setHidden(
                      MESHES.map((mesh) => mesh.mesh).filter(
                        (id) => !selected.includes(id),
                      ),
                    );
                    setEnabled([...PRESENT]);
                    setDepth(4);
                    setClips({ sagittal: 0, coronal: 0, transverse: 0 });
                    setOpacity({});
                    setActiveView(null);
                  }}
                >
                  Isolate selected
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => setHidden([])}
                >
                  Show hidden structures
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={!ready}
                  onClick={() => apiRef.current?.shot()}
                >
                  Download image
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={!ready}
                  onClick={async () => {
                    try {
                      if (!mountRef.current?.requestFullscreen) {
                        setStatus(
                          "Full screen is not supported in this browser.",
                        );
                        return;
                      }
                      await mountRef.current.requestFullscreen();
                    } catch {
                      setStatus(
                        "Full screen could not open. You can continue using the atlas here.",
                      );
                    }
                  }}
                >
                  Full screen
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  aria-expanded={showSave}
                  onClick={() => setShowSave((value) => !value)}
                >
                  Save selection & layers
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={!ready}
                  onClick={() => {
                    if (!breathe) {
                      applyView("breathing");
                      setBreathe(true);
                    } else setBreathe(false);
                  }}
                  aria-pressed={breathe}
                >
                  Schematic diaphragm motion {breathe ? "on" : "off"}
                </button>
              </div>
              {showSave && (
                <form
                  className="atlas-save-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    saveView();
                  }}
                >
                  <label className="field">
                    Selection name
                    <input
                      required
                      maxLength={80}
                      value={selectionName}
                      onChange={(event) => setSelectionName(event.target.value)}
                    />
                  </label>
                  <p>
                    Save selected structures and visible layers in this browser.
                    Camera, clipping and opacity are not saved.
                  </p>
                  <button className="btn" type="submit">
                    Save selection
                  </button>{" "}
                  <button
                    className="btn-quiet"
                    type="button"
                    onClick={() => setShowSave(false)}
                  >
                    Cancel
                  </button>
                </form>
              )}
              <p className="muted">
                Saved selections stay in this browser. The optional motion only
                deforms the diaphragm mesh; it does not model ventilation or
                measure breathing.
              </p>
            </details>
          )}
        </div>
        <aside className="atlas-inspector" aria-label="Structure details">
          {mode === "practice" ? (
            <AnatomyPractice
              recordHref={recordHref}
              sessionState={practiceSession}
              onSessionChange={onPracticeSessionChange}
              selectedMesh={practicePick.mesh}
              selectionRevision={practicePick.revision}
              modelStatus={ready ? "ready" : webgl ? "loading" : "unavailable"}
              onPresentationChange={presentPractice}
              onSetupChange={setPracticeSetupOpen}
            />
          ) : (
            <>
              {mode === "guided" && (
                <AtlasTour
                  tour={tour}
                  onTourChange={onTourChange}
                  onModeChange={onModeChange}
                  recordHref={recordHref}
                  selected={selected[0]}
                  onSelect={(mesh) => {
                    tourFocus.current = mesh;
                    selectStructure(mesh);
                  }}
                />
              )}
              {isPubliclyReadableItem(record) ? (
                <section className="atlas-detail" aria-live="polite">
                  <h2>{record.name}</h2>
                  <p className="review-caption">
                    Educational draft · Human review pending
                  </p>
                  <h3>Where it is</h3>
                  <p>{record.location}</p>
                  {record.function ? (
                    <>
                      <h3>What it does</h3>
                      <p>{record.function}</p>
                    </>
                  ) : null}
                  {record.respiratoryRelevance ? (
                    <>
                      <h3>Respiratory-care connection</h3>
                      <p>{record.respiratoryRelevance}</p>
                    </>
                  ) : (
                    <p className="muted">
                      This record identifies the structure. Additional teaching
                      notes are not available.
                    </p>
                  )}
                  <Link
                    className="atlas-record-link"
                    href={recordHref(record.id)}
                  >
                    Read full record & sources →
                  </Link>
                  {selectedRecords.length > 1 ? (
                    <p>
                      Also selected:{" "}
                      {selectedRecords
                        .slice(1)
                        .map((mesh) => mesh.name)
                        .join(", ")}
                    </p>
                  ) : null}
                </section>
              ) : (
                <p>
                  Select a structure to read its location and available teaching
                  notes.
                </p>
              )}
              <details className="atlas-more">
                <summary>Respiratory landmarks</summary>
                <ol className="atlas-landmarks">
                  {airwayStops.map((stop) => (
                    <li key={stop.mesh}>
                      <button
                        type="button"
                        aria-pressed={selected[0] === stop.mesh}
                        onClick={() => selectStructure(stop.mesh)}
                      >
                        {stop.label}
                      </button>
                    </li>
                  ))}
                </ol>
              </details>
              <div className="atlas-text-links">
                <h3>Beyond this 3D model</h3>
                <Link href="/atlas/text-lung">Lungs & lobes</Link>
                <Link href="/atlas/text-pleura">Pleura</Link>
                <Link href="/atlas/text-alveolus">Alveoli & gas exchange</Link>
                <Link href="/atlas/text-carina">Carina</Link>
              </div>
            </>
          )}
        </aside>
      </div>
      {mode === "explore" && (
        <div className="atlas-controls">
          <details>
            <summary>Customize visible layers</summary>
            <div className="layer-grid">
              {ATLAS_LAYERS.filter((layer) => PRESENT.has(layer.id)).map(
                (layer) => {
                  const available = PRESENT.has(layer.id);
                  return (
                    <label key={layer.id}>
                      <input
                        type="checkbox"
                        checked={available && enabled.includes(layer.id)}
                        disabled={!available}
                        onChange={() => toggleLayer(layer.id)}
                      />{" "}
                      {layer.label}
                      {available ? "" : " — not in this asset"}
                    </label>
                  );
                },
              )}
            </div>
            <details className="atlas-opacity">
              <summary>Adjust layer opacity</summary>
              {enabled.map((layer) => (
                <label key={layer} className="field">
                  {ATLAS_LAYERS.find((item) => item.id === layer)?.label ??
                    layer}{" "}
                  opacity
                  <input
                    type="range"
                    min="0.15"
                    max="1"
                    step="0.05"
                    value={opacity[layer] ?? 1}
                    onChange={(event) =>
                      setOpacity((current) => ({
                        ...current,
                        [layer]: Number(event.target.value),
                      }))
                    }
                  />
                </label>
              ))}
            </details>
            <details>
              <summary>Model coverage</summary>
              <p className="muted">
                This file contains an adult male thoracic subset. Layers absent
                from the model:{" "}
                {ATLAS_LAYERS.filter((layer) => !PRESENT.has(layer.id))
                  .map((layer) => layer.label.toLowerCase())
                  .join(", ")}
                . No female model is included.
              </p>
            </details>
          </details>
          <details>
            <summary>Section planes and depth</summary>
            <label className="field">
              Sagittal clip. A higher value removes the patient’s right side.
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={clips.sagittal}
                onChange={(event) =>
                  setClips({ ...clips, sagittal: Number(event.target.value) })
                }
              />
            </label>
            <label className="field">
              Coronal clip. A higher value removes anterior structures.
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={clips.coronal}
                onChange={(event) =>
                  setClips({ ...clips, coronal: Number(event.target.value) })
                }
              />
            </label>
            <label className="field">
              Transverse clip. A higher value removes inferior structures.
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={clips.transverse}
                onChange={(event) =>
                  setClips({ ...clips, transverse: Number(event.target.value) })
                }
              />
            </label>
            <label className="field">
              Dissection depth ({depth}). Higher values reveal deeper named
              structures in this file.
              <input
                type="range"
                min="0"
                max="4"
                step="1"
                value={depth}
                onChange={(event) => setDepth(Number(event.target.value))}
              />
            </label>
            <label className="field">
              Spacing. This separates meshes so they can be seen. It is not an
              anatomical explosion of a real dissection.
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={explode}
                onChange={(event) => setExplode(Number(event.target.value))}
              />
            </label>
            <p className="muted">
              Shift-click adds a structure. Click selects one. Arrow keys pan
              while the model is focused. The schematic breath only shortens the
              diaphragm mesh. It is not a measured tidal volume.
            </p>
            {saved.length ? (
              <p>
                Saved selections:{" "}
                {saved.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="btn-quiet"
                    onClick={() => restoreView(name)}
                  >
                    {name}
                  </button>
                ))}
              </p>
            ) : null}
          </details>
        </div>
      )}
      <p className="atlas-license">
        {manifest.attribution}. Geometry is a simplified reference, not a
        patient scan.{" "}
        <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">
          Asset license
        </a>
      </p>
    </div>
  );
}
