// My3DProjects.tsx - Page to manage saved 3D projects
import React, { useEffect, useState, Suspense } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Bounds,
  Environment,
  Grid,
  Html,
} from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter";
import { Project3DService, Project3D } from "../services/Project3DService";
import "./assets.css"; // Reuse assets page styles

/* =================== 3D VIEWER =================== */
interface ModelTransform {
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
}

function ModelGLTF({ 
  url, 
  transform 
}: { 
  url: string; 
  transform?: ModelTransform;
}) {
  const [error, setError] = React.useState(false);
  const [model, setModel] = React.useState<THREE.Object3D | null>(null);
  const backendUrl = process.env.REACT_APP_BACKEND_URL || "";
  
  React.useEffect(() => {
    // Validate URL first
    if (!url || url.trim() === '') {
      console.error('Invalid URL:', url);
      setError(true);
      return;
    }

    // Load model manually with better error handling
    const loader = new GLTFLoader();
    const isMeshy = url.includes("meshy.ai") || url.includes("amazonaws.com");
    const proxyUrl = isMeshy && backendUrl
      ? `${backendUrl}/api/proxy/model?url=${encodeURIComponent(url)}`
      : url;
    
    loader.load(
      proxyUrl,
      (gltf) => {
        const loadedModel = gltf.scene.clone();
        
        // Apply transform if provided
        if (transform) {
          loadedModel.position.set(
            transform.position.x,
            transform.position.y,
            transform.position.z
          );
          loadedModel.rotation.set(
            transform.rotation.x,
            transform.rotation.y,
            transform.rotation.z
          );
          loadedModel.scale.set(
            transform.scale.x,
            transform.scale.y,
            transform.scale.z
          );
        }
        
        setModel(loadedModel);
        setError(false);
      },
      undefined,
      (err) => {
        console.warn('Proxy load failed, trying direct URL:', proxyUrl, err);
        // Try direct URL as final fallback
        if (proxyUrl !== url) {
          loader.load(
            url,
            (gltf) => {
              const loadedModel = gltf.scene.clone();
              if (transform) {
                loadedModel.position.set(
                  transform.position.x,
                  transform.position.y,
                  transform.position.z
                );
                loadedModel.rotation.set(
                  transform.rotation.x,
                  transform.rotation.y,
                  transform.rotation.z
                );
                loadedModel.scale.set(
                  transform.scale.x,
                  transform.scale.y,
                  transform.scale.z
                );
              }
              setModel(loadedModel);
              setError(false);
            },
            undefined,
            (err2) => {
              console.error('Failed to load model:', url, err2);
              setError(true);
            }
          );
        } else {
          console.error('Failed to load model:', url, err);
          setError(true);
        }
      }
    );
  }, [url, transform]);
  
  if (error) {
    return (
      <Html center>
        <div style={{ color: '#999', fontSize: 12, textAlign: 'center' }}>
          ⚠️ Failed to load<br/>
          <span style={{ fontSize: 10 }}>{url?.split('/').pop() || 'Unknown'}</span>
        </div>
      </Html>
    );
  }
  
  if (!model) {
    return (
      <Html center>
        <div style={{ color: '#999', fontSize: 12 }}>Loading...</div>
      </Html>
    );
  }
  
  return <primitive object={model} />;
}

// Component to render multiple models
function MultiModelScene({ 
  models 
}: { 
  models: Array<{ url: string; transform?: ModelTransform }>;
}) {
  return (
    <>
      {models.map((modelData, index) => (
        <Suspense
          key={`${modelData.url}-${index}`}
          fallback={null}
        >
          <ModelGLTF url={modelData.url} transform={modelData.transform} />
        </Suspense>
      ))}
    </>
  );
}

