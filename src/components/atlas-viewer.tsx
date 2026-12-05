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
import { Icon } from "@/components/ui/icon";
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
import { atlasTourPosition, atlasTours } from "@/content/atlas-tours";
import { isPubliclyReadableItem } from "@/lib/editorial";
import {
  atlasCameraOrientation,
  atlasCameraViewNames,
  atlasCameraViews,
  atlasDisplayAxes,
  atlasFitDistance,
  atlasViews,
  airwayStops,
  revealStructure,
  isSelectionGesture,
  type AtlasCameraView,
  type AtlasViewId,
} from "@/lib/atlas-exploration";
import { loadAtlasBytes } from "@/lib/atlas-loading";
import { ATLAS_LAYERS, visibleMeshIds } from "@/lib/atlas-model";
import {
  atlasFocusDisplay,
  circulationFocusVisibility,
  circulationOxygenation,
} from "@/lib/atlas-circulation";
import "@/styles/atlas-viewport.css";

type MeshInfo = (typeof manifest.meshes)[number];
type ModelDisplay = {
  selected: string[];
  enabled: string[];
  hidden: string[];
  opacity: Record<string, number>;
  clips: { sagittal: number; coronal: number; transverse: number };
  explode: number;
  depth: number;
  breathe: boolean;
};

const MESHES: MeshInfo[] = manifest.meshes;
const BY_ID = new Map(MESHES.map((mesh) => [mesh.mesh, mesh]));
const PRESENT = new Set(MESHES.flatMap((mesh) => mesh.layers));

const structureGroups = [
  { title: "Airways and diaphragm", layers: ["respiratory"] },
  {
    title: "Heart and blood vessels",
    layers: [
      "cardiovascular",
      "pulmonary_circulation",
      "coronary",
      "arteries",
      "veins",
    ],
  },
  { title: "Bones and cartilage", layers: ["skeletal", "cartilage"] },
  { title: "Other structures", layers: [] },
];
const airwayOrder = new Map<string, number>(
  airwayStops.map((stop, index) => [stop.mesh, index]),
);

const namedModelStructures = MESHES.map((mesh) => {
  const record = getAnatomy(mesh.id);
  if (!isPubliclyReadableItem(record)) return null;
  const group = structureGroups.find(({ layers }) =>
    layers.some((layer) => mesh.layers.includes(layer)),
  );
  return {
    id: mesh.mesh,
    name: record.name,
    group: group?.title ?? "Other structures",
  };
})
  .filter((item) => item !== null)
  .sort(
    (a, b) =>
      (airwayOrder.get(a.id) ?? airwayOrder.size) -
        (airwayOrder.get(b.id) ?? airwayOrder.size) ||
      a.name.localeCompare(b.name),
  );

