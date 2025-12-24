// MergedApp.tsx â€” all components in one TSX file
// Note: Adjust the import paths for your project structure where marked.
import React, { Suspense, useState, useRef, useEffect, useMemo } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, TransformControls, Environment } from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { useSearchParams } from "react-router-dom";

/* ==============================
   Tabs Component
   ============================== */
function Tabs({ tabs }: { tabs: { label: string; content: JSX.Element }[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <div>
      <div style={{ display: "flex", borderBottom: "1px solid #444" }}>
        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            style={{
              padding: "8px 16px",
              background: index === activeIndex ? "#333" : "transparent",
              color: "#f4d35e",
              borderRadius: "6px",
              border: "none",
              borderBottom:
                index === activeIndex
                  ? "2px solid #f4d35e"
                  : "2px solid transparent",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div style={{ 
        padding: "0px", 
        height: "calc(100vh - 110px)",
        overflow: "hidden",
        position: "relative"
      }}>{tabs[activeIndex].content}</div>
    </div>
  );
}

import {
  configureGitHub,
  configureProjectUser,
  saveAllToGit,
} from "../controllers/ExportGit";
// External app-specific modules â€” adjust these paths to match your project:
import FileIOController from "../controllers/FileIOController"; // â† adjust path if needed
import { ModelController } from "../controllers/ModelController"; // â† adjust path if needed
import { modelsList } from "../modelsListFC"; // â† adjust path if needed
import { useProjectSave } from "../hooks/useProjectSave"; // â† NEW
import SaveProjectButton from "../components/SaveProjectButton"; // â† NEW
import { DesignChatBot } from "../components/DesignChatBot"; // â† AI CHAT BOT
import { Project3DService } from "../services/Project3DService"; // â† PROJECT SERVICE

import "./design.css";

/* ==============================
   InfiniteGrid Component
   ============================== */
function InfiniteGrid({ mode }: { mode: "dark" | "light" }) {
  const { camera } = useThree();
  const gridRef = useRef<THREE.GridHelper | null>(null);
  
  useFrame(() => {
    if (gridRef.current && camera) {
      // Move grid to follow camera for infinite effect
      const cameraPos = camera.position;
      gridRef.current.position.x = Math.floor(cameraPos.x / 10) * 10;
      gridRef.current.position.z = Math.floor(cameraPos.z / 10) * 10;
    }
  });

  // Grid colors based on mode
  const gridColors = mode === "light" 
    ? { main: '#666666', secondary: '#555555', fine: '#777777', fineSecondary: '#666666' }
    : { main: '#404040', secondary: '#2a2a2a', fine: '#505050', fineSecondary: '#353535' };

  return (
    <>
      {/* Main infinite grid */}
      <gridHelper 
        ref={gridRef}
        args={[100, 100, gridColors.main, gridColors.secondary]} 
        position={[0, 0, 0]}
      />
      
      {/* Secondary grid for finer details - slightly elevated to avoid z-fighting */}
      <gridHelper 
        args={[20, 20, gridColors.fine, gridColors.fineSecondary]} 
        position={[0, 0.005, 0]}
      />
    </>
  );
}

/* ==============================
   Tabs (from Tabs.tsx)
   ============================== */
const guessThumbFromUrl = (url?: string) =>
  url ? url.replace(/\.glb(\?.*)?$/i, ".png$1") : undefined;

/* ==============================
   InspectorPanel (from InspectorPanel.tsx)
   ============================== */
type VecField = "position" | "rotation" | "scale";
function InspectorPanel({
  selectedModel,
  onChange,
  showGrid,
  setShowGrid,
  placeOnFloor,
}: {
  activeTool?: string;
  selectedModel: any;
  onChange: (field: string, axis: string, value: number) => void;
  showGrid: boolean;
  setShowGrid: (val: boolean) => void;
  placeOnFloor: () => void;
}) {
  const renderVectorControls = (field: VecField) => {
    const step = field === "rotation" ? 0.1 : field === "scale" ? 0.01 : 0.1;
    const precision = field === "rotation" ? 1 : 2;
    
    return (
      <div className="field-group">
        {(["x", "y", "z"] as const).map((axis) => {
          const currentValue = selectedModel ? selectedModel[field][axis] : 0;
          
          return (
            <div key={axis}>
              <label>{axis.toUpperCase()}</label>
              
              {/* Increment button */}
              <button
                onClick={() => onChange(field, axis, currentValue + step)}
                title={`Increase ${axis} by ${step}`}
              >
                â–²
              </button>
              
              {/* Input field */}
              <input
                type="number"
                step={step}
                value={currentValue.toFixed(precision)}
                onChange={(e) => {
                  const value = parseFloat(e.target.value);
                  if (!isNaN(value)) onChange(field, axis, value);
                }}
                className="no-spin"
                title={`${field} ${axis}: ${currentValue.toFixed(precision)}`}
              />
              
              {/* Decrement button */}
              <button
                onClick={() => onChange(field, axis, currentValue - step)}
                title={`Decrease ${axis} by ${step}`}
              >
                â–¼
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  // Add keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedModel) return;
      
      const step = e.shiftKey ? 0.01 : 0.1; // Fine control with Shift
      
      // Position controls (Arrow keys)
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onChange("position", "x", selectedModel.position.x - step);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onChange("position", "x", selectedModel.position.x + step);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        onChange("position", "z", selectedModel.position.z - step);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        onChange("position", "z", selectedModel.position.z + step);
      }
      
      // Height controls (Page Up/Down)
      else if (e.key === "PageUp") {
        e.preventDefault();
        onChange("position", "y", selectedModel.position.y + step);
      } else if (e.key === "PageDown") {
        e.preventDefault();
        onChange("position", "y", selectedModel.position.y - step);
      }
      
      // Rotation controls (Q/E for Y rotation)
      else if (e.key === "q" || e.key === "Q") {
        e.preventDefault();
        onChange("rotation", "y", selectedModel.rotation.y - (Math.PI / 18)); // 10 degrees
      } else if (e.key === "e" || e.key === "E") {
        e.preventDefault();
        onChange("rotation", "y", selectedModel.rotation.y + (Math.PI / 18)); // 10 degrees
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedModel, onChange]);

  return (
    <div style={{ paddingBottom: 20 }} className="properties-panel">
      <h2 style={{ margin: "0 0 10px" }}>PROPERTIES</h2>

      <h4 style={{ margin: "0 0 3px" }}>Position</h4>
      {renderVectorControls("position")}

      <h4 style={{ margin: "16px 0 3px" }}>Rotation</h4>
      {renderVectorControls("rotation")}

      <h4 style={{ margin: "16px 0 3px" }}>Scale</h4>
      {renderVectorControls("scale")}


    </div>
  );
}

/* ==============================
   PreviewFollower (from PreviewFollower.tsx)
   ============================== */
function PreviewFollower({ object }: { object: THREE.Object3D }) {
  const { camera, mouse } = useThree();
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  useFrame(() => {
    if (object) {
      raycaster.setFromCamera(mouse, camera);
      const point = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, point);
      point.x = Math.round(point.x * 2) / 2;
      point.z = Math.round(point.z * 2) / 2;
      object.position.copy(point);
    }
  });

  return <primitive object={object} />;
}

/* ==============================
   ModelWrapper (from ModelWrapper.tsx)
   ============================== */
function ModelWrapper({
  model,
  position,
  isSelected,
  onClick,
}: {
  model: THREE.Object3D;
  position: { x: number; y: number; z: number };
  isSelected: boolean;
  onClick: () => void;
}) {
  const helperRef = useRef<THREE.BoxHelper | null>(null);

  useEffect(() => {
    model.position.set(position.x, position.y, position.z);
  }, [model, position.x, position.y, position.z]);

  useEffect(() => {
    if (isSelected) {
      if (!helperRef.current) {
        helperRef.current = new THREE.BoxHelper(model, 0xffd700);
      }
      helperRef.current.update();
    } else {
      if (helperRef.current) {
        (helperRef.current.geometry as any)?.dispose?.();
        (helperRef.current.material as any)?.dispose?.();
        helperRef.current = null;
      }
    }
  }, [isSelected, model]);

  return (
    <>
      <primitive
        object={model}
        onClick={(e: any) => {
          e.stopPropagation();
          onClick();
        }}
      />
      {isSelected && helperRef.current && (
        <primitive
          object={helperRef.current}
          onPointerDown={(e: any) => e.stopPropagation()}
        />
      )}
    </>
  );
}

/* ==============================
   ModelEditor (from ModelEditor.tsx)
   ============================== */
type Tool = "select" | "translate" | "scale" | "rotate" | "floor";

function ThreeRefs({
  onReady,
}: {
  onReady: (ctx: {
    camera: THREE.Camera;
    size: { width: number; height: number };
    scene: THREE.Scene;
  }) => void;
}) {
  const { camera, size, scene } = useThree();
  useEffect(
    () => void onReady({ camera, size, scene }),
    [camera, size, scene, onReady]
  );
  return null;
}

function ModelEditor() {
  const [models, setModels] = useState<
    {
      model: THREE.Object3D;
      position: { x: number; y: number; z: number };
      rotation: { x: number; y: number; z: number };
      scale: { x: number; y: number; z: number };
      name?: string;
      source?: "library" | "custom" | "group" | "ai-generated";
      modelId?: string;
      url?: string;
      fileName?: string;
      groupChildren?: any; // For saving group structure
    }[]
  >([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedSet, setSelectedSet] = useState<Set<number>>(new Set());

  const [previewModel, setPreviewModel] = useState<THREE.Object3D | null>(null);
  const [activeTool, setActiveTool] = useState<Tool>("translate");
  const [showGrid, setShowGrid] = useState(true);
  const [query, setQuery] = useState<string>("");
  
  type Category =
  | "ALL"
  | "Frame"
  | "Link"
  | "Sensor"
  | "Motor"
  | "Board"
  | "Other";

  const [category, setCategory] = useState<Category>("ALL");
  const [canvasMode, setCanvasMode] = useState<"dark" | "light">("light"); // Canvas mode toggle

  const [gizmoSpace, setGizmoSpace] = useState<"world" | "local">("world");

  const transformRef = useRef<any>(null);
  const orbitRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.Camera | null>(null);
  const sizeRef = useRef<{ width: number; height: number } | null>(null);

  const canvasShellRef = useRef<HTMLDivElement | null>(null);

  // NEW: Save/Load functionality
  const [searchParams] = useSearchParams();
  const { saveProject, loadProject, saving } = useProjectSave();
  const [currentProjectId, setCurrentProjectId] = useState<string | undefined>();
  const [projectName, setProjectName] = useState("Untitled Project");

  const [isSelecting, setIsSelecting] = useState(false);
  const [selStart, setSelStart] = useState<{ x: number; y: number } | null>(
    null
  );
  const [selEnd, setSelEnd] = useState<{ x: number; y: number } | null>(null);

  const selectionGroupRef = useRef<THREE.Group | null>(null);

  const normalizeVN = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const filteredList = useMemo(() => {
    const q = normalizeVN(query);

    return modelsList.filter((m: any) => {
      const matchQuery =
        !q || normalizeVN(m.name).includes(q);

      const matchCategory =
        category === "ALL" || m.category === category;

      return matchQuery && matchCategory;
    });
  }, [query, category]);

  // Quáº£n lÃ½ class body Ä‘á»ƒ áº©n scroll bar chá»‰ cho trang Design
  useEffect(() => {
    // ThÃªm class khi vÃ o trang Design
    document.body.classList.add('design-page-active');
    
    // Cleanup: xÃ³a class khi rá»i khá»i trang Design
    return () => {
      document.body.classList.remove('design-page-active');
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete") {
        teardownSelectionGroup();
        if (selectedSet.size > 0) {
          // Remove models from scene before removing from state
          selectedSet.forEach((i) => {
            if (models[i] && models[i].model && sceneRef.current) {
              sceneRef.current.remove(models[i].model);
            }
          });
          setModels((prev) => prev.filter((_, i) => !selectedSet.has(i)));
          setSelectedSet(new Set());
          setSelectedIndex(null);
        } else if (selectedIndex !== null) {
          // Remove model from scene before removing from state
          if (models[selectedIndex] && models[selectedIndex].model && sceneRef.current) {
            sceneRef.current.remove(models[selectedIndex].model);
          }
          setModels((prev) => ModelController.delete(prev, selectedIndex));
          setSelectedIndex(null);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, selectedSet, models]);

  const handleDragStart = (url: string, modelId?: string) => {
    const loader = new GLTFLoader();
    loader.load(url, (gltf) => {
      const model = gltf.scene;
      model.scale.set(0.01, 0.01, 0.01);
      
      // Mark as library model
      (model as any).userData = {
        source: "library",
        modelId: modelId || url,
        url: url,
      };
      
      setPreviewModel(model);
    });
  };

  const handleMouseUp = () => {
    if (previewModel) {
      teardownSelectionGroup();
      const clone = previewModel.clone(true);
      const rot = clone.rotation;
      const scale = clone.scale;
      const userData = (previewModel as any).userData || {};
      
      // Copy userData to clone
      (clone as any).userData = {
        source: userData.source || "library",
        modelId: userData.modelId,
        url: userData.url,
        fileName: userData.fileName,
      };
      
      setModels((prev) => [
        ...prev,
        {
          model: clone,
          position: {
            x: clone.position.x,
            y: clone.position.y,
            z: clone.position.z,
          },
          rotation: { x: rot.x, y: rot.y, z: rot.z },
          scale: { x: scale.x, y: scale.y, z: scale.z },
          source: userData.source || "library",
          modelId: userData.modelId,
          url: userData.url,
          fileName: userData.fileName,
        },
      ]);
      const idx = models.length;
      setSelectedIndex(idx);
      setSelectedSet(new Set([idx]));
      setPreviewModel(null);
      setGizmoSpace("world");
    }
  };

  // NEW: Handle AI-generated models
  const handleAIModelGenerated = (threeObject: any, modelSpec: any) => {
    teardownSelectionGroup();
    
    // Position model at scene center
    threeObject.position.set(0, 0, 0);
    
    // Mark as AI-generated model and preserve URL info
    (threeObject as any).userData = {
      source: "ai-generated",
      modelSpec: modelSpec,
      meshyUrl: modelSpec?.modelUrl || modelSpec?.downloadUrl, // Preserve Meshy.ai URL
    };
    
    // Add to models array
    setModels((prev) => [
      ...prev,
      {
        model: threeObject,
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        name: modelSpec.name,
        source: "ai-generated",
        url: modelSpec?.modelUrl || modelSpec?.downloadUrl, // Add URL for saving
      },
    ]);
    
    // Select the new model
    const idx = models.length;
    setSelectedIndex(idx);
    setSelectedSet(new Set([idx]));
    setGizmoSpace("world");
  };

  const importModel = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Check file size (50MB limit)
    const maxSize = 50 * 1024 * 1024; // 50MB in bytes
    if (file.size > maxSize) {
      alert(`File too large! Maximum size is 50MB.\nYour file: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
      event.target.value = ""; // Reset input
      return;
    }
    
    try {
      teardownSelectionGroup();
      const imported = await FileIOController.importFile(file);
      if (!imported) return;
      const { model } = imported;
      
      // Mark as custom model
      (model as any).userData = {
        source: "custom",
        fileName: file.name,
      };
      
      setModels((prev) => [
        ...prev,
        {
          model,
          position: { x: 0, y: 0.5, z: 0 },
          rotation: { x: 0, y: 0, z: 0 },
          scale: { x: 1, y: 1, z: 1 },
          source: "custom",
          fileName: file.name,
        },
      ]);
      const idx = models.length;
      setSelectedIndex(idx);
      setSelectedSet(new Set([idx]));
      setGizmoSpace("world");
    } catch (err) {
      console.error("Import error:", err);
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const exportAll = async () => {
    if (!sceneRef.current || models.length === 0) return;

    const exportRoot = new THREE.Group();
    sceneRef.current.add(exportRoot);

    const moved: THREE.Object3D[] = [];
    models.forEach(({ model }) => {
      exportRoot.attach(model);
      moved.push(model);
    });

    await FileIOController.exportWithDialog(exportRoot, "scene");

    moved.forEach((obj) => sceneRef.current!.attach(obj));
    sceneRef.current.remove(exportRoot);
  };

  const exportGLB = () => {
    if (!sceneRef.current || models.length === 0) return;

    // Táº¡o group táº¡m Ä‘á»ƒ export
    const exportRoot = new THREE.Group();
    sceneRef.current.add(exportRoot);

    // ÄÆ°a Táº M cÃ¡c model tháº­t vÃ o exportRoot theo kiá»ƒu "attach" Ä‘á»ƒ giá»¯ world transform
    const moved: THREE.Object3D[] = [];
    models.forEach(({ model }) => {
      exportRoot.attach(model); // giá»¯ nguyÃªn vá»‹ trÃ­/scale/rotation theo tháº¿ giá»›i
      moved.push(model);
    });

    // Xuáº¥t 1 file GLB chá»©a Táº¤T Cáº¢ váº­t thá»ƒ
    // (náº¿u FileIOController há»— trá»£ Ä‘áº·t tÃªn, báº¡n cÃ³ thá»ƒ truyá»n thÃªm option filename)
    FileIOController.exportGLB(exportRoot);

    // ÄÆ°a cÃ¡c object vá» láº¡i scene nhÆ° cÅ© (khÃ´ng phÃ¡ bá»‘ cá»¥c UI)
    moved.forEach((obj) => sceneRef.current!.attach(obj));
    sceneRef.current.remove(exportRoot);
  };

  // NEW: Save project to Supabase
  const handleSave = async (name: string) => {
    try {
      if (!sceneRef.current) throw new Error("Scene not ready");

      const canvas = document.querySelector("canvas");
      if (!canvas) throw new Error("Canvas not found");

      const camera = cameraRef.current;
      const cameraPosition: [number, number, number] = camera
        ? [camera.position.x, camera.position.y, camera.position.z]
        : [5, 5, 5];

      // Deduplicate models by object UUID to avoid duplicates after group/ungroup mixes
      const uniqueModels = Array.from(
        new Map(models.map((m) => [m.model.uuid, m])).values()
      );

      console.log("Starting save, models count:", uniqueModels.length);

      // Flatten all models (including groups) before saving
      const flattenedModels: typeof models = [];
    
    uniqueModels.forEach((m) => {
      // Check if it's a user-created group (not a library model with children)
      const isUserGroup = m.model instanceof THREE.Group && 
                          m.name === "Group" && 
                          m.model.children.length > 0;
      
      if (isUserGroup) {
        // Flatten user-created group
        m.model.children.forEach((child) => {
          // Get world transform
          child.updateMatrixWorld(true);
          const worldPos = new THREE.Vector3();
          const worldQuat = new THREE.Quaternion();
          const worldScale = new THREE.Vector3();
          child.matrixWorld.decompose(worldPos, worldQuat, worldScale);
          const worldEuler = new THREE.Euler().setFromQuaternion(worldQuat);
          
          // Get metadata from userData
          const childData = (child as any).userData || {};
          
          flattenedModels.push({
            model: child,
            position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
            rotation: { x: worldEuler.x, y: worldEuler.y, z: worldEuler.z },
            scale: { x: worldScale.x, y: worldScale.y, z: worldScale.z },
            source: childData.source || "library",
            modelId: childData.modelId,
            url: childData.url,
            fileName: childData.fileName,
          });
        });
      } else {
        // Regular model (library or custom) - save as is, pulling metadata from userData as fallback
        const meta = (m.model as any).userData || {};
        flattenedModels.push({
          ...m,
          source: m.source || meta.source || "library",
          modelId: m.modelId ?? meta.modelId,
          url: m.url ?? meta.url,
          fileName: m.fileName ?? meta.fileName,
        });
      }
    });

      console.log("Flattened models:", flattenedModels.length);
      console.log("Models data:", flattenedModels.map(m => ({
        source: m.source,
        hasModel: !!m.model,
        url: m.url,
        fileName: m.fileName
      })));

      const result = await saveProject({
        projectId: currentProjectId,
        projectName: name,
        models: flattenedModels,
        canvasElement: canvas,
        cameraPosition,
        cameraTarget: [0, 0, 0],
      });

      console.log("Save successful:", result);
      setCurrentProjectId(result.id);
      setProjectName(name);
      alert("Project saved successfully!");
    } catch (error) {
      console.error("Save failed:", error);
      alert(`Failed to save project: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  // NEW: Load project from URL
  useEffect(() => {
    const projectId = searchParams.get("projectId");
    if (!projectId) return;

    let mounted = true;
    (async () => {
      try {
        const project = await loadProject(projectId);
        if (!project || !mounted) return;

        setCurrentProjectId(project.id);
        setProjectName(project.name);

        // Load models using improved service
        const loadedModels = await Promise.all(
          project.models.map(async (modelData) => {
            try {
              // Skip groups (they should have been flattened when saved)
              if (modelData.type === "group") {
                console.warn("Unexpected group in saved data, skipping");
                return null;
              }
              
              // Regular model (library or custom)
              if (!modelData.url) {
                // Special handling for chatbot models
                if (modelData.modelId && modelData.modelId.startsWith('chatbot_')) {
                  console.warn("Chatbot model has no URL - these models cannot be restored from save:", modelData);
                  // TODO: Implement chatbot model regeneration or caching
                  return null;
                } else {
                  console.warn("Model has no URL, skipping:", modelData);
                  return null;
                }
              }
              
              // Use improved loading service (handles Meshy.ai models)
              const model = await Project3DService.loadModelFromUrl(modelData.url);
              
              if (!model) {
                console.warn("Failed to load model from URL:", modelData.url);
                return null;
              }
              
              // Store metadata in userData for group/ungroup operations
              (model as any).userData = {
                source: modelData.type,
                modelId: modelData.modelId,
                url: modelData.url,
                fileName: modelData.fileName,
              };
              
              // Apply saved rotation and scale
              model.rotation.set(
                modelData.transform.rotation.x,
                modelData.transform.rotation.y,
                modelData.transform.rotation.z
              );
              model.scale.set(
                modelData.transform.scale.x,
                modelData.transform.scale.y,
                modelData.transform.scale.z
              );
              
              // Position will be applied by ModelWrapper

              return {
                model: model,
                position: modelData.transform.position,
                rotation: modelData.transform.rotation,
                scale: modelData.transform.scale,
                source: modelData.type,
                modelId: modelData.modelId,
                url: modelData.url,
                fileName: modelData.fileName,
              };
            } catch (err) {
              console.error("Failed to load model:", modelData, err);
              return null;
            }
          })
        );
        
        // Filter out null entries (failed loads)
        const validModels = loadedModels.filter((m) => m !== null) as Exclude<
          typeof loadedModels[number],
          null
        >[];

        if (mounted) {
          setModels(validModels);
        }
      } catch (error) {
        console.error("Failed to load project:", error);
        alert("Failed to load project");
      }
    })();

    return () => {
      mounted = false;
    };
  }, [searchParams, loadProject]);

  //------------------------save github (OLD - keep for backward compatibility)-------------------
  const GITHUB = {
    owner: "phamhacmemory",
    repo: "Storage", // <-- ÄÃšNG repo
    branch: "main",
    folder: "",
    token:
      "", // dÃ¡n token cÃ³ Contents: Read & write
  };
  //configureGitHub(GITHUB);
  configureProjectUser("test00", "user123"); // báº¡n Ä‘á»•i giÃ¡ trá»‹ khi cáº§n

  function getCurrentUserId(): string {
    return (
      (window as any).__CURRENT_USER_ID__ || // náº¿u báº¡n cÃ³ gÃ¡n global
      localStorage.getItem("userId") || // Ä‘á»c tá»« localStorage (Ä‘Ã£ set khi login)
      "guest" // fallback
    );
  }

  function nextProjectIndexFor(userId: string): number {
    const key = `projectCounter:${userId}`;
    const current = parseInt(localStorage.getItem(key) || "0", 10);
    localStorage.setItem(key, String(current + 1));
    return current; // tráº£ vá» sá»‘ hiá»‡n táº¡i Ä‘á»ƒ dÃ¹ng cho láº§n Save nÃ y
  }

  function pad(n: number, width = 2): string {
    return String(n).padStart(width, "0");
  }

  function consumeGitHubTokenOnce(): string {
    const key = "gh_pat_once";
    const t = sessionStorage.getItem(key) || "";
    if (t) sessionStorage.removeItem(key); // dÃ¹ng xong lÃ  xoÃ¡
    return t;
  }

  const Save = async () => {
    if (!sceneRef.current) return alert("Scene chÆ°a sáºµn sÃ ng.");
    try {
      const userId = getCurrentUserId(); // vÃ­ dá»¥ "user123"
      const idx = nextProjectIndexFor(userId);
      const projectId = String(idx);
      const token = consumeGitHubTokenOnce();
      if (!token)
        return alert(
          "ChÆ°a cÃ³ token. DÃ¡n token á»Ÿ Ã´ trÃªn rá»“i báº¥m 'Set Token' trÆ°á»›c khi Save."
        );
      configureGitHub({
        owner: "phamhacmemory",
        repo: "Storage",
        branch: "main",
        folder: "",
        token,
      });
      configureProjectUser(projectId, userId);
      const { fileName } = await saveAllToGit(models, sceneRef.current);
      alert(`ÄÃ£ lÆ°u ${fileName} lÃªn GitHub`);
    } catch (e: any) {
      console.error(e);
      alert("Save tháº¥t báº¡i: " + (e?.message || e));
    }
  };

  const updateModelValue = (field: string, axis: string, value: number) => {
    const i =
      selectedIndex !== null ? selectedIndex : [...selectedSet][0] ?? null;
    if (i === null) return;
    const obj = models[i];
    (obj.model as any)[field][axis] = value;
    setModels((prev) =>
      prev.map((m, idx) =>
        idx === i
          ? { ...m, [field]: { ...(m as any)[field], [axis]: value } }
          : m
      )
    );
  };

  const placeOnFloor = () => {
    const i =
      selectedIndex !== null ? selectedIndex : [...selectedSet][0] ?? null;
    if (i === null) return;
    setModels((prev) => {
      const obj = { ...prev[i] };
      (obj.model as any).position.y = 0;
      obj.position.y = 0;
      return prev.map((m, idx) => (idx === i ? obj : m));
    });
  };

  const handlePickOne = (i: number) => {
    teardownSelectionGroup();
    setSelectedIndex(i);
    setSelectedSet(new Set([i]));
    setGizmoSpace("world");
  };

  const computeCentroid = (indices: number[]) => {
    const c = new THREE.Vector3();
    if (!indices.length) return c;
    indices.forEach((i) => {
      if (models[i] && models[i].model) {
        c.add(models[i].model.getWorldPosition(new THREE.Vector3()));
      }
    });
    return c.multiplyScalar(1 / indices.length);
  };

  const onGroup = () => {
    if (!sceneRef.current) return;
    if (selectedSet.size <= 1) return;
    teardownSelectionGroup();

    const indices = [...selectedSet];
    const centroid = computeCentroid(indices);
    const group = new THREE.Group();
    group.position.copy(centroid);
    sceneRef.current.add(group);

    indices.forEach((i) => {
      if (models[i] && models[i].model) {
        group.attach(models[i].model);
      }
    });

    const newEntry = {
      model: group,
      position: {
        x: group.position.x,
        y: group.position.y,
        z: group.position.z,
      },
      rotation: {
        x: group.rotation.x,
        y: group.rotation.y,
        z: group.rotation.z,
      },
      scale: { x: group.scale.x, y: group.scale.y, z: group.scale.z },
      name: "Group",
      source: "group" as const,
    };

    const kept = models.filter((_, idx) => !selectedSet.has(idx));
    const next = [...kept, newEntry];

    setModels(next);
    const newIndex = next.length - 1;
    setSelectedIndex(newIndex);
    setSelectedSet(new Set([newIndex]));
    setActiveTool("translate");
    setGizmoSpace("world");
  };

  const onDegroup = () => {
    if (!sceneRef.current) return;
    const i =
      selectedIndex !== null ? selectedIndex : [...selectedSet][0] ?? null;
    if (i === null) return;

    const entry = models[i];
    if (
      !(entry.model instanceof THREE.Group) ||
      entry.model.children.length === 0
    )
      return;

    teardownSelectionGroup();

    const group = entry.model as THREE.Group;
    const childEntries: typeof models = [];
    const children = [...group.children];

    children.forEach((child) => {
      sceneRef.current!.attach(child);
      child.updateMatrixWorld(true);
      const childMeta = (child as any).userData || {};
      // Ensure metadata stays on the three object for future group operations
      (child as any).userData = {
        ...childMeta,
        source: childMeta.source || entry.source || "library",
        modelId: childMeta.modelId ?? (entry as any).modelId,
        url: childMeta.url ?? (entry as any).url,
        fileName: childMeta.fileName ?? (entry as any).fileName,
      };
      childEntries.push({
        model: child,
        position: {
          x: child.position.x,
          y: child.position.y,
          z: child.position.z,
        },
        rotation: {
          x: (child.rotation as any).x,
          y: (child.rotation as any).y,
          z: (child.rotation as any).z,
        },
        scale: { x: child.scale.x, y: child.scale.y, z: child.scale.z },
        name: child.name,
        source: (child as any).userData.source || "library",
        modelId: (child as any).userData.modelId,
        url: (child as any).userData.url,
        fileName: (child as any).userData.fileName,
      });
    });

    sceneRef.current.remove(group);
    const next = models.filter((_, idx) => idx !== i).concat(childEntries);

    setModels(next);
    const base = next.length - childEntries.length;
    setSelectedIndex(base);
    setSelectedSet(new Set([base]));
    setGizmoSpace("world");
  };

  const onTransformChange = () => {
    const i =
      selectedIndex !== null ? selectedIndex : [...selectedSet][0] ?? null;
    if (i === null || !models[i] || !models[i].model) return;
    const obj = models[i].model;
    setModels((prev) =>
      prev.map((item, idx) =>
        idx === i
          ? {
              ...item,
              position: {
                x: obj.position.x,
                y: obj.position.y,
                z: obj.position.z,
              },
              rotation: {
                x: (obj.rotation as any).x,
                y: (obj.rotation as any).y,
                z: (obj.rotation as any).z,
              },
              scale: { x: obj.scale.x, y: obj.scale.y, z: obj.scale.z },
            }
          : item
      )
    );
  };

  const toolButtonStyle: React.CSSProperties = {
    backgroundColor: "#222",
    color: "#95ed1b",
    border: "1px solid #95ed1b",
    borderRadius: 6,
    padding: "10px 12px",
    cursor: "pointer",
    fontSize: 16,
  };

  const getLocalXY = (e: React.MouseEvent) => {
    const rect = canvasShellRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const beginSelection = (e: React.MouseEvent) => {
    if (activeTool !== "select") return;
    const t = e.target as HTMLElement;
    if (t.closest("button") || t.closest(".inspector")) return;
    if ((transformRef.current as any)?.dragging) return;
    const p = getLocalXY(e);
    setIsSelecting(true);
    setSelStart(p);
    setSelEnd(p);
  };

  const updateSelection = (e: React.MouseEvent) => {
    if (activeTool !== "select" || !isSelecting) return;
    setSelEnd(getLocalXY(e));
  };

  const createSelectionGroup = (indices: number[]) => {
    if (!sceneRef.current || indices.length <= 1) return;
    teardownSelectionGroup();
    const centroid = computeCentroid(indices);
    const g = new THREE.Group();
    g.position.copy(centroid);
    sceneRef.current.add(g);
    indices.forEach((i) => {
      if (models[i] && models[i].model) {
        g.attach(models[i].model);
      }
    });
    selectionGroupRef.current = g;
  };

  const teardownSelectionGroup = () => {
    const g = selectionGroupRef.current;
    if (!g || !sceneRef.current) return;
    const children = [...g.children];
    children.forEach((ch) => sceneRef.current!.attach(ch));
    sceneRef.current.remove(g);
    selectionGroupRef.current = null;
  };

  const finishSelection = () => {
    if (activeTool !== "select") return;
    if (
      !isSelecting ||
      !cameraRef.current ||
      !sizeRef.current ||
      !selStart ||
      !selEnd
    ) {
      setIsSelecting(false);
      return;
    }
    const cam = cameraRef.current as THREE.PerspectiveCamera;
    const { width, height } = sizeRef.current!;

    const x1 = Math.min(selStart.x, selEnd.x);
    const y1 = Math.min(selStart.y, selEnd.y);
    const x2 = Math.max(selStart.x, selEnd.x);
    const y2 = Math.max(selStart.y, selEnd.y);

    const newly = new Set<number>();
    models.forEach((item, idx) => {
      const wp = new THREE.Vector3();
      item.model.getWorldPosition(wp);
      wp.project(cam);
      const sx = (wp.x * 0.5 + 0.5) * width;
      const sy = (-wp.y * 0.5 + 0.5) * height;
      if (sx >= x1 && sx <= x2 && sy >= y1 && sy <= y2) newly.add(idx);
    });

    setSelectedSet(newly);
    setSelectedIndex(newly.size === 1 ? [...newly][0] : null);
    setGizmoSpace("world");
    setIsSelecting(false);

    if (newly.size > 1) {
      createSelectionGroup([...newly]);
    } else {
      teardownSelectionGroup();
    }
  };

  const placeholderThumb =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="100%" height="100%" fill="#f9f9f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#999" font-size="12">thumb</text></svg>`
    );

  return (
    <div
      className="design-page-container"
      style={{
        display: "flex",
        height: "100%", // Use full available height from parent
        overflow: "hidden",
      }}
    >
      <aside
        className="scrollable model-sidebar"
      >
        <div style={{ marginBottom: 8 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search model ..."
            style={{
              width: "85%",
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid #333",
              background: "#1b1b1b",
              color: "#f4d35e",
              outline: "none",
            }}
          />
        </div>
        <div style={{ marginBottom: 10 }}>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            style={{
              width: "93%",
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid #333",
              background: "#1b1b1b",
              color: "#f4d35e",
              cursor: "pointer",
            }}
          >
            <option value="ALL">All</option>
            <option value="Frame">Frame</option>
            <option value="Link">Link</option>
            <option value="Sensor">Sensor</option>
            <option value="Motor">Motor</option>
            <option value="Board">Board</option>
            <option value="Other">Other...</option>
          </select>
        </div>

        <div className="model-list-container">
          <div className="model-grid">
            {(filteredList.length ? filteredList : []).map((item: any) => (
              <div
                key={item.url + item.name}
                draggable
                onDragStart={() => handleDragStart(item.url, item.name)}
                className="model-card"
                style={{ width: "100px" }}
                title={item.name}
              >
                <img
                  src={
                    item.img || guessThumbFromUrl(item.url) || placeholderThumb
                  }
                  onError={(e) => {
                    const el = e.currentTarget as HTMLImageElement;
                    if (el.src !== placeholderThumb) el.src = placeholderThumb;
                  }}
                  alt={item.name}
                  className="model-thumb"
                />
                <div className="model-label">{item.name}</div>
              </div>
            ))}
            {filteredList.length === 0 && (
              <div
                style={{ color: "#aaa", fontSize: 12, gridColumn: "1 / -1" }}
              >
                KhÃ´ng tÃ¬m tháº¥y mÃ´ hÃ¬nh phÃ¹ há»£p.
              </div>
            )}
          </div>
        </div>
      </aside>

      <div 
        style={{ flex: 1, position: "relative" }} 
        className={`canvas-wrapper ${canvasMode}-mode`}
        ref={canvasShellRef}
      >
        <div
          style={{
            position: "absolute",
            top: 80,
            left: 10,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            zIndex: 10,
          }}
        >
          <button
            style={{
              backgroundColor: activeTool === "translate" ? "#333" : "#222",
              width: 50,
              height: 50,
              padding: 0,
              borderRadius: "12px",
              borderColor: "#f4d35e",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Cháº¿ Ä‘á»™ chá»n vÃ¹ng"
            onClick={() => {
              setActiveTool("select");
              setGizmoSpace("world");
              teardownSelectionGroup();
            }}
          >
            <img
              src="selection.png"
              alt="Select"
              style={{
                width: "60%",
                height: "60%",
                objectFit: "contain",
                pointerEvents: "none",
              }}
            />
          </button>

          <button
            style={{
              backgroundColor: activeTool === "translate" ? "#333" : "#222",
              width: 50,
              height: 50,
              padding: 0,
              borderRadius: "12px",
              borderColor: "#f4d35e",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={() => {
              setActiveTool("translate");
              setGizmoSpace("world");
            }}
          >
            <img
              src="move.png"
              alt="Translate"
              style={{
                width: "60%",
                height: "60%",
                objectFit: "contain",
                pointerEvents: "none",
              }}
            />
          </button>

          <button
            style={{
              backgroundColor: activeTool === "translate" ? "#333" : "#222",
              width: 50,
              height: 50,
              padding: 0,
              borderRadius: "12px",
              borderColor: "#f4d35e",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={() => {
              setActiveTool("scale");
              setGizmoSpace("world");
            }}
          >
            <img
              src="scale.png"
              alt="Scale"
              style={{
                width: "60%",
                height: "60%",
                objectFit: "contain",
                pointerEvents: "none",
              }}
            />
          </button>

          <button
            style={{
              backgroundColor: activeTool === "translate" ? "#333" : "#222",
              width: 50,
              height: 50,
              padding: 0,
              borderRadius: "12px",
              borderColor: "#f4d35e",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={() => {
              setActiveTool("rotate");
              setGizmoSpace("world");
            }}
          >
            <img
              src="360.png"
              alt="Rotate"
              style={{
                width: "60%",
                height: "60%",
                objectFit: "contain",
                pointerEvents: "none",
              }}
            />
          </button>
        </div>

        <div className="tool-pair-container">
          <div className="tool-pair">
            <button className="tool-btn" onClick={placeOnFloor}>
              <img
                src="/snap.png"
                alt="Snap"
                style={{ width: "40px", height: "40px" }}
              />
            </button>
            <button 
              className={`tool-btn ${showGrid ? 'active' : ''}`} 
              onClick={() => setShowGrid(!showGrid)}
              title={showGrid ? "Hide Grid" : "Show Grid"}
            >
              <img
                src="/grid.png"
                alt="Toggle Grid"
                style={{ width: "70%", height: "100%", objectFit: "contain" }}
              />
            </button>
          </div>

          <div className="tool-pair">
            <button className="tool-btn" onClick={onGroup}>
              <img
                src="/group.png"
                alt="Group"
                style={{ width: "40px", height: "40px" }}
              />
            </button>
            <button className="tool-btn" onClick={onDegroup}>
              <img
                src="/ungroup.png"
                alt="Ungroup"
                style={{ width: "40px", height: "40px" }}
              />
            </button>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            display: "flex",
            flexDirection: "row",
            gap: 10,
            zIndex: 10,
          }}
        >
          <button 
            style={{
              ...toolButtonStyle,
              background: canvasMode === "light" ? "#95ed1b" : "#222",
              color: canvasMode === "light" ? "#000" : "#95ed1b",
            }}
            onClick={() => setCanvasMode(canvasMode === "light" ? "dark" : "light")}
            title={`Switch to ${canvasMode === "light" ? "Dark" : "Light"} Mode`}
          >
            {canvasMode === "light" ? "Dark Mode" : "Light Mode"}
          </button>
          <button
            style={toolButtonStyle}
            onClick={() => inputRef.current?.click()}
          >
            Import
          </button>
          <input
            ref={inputRef}
            type="file"
            style={{ display: "none" }}
            accept=".glb,.stl,.obj"
            onChange={importModel}
          />
          <button style={toolButtonStyle} onClick={exportGLB}>
            Export
          </button>
          <SaveProjectButton
            onSave={handleSave}
            saving={saving}
            currentProjectName={projectName}
          />
        </div>

        {activeTool === "select" && (
          <div
            onMouseDown={beginSelection}
            onMouseMove={updateSelection}
            onMouseUp={finishSelection}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 5,
              pointerEvents: "auto",
              right: "240px", // Don't cover Properties panel
            }}
          >
            {isSelecting && selStart && selEnd && (
              <div
                style={{
                  position: "absolute",
                  left: Math.min(selStart.x, selEnd.x),
                  top: Math.min(selStart.y, selEnd.y),
                  width: Math.abs(selEnd.x - selStart.x),
                  height: Math.abs(selEnd.y - selStart.y),
                  border: "1px dashed #FFD700",
                  background: "rgba(255,215,0,0.1)",
                  pointerEvents: "none",
                }}
              />
            )}
          </div>
        )}

        <Canvas
          style={{ 
            background: canvasMode === "light" ? '#4a4a4a' : '#1a1a1a'
          }}
          camera={{ position: [5, 5, 5], fov: 60 }}
          shadows
          onMouseUp={handleMouseUp}
          onPointerMissed={() => {
            if (activeTool !== "select") {
              setSelectedIndex(null);
              setSelectedSet(new Set());
              teardownSelectionGroup();
              setGizmoSpace("world");
            }
          }}
        >
          <ThreeRefs
            onReady={({ camera, size, scene }) => {
              cameraRef.current = camera;
              sizeRef.current = { width: size.width, height: size.height };
              sceneRef.current = scene;
            }}
          />

          {/* Dynamic lighting based on canvas mode */}
          <ambientLight intensity={canvasMode === "light" ? 1.5 : 0.8} />
          <directionalLight 
            position={[5, 10, 5]} 
            intensity={canvasMode === "light" ? 2.2 : 1.5} 
            castShadow 
          />
          <directionalLight 
            position={[-5, 5, -5]} 
            intensity={canvasMode === "light" ? 1.2 : 0.6} 
          />
          <directionalLight 
            position={[0, 10, -5]} 
            intensity={canvasMode === "light" ? 1.0 : 0.4} 
          />
          <hemisphereLight 
            intensity={canvasMode === "light" ? 1.2 : 0.6} 
            groundColor={canvasMode === "light" ? "#888888" : "#333333"} 
          />
          {showGrid && <InfiniteGrid mode={canvasMode} />}

          <OrbitControls ref={orbitRef as any} makeDefault />
          <Suspense fallback={null}>
            {models.map((item, i) => (
              <ModelWrapper
                key={i}
                model={item.model}
                position={item.position}
                isSelected={selectedSet.has(i) || i === selectedIndex}
                onClick={() => {
                  if (activeTool === "select") {
                    teardownSelectionGroup();
                    setSelectedIndex(i);
                    setSelectedSet(new Set([i]));
                  } else {
                    handlePickOne(i);
                  }
                }}
              />
            ))}
            {previewModel && <PreviewFollower object={previewModel} />}
          </Suspense>

          {activeTool !== "select" &&
            (selectionGroupRef.current ||
              (selectedIndex !== null && models[selectedIndex]?.model) ||
              (selectedSet.size === 1 && models[[...selectedSet][0]]?.model)) && (
              <TransformControls
                ref={transformRef as any}
                object={
                  selectionGroupRef.current
                    ? selectionGroupRef.current
                    : selectedIndex !== null && models[selectedIndex]?.model
                    ? models[selectedIndex].model
                    : models[[...selectedSet][0]]?.model
                }
                mode={
                  activeTool === "rotate"
                    ? "rotate"
                    : activeTool === "scale"
                    ? "scale"
                    : "translate"
                }
                space={gizmoSpace}
                showX
                showY
                showZ
                onPointerDown={() => {
                  if (activeTool === "scale" || activeTool === "rotate")
                    setGizmoSpace("local");
                  else setGizmoSpace("world");
                  if (orbitRef.current)
                    (orbitRef.current as any).enabled = false;
                }}
                onPointerUp={() => {
                  setGizmoSpace("world");
                  if (orbitRef.current)
                    (orbitRef.current as any).enabled = true;
                }}
                onObjectChange={() => {
                  if (!selectionGroupRef.current) {
                    onTransformChange();
                  } else {
                    // for group selection, we keep transform visual only
                  }
                }}
              />
            )}
        </Canvas>
      </div>

      <aside
        className="inspector"
        style={{ 
          overflowY: "auto", 
          height: "100%",
          position: "relative",
          zIndex: 9999
        }}
      >
        <InspectorPanel
          activeTool="all"
          selectedModel={
            selectionGroupRef.current
              ? null
              : selectedIndex !== null
              ? models[selectedIndex]
              : selectedSet.size === 1
              ? models[[...selectedSet][0]]
              : null
          }
          onChange={updateModelValue}
          showGrid={showGrid}
          setShowGrid={setShowGrid}
          placeOnFloor={placeOnFloor}
        />
      </aside>

      {/* AI Chat Bots: SMART (Groq) + VIP (Meshy) */}
      <DesignChatBot mode="groq" onModelGenerated={handleAIModelGenerated} />
      <DesignChatBot mode="meshy" onModelGenerated={handleAIModelGenerated} />
    </div>
  );
}


/* ==============================
   App (from App.tsx)
   ============================== */
export default function App() {
  const tabs = [
    { label: "Design", content: <ModelEditor /> },
    {
      label: "Coding",
      content: (
        <div 
          className="coming-soon-page"
          style={{ 
            textAlign: "center", 
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "70px", 
            color: "#888",
            height: "100%",
            width: "100%",
            overflow: "hidden",
            position: "relative"
          }}
        >
          Coming Soon
        </div>
      ),
    },
    {
      label: "Simulation",
      content: (
        <div 
          className="coming-soon-page"
          style={{ 
            textAlign: "center", 
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "70px", 
            color: "#888",
            height: "100%",
            width: "100%",
            overflow: "hidden",
            position: "relative"
          }}
        >
          Coming Soon
        </div>
      ),
    },
  ];
  return (
    <div className="app-container" style={{ flexDirection: "column" }}>
      <Tabs tabs={tabs} />
    </div>
  );
}