function ModelViewer3D({ 
  models,
  keySeed
}: { 
  models: Array<{ url: string; transform?: ModelTransform }>;
  keySeed: string;
}) {
  if (!models || models.length === 0) return null;

  return (
    <div className="assets__3d">
      <Canvas shadows camera={{ position: [4, 3, 6], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 2]} intensity={1} castShadow />
        <Environment preset="city" />
        <Grid
          cellSize={0.5}
          cellThickness={0.8}
          infiniteGrid
          fadeDistance={40}
          fadeStrength={2}
          /* Use a single grey color for both cell and section lines so preview shows only grey */
          cellColor="#127DF1"
          sectionColor="#127DF1"
        />

        <Bounds key={keySeed} fit clip observe margin={1.2}>
          <Suspense
            fallback={
              <Html center>
                <div className="assets__loader">Loading...</div>
              </Html>
            }
          >
            <MultiModelScene models={models} />
          </Suspense>
        </Bounds>

        <OrbitControls makeDefault enablePan enableZoom enableRotate />
      </Canvas>
    </div>
  );
}

/* =================== MAIN COMPONENT =================== */
export default function My3DProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project3D[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [storageUsage, setStorageUsage] = useState({ used: 0, total: 1024 });

  // Load projects
  useEffect(() => {
    loadProjects();
    loadStorageUsage();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await Project3DService.listProjects();
      setProjects(data);
      setError(null);
    } catch (e: any) {
      setError(e?.message || "Failed to load projects");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadStorageUsage = async () => {
    try {
      const usage = await Project3DService.getStorageUsage();
      setStorageUsage(usage);
    } catch (e) {
      console.error("Failed to load storage usage:", e);
    }
  };

  // Filter projects
  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  // Actions
  const handleOpen = (projectId: string) => {
    navigate(`/design?projectId=${projectId}`);
  };

  const handleDownload = async (project: Project3D) => {
    try {
      // Create a group to hold all models
      const group = new THREE.Group();
      const loader = new GLTFLoader();
      const backendUrl = process.env.REACT_APP_BACKEND_URL || "";

      // Load all models and add to group
      await Promise.all(
        project.models
          .filter(m => m.type !== "group" && m.url) // Skip groups
          .map(async (modelData) => {
          return new Promise<void>((resolve, reject) => {
            const isMeshy = modelData.url!.includes("meshy.ai") || modelData.url!.includes("amazonaws.com");
            const proxyUrl = isMeshy && backendUrl
              ? `${backendUrl}/api/proxy/model?url=${encodeURIComponent(modelData.url!)}`
              : modelData.url!;
            loader.load(
              proxyUrl,
              (gltf) => {
                const model = gltf.scene;
                
                // Apply saved transform
                model.position.set(
                  modelData.transform.position.x,
                  modelData.transform.position.y,
                  modelData.transform.position.z
                );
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
                
                group.add(model);
                resolve();
              },
              undefined,
              (err) => {
                console.warn("Proxy download load failed, try direct", proxyUrl, err);
                if (proxyUrl !== modelData.url!) {
                  loader.load(
                    modelData.url!,
                    (gltf) => {
                      const model = gltf.scene;
                      model.position.set(
                        modelData.transform.position.x,
                        modelData.transform.position.y,
                        modelData.transform.position.z
                      );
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
                      group.add(model);
                      resolve();
                    },
                    undefined,
                    reject
                  );
                } else {
                  reject(err);
                }
              }
            );
          });
        })
      );

      // Export merged group as GLB
      const exporter = new GLTFExporter();
      exporter.parse(
        group,
        (result) => {
          const blob = new Blob([result as ArrayBuffer], {
            type: "model/gltf-binary",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${project.name}.glb`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          
          alert("Download complete!");
        },
        (error) => {
          throw error;
        },
        { binary: true }
      );
    } catch (e: any) {
      alert(`Download failed: ${e?.message || e}`);
      console.error(e);
    }
  };

  const handleDelete = async (projectId: string, projectName: string) => {
    if (!confirm(`Delete project "${projectName}"? This cannot be undone.`)) {
      return;
    }

    try {
      await Project3DService.deleteProject(projectId);
      await loadProjects();
      await loadStorageUsage();
      alert("Project deleted successfully");
    } catch (e: any) {
      alert(`Failed to delete: ${e?.message || e}`);
      console.error(e);
    }
  };



  // Storage percentage
  const storagePercent = Math.round(
    (storageUsage.used / storageUsage.total) * 100
  );

  return (
    <div className="assets assets--light">
      <main className="assets__wrap">
        {/* Top Bar */}
        <div className="assets__top">
          <h2>My 3D Projects</h2>
          <div className="assets__actions">
            <div className="assets__search">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects..."
                aria-label="Search projects"
              />
            </div>

            <NavLink to="/design" className="btn-new-project">
              New Project
            </NavLink>

            <button className="btn-icon" title="Refresh" onClick={loadProjects}>
              <img src="/refresh-icon.png" alt="Refresh" style={{ width: 20, height: 20 }} />
            </button>
          </div>
        </div>

        {/* Storage Indicator */}
        <div
          style={{
            padding: "12px 20px",
            background: "#f5f5f5",
            borderRadius: 8,
            margin: "0 20px 20px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 14, color: "#666" }}>Storage Usage</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>
              {storageUsage.used} MB / {storageUsage.total} MB
            </span>
          </div>
          <div
            style={{
              height: 8,
              background: "#e0e0e0",
              borderRadius: 4,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${storagePercent}%`,
                background:
                  storagePercent > 90
                    ? "#f44336"
                    : storagePercent > 70
                    ? "#ff9800"
                    : "#4caf50",
                transition: "width 0.3s ease",
              }}
            />
          </div>
        </div>

        {/* Loading / Error */}
        {loading && <div className="dim">Loading projects...</div>}
        {error && <div className="dim">Error: {error}</div>}

        {/* Projects Grid */}
        {!loading && !error && (
          <>
            {filteredProjects.length === 0 ? (
              <div className="assets__emptyList">
                <p>No projects yet.</p>
                <NavLink to="/design" className="btn-create">
                  Create your first project
                </NavLink>
              </div>
            ) : (
              <div className="assets__gridCards">
                {filteredProjects.map((project) => {
                  // Prepare all models for preview with their transforms
                  // Filter out groups and models without URL
                  const previewModels = project.models
                    .filter(model => model.type !== "group" && model.url)
                    .map(model => ({
                      url: model.url!,
                      transform: model.transform
                    }));

                  return (
                    <div key={project.id} className="asset-card">
                      <div className="asset-card__preview">
                        {previewModels.length > 0 ? (
                          // Show 3D preview with ALL models
                          <ModelViewer3D 
                            models={previewModels}
                            keySeed={project.id}
                          />
                        ) : project.thumbnail_url ? (
                          // Fallback to thumbnail
                          <img
                            src={project.thumbnail_url}
                            alt={project.name}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                            onError={(e) => {
                              console.error("Thumbnail load error:", e);
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              height: "100%",
                              background: "#f5f5f5",
                              color: "#999",
                            }}
                          >
                            📦 No preview
                          </div>
                        )}
                      </div>

                      <div className="asset-card__body">
                        <div className="asset-card__title">{project.name}</div>
                        <div className="asset-card__meta">
                          <span className="chip">
                            {project.models.length} models
                          </span>
                          <span className="chip">
                            {new Date(project.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="asset-card__actions">
                          <button
                            className="btn sm"
                            onClick={() => handleOpen(project.id)}
                          >
                            Open
                          </button>
                          <button
                            className="btn sm"
                            onClick={() => handleDownload(project)}
                          >
                            Download
                          </button>
                          <button
                            className="btn sm"
                            onClick={() =>
                              handleDelete(project.id, project.name)
                            }
                            style={{ color: "#f44336" }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