function colorForLayers(layers: string[], mesh?: string): THREE.Color {
  const oxygenation = mesh ? circulationOxygenation(mesh) : null;
  if (oxygenation)
    return new THREE.Color(oxygenation === "poorer" ? "#527fbd" : "#d76a65");
  if (mesh === "FMA13295") return new THREE.Color("#c28272");
  if (layers.includes("respiratory"))
    return new THREE.Color(
      layers.includes("cartilage") ? "#cfb098" : "#dfc7a8",
    );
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
  onLightweight,
}: {
  highlight?: string;
  focusRevision?: number;
  mode?: AtlasMode;
  tour?: AtlasTourId;
  onTourChange: (tour: AtlasTourId) => void;
  onModeChange?: (mode: AtlasMode) => void;
  recordHref?: (id: string) => string;
  onSelectionChange: (mesh?: string) => void;
  practiceSession: AnatomyPracticeSession | null;
  onPracticeSessionChange: Dispatch<
    SetStateAction<AnatomyPracticeSession | null>
  >;
  onRetry: () => void;
  onLightweight?: () => void;
}) {
  const guided = mode === "guided" ? tour : null;
  const focusMesh =
    guided && atlasTourPosition(guided, highlight) < 0
      ? atlasTours[guided].stops[0].mesh
      : highlight;
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    selected: [focusMesh ?? "FMA7394"],
    hidden: [] as string[],
    enabled: [] as string[],
    opacity: {} as Record<string, number>,
    clips: { sagittal: 0, coronal: 0, transverse: 0 },
    explode: 0,
    depth: 4,
    breathe: false,
    practice: false,
    acceptsPick: false,
    guided,
  });
  const apiRef = useRef<{
    view: (name?: AtlasCameraView) => void;
    shot: () => void;
    focus: (id?: string) => void;
    zoom: (factor: number) => void;
    invalidate: () => void;
    cancelGesture: () => void;
  } | null>(null);
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const [resetSequence, setResetSequence] = useState(0);
  const [activeView, setActiveView] = useState<AtlasViewId | null>("airways");
  const [cameraView, setCameraView] = useState<AtlasCameraView | "rotated">(
    "anterior",
  );
  const [touchRotation, setTouchRotation] = useState(false);
  const viewportId = useId();
  const movementHelpId = useId();
  const structurePicker = useRef<HTMLSelectElement>(null);
  const [selected, setSelected] = useState<string[]>([focusMesh ?? "FMA7394"]);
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
  const [beforeIsolation, setBeforeIsolation] = useState<ModelDisplay | null>(
    null,
  );
  const [status, setStatus] = useState(
    "Loading the adult male thoracic model.",
  );
  const [notice, setNotice] = useState("");
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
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
  const pendingFitView = useRef<AtlasCameraView | "current" | null>(null);

  useEffect(() => {
    const preset = atlasViews[0];
    const revealed =
      circulationFocusVisibility(focusMesh ?? "") ??
      revealStructure(
        focusMesh ?? preset.focus,
        [...preset.layers],
        [...preset.exclude],
      );
    setSelected([focusMesh ?? preset.focus]);
    setBeforeIsolation(null);
    setActiveView(focusMesh ? null : preset.id);
    tourFocus.current = focusMesh ?? null;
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
  }, [focusMesh, focusRevision]);

  useEffect(() => {
    try {
      setSaved(Object.keys(readSavedViews()));
    } catch {
      setSaved([]);
    }
  }, []);

  useEffect(() => {
    const mesh = selected[0];
    if (
      mode !== "practice" &&
      (!guided || (mesh && atlasTourPosition(guided, mesh) >= 0))
    )
      onSelectionChange(mesh);
  }, [guided, mode, selected, onSelectionChange]);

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
      pendingFitView.current = presentation.highlightMesh ? null : "anterior";
      if (!presentation.highlightMesh) setCameraView("anterior");
    },
    [],
  );

  useEffect(() => {
    setTouchRotation(false);
    if (mode !== "explore") setBeforeIsolation(null);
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
    if (!touchRotation) {
      apiRef.current?.cancelGesture();
      return;
    }
    const engagedAt = window.scrollY;
    const allowScroll = () => {
      if (Math.abs(window.scrollY - engagedAt) > 2) setTouchRotation(false);
    };
    window.addEventListener("scroll", allowScroll, { passive: true });
    return () => window.removeEventListener("scroll", allowScroll);
  }, [touchRotation]);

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
      practice: mode === "practice",
      acceptsPick:
        mode === "practice" &&
        !practiceSetupOpen &&
        practicePresentation?.phase === "question" &&
        practicePresentation.requiresSelection,
      guided,
    };
    apiRef.current?.invalidate();
    if (tourFocus.current && ready) {
      apiRef.current?.focus(tourFocus.current);
      tourFocus.current = null;
      pendingFitView.current = null;
    } else if (ready && pendingFitView.current) {
      apiRef.current?.view(
        pendingFitView.current === "current"
          ? undefined
          : pendingFitView.current,
      );
      pendingFitView.current = null;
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
    guided,
  ]);

  useEffect(() => {
    if (activeView) apiRef.current?.view("anterior");
  }, [activeView, resetSequence]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const canvas = document.createElement("canvas");
    let renderer: THREE.WebGLRenderer;
    try {
      const context = canvas.getContext("webgl2", {
        antialias: true,
        alpha: false,
      });
      if (!context) throw new Error("WebGL 2 is unavailable.");
      renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        antialias: true,
        alpha: false,
      });
    } catch {
      setWebgl(false);
      setStatus("WebGL is unavailable. The structure list below still works.");
      return;
    }
    let width = Math.max(1, mount.clientWidth);
    let height = Math.max(1, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x142e32);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.localClippingEnabled = true;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.01, 50);
    const controls = new OrbitControls(camera, renderer.domElement);
    // OrbitControls sets touch-action inline. Let the page decide when to
    // reserve touch gestures for the model.
    renderer.domElement.style.removeProperty("touch-action");
    controls.enableDamping = !window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    controls.minDistance = 0.025;
    controls.maxDistance = 4;
    controls.target.set(0, 0, 0);
    const planes = [
      new THREE.Plane(
        new THREE.Vector3(atlasDisplayAxes.patientLeftX, 0, 0),
        10,
      ),
      new THREE.Plane(new THREE.Vector3(0, 0, -atlasDisplayAxes.anteriorZ), 10),
      new THREE.Plane(new THREE.Vector3(0, 1, 0), 10),
    ];
    const parts = new Map<
      string,
      {
        mesh: THREE.Mesh;
        material: THREE.MeshStandardMaterial;
        color: THREE.Color;
        position: THREE.Vector3;
        outward: THREE.Vector3;
        scale: THREE.Vector3;
      }
    >();
    const root = new THREE.Group();
    root.scale.x = atlasDisplayAxes.scaleX;
    scene.add(root);
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0x74918a, 1.65));
    const key = new THREE.DirectionalLight(0xfff7e8, 2.15);
    key.position.set(-1.8, 2.1, 2.7 * atlasDisplayAxes.anteriorZ);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd3e9f6, 1.15);
    fill.position.set(2, 0.6, -2.2 * atlasDisplayAxes.anteriorZ);
    scene.add(fill);
    const selectionColor = new THREE.Color("#e9ae4e");

    let frame = 0;
    let stopped = false;
    let dirty = true;
    let previousDisplay: typeof stateRef.current | undefined;
    let pointerStart: { id: number; x: number; y: number } | null = null;
    const orbitPointers = new Set<number>();
    let orientation: AtlasCameraView | "rotated" = "anterior";
    let box = new THREE.Box3(
      new THREE.Vector3(-0.3, -0.3, -0.3),
      new THREE.Vector3(0.3, 0.3, 0.3),
    );

    function fit(view?: AtlasCameraView, targetBox?: THREE.Box3) {
      syncDisplay();
      if (!targetBox) {
        targetBox = new THREE.Box3();
        root.updateMatrixWorld(true);
        for (const { mesh } of parts.values()) {
          if (mesh.visible) targetBox.expandByObject(mesh);
        }
        if (targetBox.isEmpty()) targetBox = box;
      }
      const half = targetBox.getSize(new THREE.Vector3()).multiplyScalar(0.5);
      const center = targetBox.getCenter(new THREE.Vector3());
      const direction = new THREE.Vector3(
        ...atlasCameraViews[view ?? "anterior"].direction,
      );
      if (!view && camera.position.distanceToSquared(controls.target) > 0) {
        direction.copy(camera.position).sub(controls.target);
      } else if (view === "superior") {
        direction.z = atlasDisplayAxes.anteriorZ * 0.001;
      }
      direction.normalize();
      const right = new THREE.Vector3().crossVectors(camera.up, direction);
      if (!right.lengthSq()) right.set(1, 0, 0);
      right.normalize();
      const up = new THREE.Vector3().crossVectors(direction, right);
      const extent = (axis: THREE.Vector3) =>
        half.x * Math.abs(axis.x) +
        half.y * Math.abs(axis.y) +
        half.z * Math.abs(axis.z);
      const distance = atlasFitDistance(
        extent(right),
        extent(up),
        extent(direction),
        camera.aspect,
        THREE.MathUtils.degToRad(camera.fov),
      );
      // Settle any existing drag inertia before placing a new camera position.
      const damping = controls.enableDamping;
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = damping;
      camera.position.copy(center).addScaledVector(direction, distance);
      controls.target.copy(center);
      camera.lookAt(center);
      controls.update();
      invalidate();
    }

    const mark = (stage: string) => {
      const name = `lunglearn:atlas:${stage}`;
      performance.clearMarks(name);
      performance.mark(name);
    };
    const download = new AbortController();
    const loader = new GLTFLoader();
    mark("request");
    let reportedPercent = -1;
    loadAtlasBytes(
      manifest.file,
      download.signal,
      45_000,
      (bytes, total) => {
        const percent = Math.floor((bytes * 100) / (total ?? manifest.bytes));
        if (stopped || percent === reportedPercent) return;
        reportedPercent = percent;
        setDownloadProgress(percent);
      },
      manifest.bytes,
    )
      .then((bytes) => {
        if (stopped) return null;
        mark("downloaded");
        setDownloadProgress(null);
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
        root.updateMatrixWorld(true);
        box = new THREE.Box3().setFromObject(gltf.scene);
        gltf.scene.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!mesh.isMesh) return;
          const info = BY_ID.get(mesh.name);
          const color = colorForLayers(info?.layers ?? [], info?.mesh);
          const material = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.83,
            side: THREE.DoubleSide,
            clippingPlanes: planes,
          });
          const prior = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          prior.forEach((item) => item.dispose());
          mesh.material = material;
          const geometry = mesh.geometry;
          geometry.computeBoundingBox();
          const center = new THREE.Vector3();
          geometry.boundingBox?.getCenter(center);
          center.applyMatrix4(mesh.matrixWorld);
          parts.set(mesh.name, {
            mesh,
            material,
            color,
            position: mesh.position.clone(),
            outward: root.worldToLocal(center).normalize(),
            scale: mesh.scale.clone(),
          });
        });
        previousDisplay = undefined;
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
      const isTap = isSelectionGesture(
        pointerStart,
        { x: event.clientX, y: event.clientY },
        event.pointerType,
      );
      pointerStart = null;
      if (!isTap) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const pickable = Array.from(parts.values())
        .filter(({ mesh, material }) => mesh.visible && material.opacity > 0.2)
        .map(({ mesh }) => mesh);
      const hit = raycaster
        .intersectObjects(pickable, false)
        .find((intersection) =>
          planes.every(
            (plane) => plane.distanceToPoint(intersection.point) >= 0,
          ),
        );
      if (!hit) return;
      const id = hit.object.name;
      const guide = stateRef.current.guided;
      if (guide && atlasTourPosition(guide, id) < 0) return;
      if (stateRef.current.practice) {
        if (!stateRef.current.acceptsPick) return;
        setPracticePick((current) => ({
          mesh: id,
          revision: current.revision + 1,
        }));
      }
      const current = stateRef.current.selected;
      const next =
        event.shiftKey && !guide && !stateRef.current.practice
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
      } else orbitPointers.add(event.pointerId);
    }
    function trackPick(event: PointerEvent) {
      if (
        pointerStart?.id === event.pointerId &&
        !isSelectionGesture(
          pointerStart,
          { x: event.clientX, y: event.clientY },
          event.pointerType,
        )
      ) {
        pointerStart = null;
      }
    }
    function endOrbitPointer(event: PointerEvent) {
      orbitPointers.delete(event.pointerId);
      if (
        event.type === "pointercancel" &&
        pointerStart?.id === event.pointerId
      )
        pointerStart = null;
    }
    function cancelGesture() {
      pointerStart = null;
      if (!orbitPointers.size) return;
      const pointers = [...orbitPointers];
      orbitPointers.clear();
      // An interrupted pointer may never emit pointerup. Reconnect to reset
      // OrbitControls' pointer state without changing the fitted camera.
      controls.connect(canvas);
      canvas.style.removeProperty("touch-action");
      for (const id of pointers) {
        if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      }
    }
    function lostCapture(event: PointerEvent) {
      if (orbitPointers.has(event.pointerId)) cancelGesture();
      if (pointerStart?.id === event.pointerId) pointerStart = null;
    }
    function keepPageScroll(event: WheelEvent) {
      // Stop OrbitControls from consuming the wheel without canceling native
      // scrolling or browser zoom.
      event.stopImmediatePropagation();
    }
    canvas.addEventListener("pointerdown", beginPick, true);
    canvas.addEventListener("pointermove", trackPick);
    canvas.addEventListener("pointerup", pick);
    canvas.addEventListener("lostpointercapture", lostCapture);
    canvas.ownerDocument.addEventListener("pointerup", endOrbitPointer, true);
    canvas.ownerDocument.addEventListener(
      "pointercancel",
      endOrbitPointer,
      true,
    );
    window.addEventListener("blur", cancelGesture);
    canvas.addEventListener("wheel", keepPageScroll, {
      capture: true,
      passive: true,
    });
    function failScene(message: string) {
      if (stopped) return;
      stopScene();
      setReady(false);
      setWebgl(false);
      setDownloadProgress(null);
      setStatus(message);
    }
    function contextLost() {
      failScene(
        "The 3D display was interrupted. Retry 3D here; anatomy records remain available below.",
      );
    }
    canvas.addEventListener("webglcontextlost", contextLost);
    controls.addEventListener("change", invalidate);

    apiRef.current = {
      view: fit,
      invalidate,
      cancelGesture,
      focus(id) {
        syncDisplay();
        const bounds = new THREE.Box3();
        root.updateMatrixWorld(true);
        root.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (mesh.isMesh && (id ? mesh.name === id : mesh.visible))
            bounds.expandByObject(mesh);
        });
        if (!bounds.isEmpty()) fit(undefined, bounds);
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
        const source = canvas;
        const image = document.createElement("canvas");
        image.width = source.width;
        image.height = source.height + 76;
        const context = image.getContext("2d");
        if (!context) return;
        // Copy the new frame before the browser clears the WebGL drawing buffer.
        if (!render()) return;
        context.drawImage(source, 0, 0);
        context.fillStyle = "rgba(16,34,38,0.82)";
        context.fillRect(0, source.height, image.width, 76);
        context.fillStyle = "#f4fbfa";
        context.font = `${Math.min(16, image.width / 35)}px sans-serif`;
        context.fillText(
          "BodyParts3D © Database Center for Life Science",
          12,
          source.height + 26,
          image.width - 24,
        );
        context.fillText(
          "CC BY 4.0 · Simplified anatomy reference · Lung Learn",
          12,
          source.height + 52,
          image.width - 24,
        );
        const link = document.createElement("a");
        link.href = image.toDataURL("image/png");
        link.download = "lung-learn-atlas.png";
        link.click();
      },
    };

    function handleModelKeys(event: KeyboardEvent) {
      if (
        event.target !== mount ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const angle = Math.PI / 12;
      switch (event.key) {
        case "ArrowLeft":
          controls.rotateLeft(angle);
          break;
        case "ArrowRight":
          controls.rotateLeft(-angle);
          break;
        case "ArrowUp":
          controls.rotateUp(angle);
          break;
        case "ArrowDown":
          controls.rotateUp(-angle);
          break;
        case "+":
        case "=":
          apiRef.current?.zoom(0.8);
          break;
        case "-":
          apiRef.current?.zoom(1.25);
          break;
        default:
          return;
      }
      event.preventDefault();
    }
    mount.addEventListener("keydown", handleModelKeys);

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
    function applyDisplay(state: typeof stateRef.current) {
      const size = box.getSize(new THREE.Vector3());
      const min = box.min;
      const pad = 0.02;
      const sagittal =
        Math.min(planes[0].normal.x * min.x, planes[0].normal.x * box.max.x) -
        pad +
        (size.x + pad * 2) * state.clips.sagittal;
      const coronal =
        Math.min(planes[1].normal.z * min.z, planes[1].normal.z * box.max.z) -
        pad +
        (size.z + pad * 2) * state.clips.coronal;
      const transverse =
        min.y - pad + (size.y + pad * 2) * state.clips.transverse;
      planes[0].constant = -sagittal;
      planes[1].constant = -coronal;
      planes[2].constant = -transverse;
      const allowed = new Set(
        visibleMeshIds(MESHES, state.enabled, state.hidden),
      );
      for (const {
        mesh,
        material,
        color,
        position,
        outward,
        scale,
      } of parts.values()) {
        const info = BY_ID.get(mesh.name);
        const deepEnough = !info || info.depth <= state.depth;
        mesh.visible = allowed.has(mesh.name) && deepEnough;
        mesh.position
          .copy(position)
          .addScaledVector(outward, state.explode * 0.12);
        mesh.scale.copy(scale);
        if (info) {
          const layerOpacity = info.layers.map(
            (layer) => state.opacity[layer] ?? 1,
          );
          const selected = state.selected.includes(mesh.name);
          material.opacity = selected ? 1 : Math.min(...layerOpacity);
          const transparent = material.opacity < 0.99;
          if (material.transparent !== transparent) {
            material.transparent = transparent;
            material.needsUpdate = true;
          }
          material.color.copy(selected ? selectionColor : color);
          material.emissive.set(selected ? 0x695027 : 0);
          material.emissiveIntensity = selected ? 0.2 : 0;
        }
      }
    }
    function syncDisplay() {
      const state = stateRef.current;
      if (state !== previousDisplay) {
        applyDisplay(state);
        previousDisplay = state;
      }
      return state;
    }
    function tick() {
      frame = 0;
      if (stopped) return;
      dirty = false;
      const state = syncDisplay();
      const diaphragm = parts.get("FMA13295");
      if (state.breathe && diaphragm?.mesh.visible) {
        const stretch =
          1 - Math.sin(((performance.now() - started) / 1000) * 1.4) * 0.04;
        diaphragm.mesh.scale.y = diaphragm.scale.y * stretch;
      }
      controls.update();
      camera.updateMatrixWorld();
      const currentView = atlasCameraOrientation(
        camera.position.x - controls.target.x,
        camera.position.y - controls.target.y,
        camera.position.z - controls.target.z,
      );
      if (currentView !== orientation) {
        orientation = currentView;
        setCameraView(currentView);
      }
      if (render() && ((state.breathe && diaphragm?.mesh.visible) || dirty))
        invalidate();
    }
    invalidate();

    const resize = new ResizeObserver(() => {
      if (stopped || !mount.clientWidth || !mount.clientHeight) return;
      width = mount.clientWidth;
      height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      invalidate();
    });
    resize.observe(mount);

    function stopScene() {
      if (stopped) return;
      stopped = true;
      download.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("pointerdown", beginPick, true);
      canvas.removeEventListener("pointermove", trackPick);
      canvas.removeEventListener("pointerup", pick);
      canvas.removeEventListener("lostpointercapture", lostCapture);
      canvas.ownerDocument.removeEventListener(
        "pointerup",
        endOrbitPointer,
        true,
      );
      canvas.ownerDocument.removeEventListener(
        "pointercancel",
        endOrbitPointer,
        true,
      );
      window.removeEventListener("blur", cancelGesture);
      canvas.removeEventListener("wheel", keepPageScroll, true);
      canvas.removeEventListener("webglcontextlost", contextLost);
      mount?.removeEventListener("keydown", handleModelKeys);
      controls.removeEventListener("change", invalidate);
      controls.dispose();

      disposeModel(root);
      root.clear();
      parts.clear();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      canvas.remove();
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
        setNotice(
          "You have reached the limit of 50 saved selections in this browser.",
        );
        return;
      }
      views[name] = { selected, enabled };
      window.localStorage.setItem(ATLAS_SELECTION_KEY, JSON.stringify(views));
      setSaved(Object.keys(views));
      setNotice(`Saved “${name}” in this browser.`);
      setSelectionName("");
      setShowSave(false);
    } catch {
      setNotice(
        "This browser could not save the selection. The atlas remains available.",
      );
    }
  }

  function restoreView(name: string) {
    try {
      const view = readSavedViews()[name];
      if (!view) return;
      setBeforeIsolation(null);
      setSelected(view.selected);
      setEnabled(view.enabled);
      setHidden([]);
      setClips({ sagittal: 0, coronal: 0, transverse: 0 });
      setDepth(4);
      setExplode(0);
      setOpacity({});
      setBreathe(false);
      setActiveView(null);
      pendingFitView.current = "current";
      setNotice(`Restored the structures and layers for “${name}”.`);
    } catch {
      setNotice("This saved selection could not be restored.");
    }
  }

  function selectStructure(id: string) {
    if (guided && atlasTourPosition(guided, id) < 0) return;
    const next =
      beforeIsolation && mode === "explore"
        ? {
            enabled: [...PRESENT],
            hidden: MESHES.filter((mesh) => mesh.mesh !== id).map(
              (mesh) => mesh.mesh,
            ),
          }
        : ((mode === "guided" ? circulationFocusVisibility(id) : null) ??
          revealStructure(id, enabled, hidden));
    tourFocus.current = id;
    setSelected([id]);
    setEnabled(next.enabled);
    setHidden(next.hidden);
    setClips({ sagittal: 0, coronal: 0, transverse: 0 });
    setDepth(4);
    setOpacity({});
    setExplode(0);
    setActiveView(null);
  }

  function clearSelection() {
    if (beforeIsolation) toggleIsolation();
    tourFocus.current = null;
    setSelected([]);
    structurePicker.current?.focus();
  }

  function applyView(id: AtlasViewId) {
    const view = atlasViews.find((item) => item.id === id)!;
    setBeforeIsolation(null);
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
  const selectedRecord = selectedRecords[0]
    ? getAnatomy(selectedRecords[0].id)
    : undefined;
  const record = isPubliclyReadableItem(selectedRecord)
    ? selectedRecord
    : undefined;

  const showsCirculation = enabled.some((layer) =>
    [
      "cardiovascular",
      "pulmonary_circulation",
      "coronary",
      "arteries",
      "veins",
    ].includes(layer),
  );

  function toggleIsolation() {
    if (beforeIsolation) {
      pendingFitView.current = "current";
      tourFocus.current = null;
      setSelected(beforeIsolation.selected);
      setEnabled(beforeIsolation.enabled);
      setHidden(beforeIsolation.hidden);
      setDepth(beforeIsolation.depth);
      setClips(beforeIsolation.clips);
      setOpacity(beforeIsolation.opacity);
      setExplode(beforeIsolation.explode);
      setBreathe(beforeIsolation.breathe);
      setBeforeIsolation(null);
      return;
    }
    setBeforeIsolation({
      selected,
      enabled,
      hidden,
      depth,
      clips,
      opacity,
      explode,
      breathe,
    });
    setHidden(
      MESHES.map((mesh) => mesh.mesh).filter((id) => !selected.includes(id)),
    );
    setEnabled([...PRESENT]);
    setDepth(4);
    setClips({ sagittal: 0, coronal: 0, transverse: 0 });
    setOpacity({});
    setExplode(0);
    setBreathe(false);
    setActiveView(null);
    tourFocus.current = selected[0];
  }

  function changeCamera(view: AtlasCameraView) {
    setCameraView(view);
    apiRef.current?.view(view);
  }

  const frontal = cameraView === "anterior" || cameraView === "posterior";
  const cameraLabel =
    cameraView === "rotated"
      ? "Rotated view"
      : atlasCameraViews[cameraView].label;
  const noVisibleParts =
    ready &&
    mode === "explore" &&
    (Object.values(clips).includes(1) ||
      !MESHES.some(
        (mesh) =>
          mesh.depth <= depth &&
          !hidden.includes(mesh.mesh) &&
          mesh.layers.some((layer) => enabled.includes(layer)),
      ));

  return (
    <div className={`atlas-workspace atlas-mode-${mode}`}>
      <div className="atlas-explorer">
        <div
          className="atlas-stage atlas-model-stage"
          data-ready={ready}
          onKeyDown={(event) => {
            if (event.key === "Escape") setTouchRotation(false);
          }}
        >
          <div className="atlas-model-header">
            <h2>3D model</h2>
            {ready && mode === "explore" && (
              <label className="atlas-model-preset">
                <span className="sr-only">Choose an anatomy view</span>
                <select
                  value={activeView ?? ""}
                  onChange={(event) => {
                    if (event.target.value)
                      applyView(event.target.value as AtlasViewId);
                  }}
                >
                  <option value="" disabled>
                    Custom view
                  </option>
                  {atlasViews.map((view) => (
                    <option key={view.id} value={view.id}>
                      {view.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="atlas-model-figure">
            <div
              className="viewport"
              id={viewportId}
              ref={mountRef}
              data-touch-rotation={touchRotation}
              role="group"
              tabIndex={ready ? 0 : undefined}
              aria-label="Interactive adult male thoracic model"
              aria-describedby={ready ? movementHelpId : undefined}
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
                    {webgl ? "Preparing 3D" : "3D display unavailable"}
                  </strong>
                  <p role="status">{status}</p>
                  {downloadProgress !== null && (
                    <progress
                      className="atlas-model-progress"
                      aria-label="Model download"
                      value={downloadProgress}
                      max={100}
                    />
                  )}
                  <div className="atlas-model-recovery">
                    {!webgl && (
                      <button type="button" className="btn" onClick={onRetry}>
                        Retry 3D
                      </button>
                    )}
                    {onLightweight ? (
                      <button
                        type="button"
                        className="btn-quiet"
                        onClick={onLightweight}
                      >
                        Study without 3D
                      </button>
                    ) : (
                      <a href="#records">Read anatomy records</a>
                    )}
                  </div>
                </div>
              )}
              {ready && (
                <>
                  <span className="atlas-orientation">{cameraLabel}</span>
                  {frontal && (
                    <div className="atlas-model-sides" aria-hidden="true">
                      <span>{cameraView === "anterior" ? "R" : "L"}</span>
                      <span>{cameraView === "anterior" ? "L" : "R"}</span>
                    </div>
                  )}
                </>
              )}
              {noVisibleParts && (
                <div className="atlas-model-no-parts">
                  <p role="status">No structures are visible.</p>
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() => applyView("airways")}
                  >
                    Show the airways
                  </button>
                </div>
              )}
            </div>
            {mode === "explore" && (
              <div className="atlas-model-selection">
                <p role="status">
                  {ready && record && (
                    <span
                      className="atlas-model-selection-marker"
                      aria-hidden="true"
                    />
                  )}
                  {record?.name ?? "No structure selected"}
                </p>
                {record && (
                  <Link
                    href={recordHref(record.id)}
                    aria-label={`Read record for ${record.name}`}
                  >
                    Read record <Icon name="arrow" size={15} />
                  </Link>
                )}
              </div>
            )}
            {ready && (
              <div className="atlas-model-controls-panel">
                <div className="atlas-model-touch-controls">
                  <p className="atlas-touch-help" aria-live="polite">
                    {touchRotation
                      ? "Drag to turn. Pinch to zoom."
                      : guided
                        ? "Scroll here or choose a study step."
                        : "Tap to select. Swipe to scroll."}
                  </p>
                  <button
                    type="button"
                    className="atlas-touch-toggle"
                    aria-pressed={touchRotation}
                    aria-controls={viewportId}
                    onClick={() => setTouchRotation((active) => !active)}
                  >
                    Touch rotation
                  </button>
                </div>
                <div
                  className="atlas-model-toolbar"
                  role="group"
                  aria-label="Model controls"
                >
                  <label className="atlas-model-view">
                    <span>Orientation</span>
                    <select
                      value={cameraView}
                      onChange={(event) =>
                        changeCamera(event.target.value as AtlasCameraView)
                      }
                    >
                      {cameraView === "rotated" && (
                        <option value="rotated" disabled>
                          Rotated view
                        </option>
                      )}
                      {atlasCameraViewNames.map((view) => (
                        <option value={view} key={view}>
                          {atlasCameraViews[view].label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="btn-quiet atlas-model-zoom"
                    aria-label="Zoom out"
                    onClick={() => apiRef.current?.zoom(1.25)}
                  >
                    <span aria-hidden="true">−</span>
                  </button>
                  <button
                    type="button"
                    className="btn-quiet atlas-model-zoom"
                    aria-label="Zoom in"
                    onClick={() => apiRef.current?.zoom(0.8)}
                  >
                    <span aria-hidden="true">+</span>
                  </button>
                  <button
                    type="button"
                    className="btn-quiet atlas-model-reset"
                    aria-label="Fit visible model"
                    onClick={() => apiRef.current?.view()}
                  >
                    Fit
                  </button>
                  <button
                    type="button"
                    className="btn-quiet atlas-model-reset"
                    aria-label="Reset camera"
                    onClick={() => changeCamera("anterior")}
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
          {ready && (
            <p className="sr-only" role="status">
              {status}
            </p>
          )}
          {ready && mode === "guided" && selected.length > 0 && (
            <p className="atlas-model-selection-key">
              <span
                className="atlas-model-selection-marker"
                aria-hidden="true"
              />{" "}
              Gold marks the selected structure.
            </p>
          )}
          <p className="sr-only" id={movementHelpId}>
            Use arrow keys to rotate and plus or minus to zoom. Camera and
            selection controls are available below. R and L mark the patient’s
            right and left in front and back views.
          </p>
          {ready && mode !== "explore" && (
            <details className="atlas-instructions">
              <summary>How to move and select</summary>
              <p>
                Drag to rotate. On a touch screen, switch on rotation before you
                drag or pinch. When the model has keyboard focus, use the arrow
                keys to rotate or plus and minus to zoom.
              </p>
            </details>
          )}
        </div>
        <aside
          className="atlas-inspector atlas-model-inspector"
          aria-label="Structure details"
        >
          {ready && mode === "explore" && (
            <div className="atlas-model-find">
              <label className="atlas-structure-picker">
                <span>Choose by name</span>
                <select
                  ref={structurePicker}
                  value={selected[0] ?? ""}
                  onChange={(event) => {
                    if (event.target.value) selectStructure(event.target.value);
                    else clearSelection();
                  }}
                >
                  <option value="">
                    {selected.length ? "Clear selection" : "Select a structure"}
                  </option>
                  {structureGroups.map(({ title }) => (
                    <optgroup label={title} key={title}>
                      {namedModelStructures
                        .filter((item) => item.group === title)
                        .map(({ id, name }) => (
                          <option key={id} value={id}>
                            {name}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn-quiet atlas-model-focus"
                aria-label="Center selected structure"
                disabled={!selected.length}
                onClick={() => apiRef.current?.focus(selected[0])}
              >
                Center
              </button>
            </div>
          )}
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
                  onSelect={selectStructure}
                />
              )}
              {record ? (
                <section
                  className="atlas-detail"
                  aria-live={mode === "guided" ? "polite" : undefined}
                >
                  <h2>{record.name}</h2>
                  <dl className="atlas-structure-facts">
                    <div>
                      <dt>Where it is</dt>
                      <dd>{record.location}</dd>
                    </div>
                    {record.function && (
                      <div>
                        <dt>What it does</dt>
                        <dd>{record.function}</dd>
                      </div>
                    )}
                  </dl>
                  <div className="atlas-selection-actions">
                    {mode === "explore" ? (
                      <>
                        <button
                          type="button"
                          className="btn-quiet"
                          disabled={!ready}
                          aria-pressed={Boolean(beforeIsolation)}
                          onClick={toggleIsolation}
                        >
                          Isolate structure
                        </button>
                        <button
                          type="button"
                          className="atlas-clear-selection"
                          disabled={!ready}
                          onClick={clearSelection}
                        >
                          Clear selection
                        </button>
                      </>
                    ) : (
                      <Link className="btn" href={recordHref(record.id)}>
                        Read anatomy and sources <Icon name="arrow" size={15} />
                      </Link>
                    )}
                  </div>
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
              {showsCirculation && (
                <details className="atlas-more">
                  <summary>Blood-pathway colors</summary>
                  <p>
                    Blue marks oxygen-poorer pathways and red marks
                    oxygen-richer pathways. These colors are schematic. Chamber
                    shapes show the cavities.
                  </p>
                </details>
              )}
              <details className="atlas-model-unmodeled">
                <summary>Structures outside this model</summary>
                <Link href="/atlas/text-lung">Lungs & lobes</Link>
                <Link href="/atlas/text-pleura">Pleura</Link>
                <Link href="/atlas/text-alveolus">Alveoli & gas exchange</Link>
                <Link href="/atlas/text-carina">Carina</Link>
              </details>
            </>
          )}
        </aside>
      </div>
      {ready && mode === "explore" && (
        <details className="atlas-model-options">
          <summary>Model options</summary>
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
                  This adult male thoracic model includes selected airways,
                  chest wall structures, vessels and heart chamber cavities. It
                  has no lung surfaces, pleura or alveoli.
                </p>
              </details>
            </details>
            <details>
              <summary>Section planes and depth</summary>
              <label className="field">
                Sagittal clip, from the patient’s right toward the left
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
                Coronal clip, from front to back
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
                Transverse clip, from bottom to top
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={clips.transverse}
                  onChange={(event) =>
                    setClips({
                      ...clips,
                      transverse: Number(event.target.value),
                    })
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
            </details>
            <details>
              <summary>Display and saved selections</summary>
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
                  onClick={() => {
                    setBeforeIsolation(null);
                    setHidden([]);
                  }}
                >
                  Show hidden structures
                </button>
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => applyView("airways")}
                >
                  Reset layers and selection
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
                        setNotice(
                          "Full screen is not supported in this browser.",
                        );
                        return;
                      }
                      await mountRef.current.requestFullscreen();
                    } catch {
                      setNotice(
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
              <p className="muted">
                Schematic motion illustrates the diaphragm mesh without
                calculating ventilation or measuring breathing.
              </p>
              <p className="atlas-model-notice" role="status" hidden={!notice}>
                {notice}
              </p>
            </details>
          </div>
          <p className="atlas-model-key-help">
            Drag to rotate. Shift-click adds a structure to the selection. Use
            the arrow keys to rotate or plus and minus to zoom while the model
            has keyboard focus.
          </p>
        </details>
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
