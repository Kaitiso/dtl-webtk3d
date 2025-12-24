import React, { useEffect, useMemo, useState, Suspense } from "react";
import "./assets.css";
import { listGlbFilesFromGithub, GithubGlb } from "../lib/githubGlb";
import { NavLink } from "react-router-dom";
// ==== 3D Viewer ====
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Bounds,
  Center,
  Environment,
  Grid,
  Html,
  useGLTF,
} from "@react-three/drei";

/* =================== 3D MODELS =================== */
function DemoModel() {
  // Demo torusKnot khi chưa có url (giữ nguyên như bản gốc)
  return (
    <Center>
      <mesh castShadow receiveShadow>
        <torusKnotGeometry args={[1, 0.35, 256, 32]} />
        <meshStandardMaterial roughness={0.35} metalness={0.2} />
      </mesh>
    </Center>
  );
}
function ModelGLTF({ url }: { url: string }) {
  const gltf = useGLTF(url, true) as any; // drei dùng GLTFLoader + cache
  return (
    <Center>
      <primitive object={gltf.scene || gltf} />
    </Center>
  );
}
function ModelViewer3D({ url, keySeed }: { url?: string; keySeed: string }) {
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
        />

        <Bounds key={keySeed} fit clip observe margin={1.2}>
          <Suspense
            fallback={
              <Html center>
                <div className="assets__loader">Đang tải mô hình…</div>
              </Html>
            }
          >
            {url ? <ModelGLTF url={url} /> : <DemoModel />}
          </Suspense>
        </Bounds>

        <OrbitControls makeDefault enablePan enableZoom enableRotate />
      </Canvas>

      {/* Hint điều khiển – với card nhỏ sẽ ẩn qua CSS */}
      <div className="assets__hint">
        <span>🖱️ Kéo để xoay</span>
        <span>⇧ + kéo để pan</span>
        <span>Cuộn để zoom</span>
        <span>Double-click để refit</span>
      </div>
    </div>
  );
}

/* =================== Types & helpers =================== */
type Project = {
  id: string;
  name: string;
  tag: string;
  assetsCount: number;
  prompt?: string;
  modelUrl?: string;
};

// Repo của bạn (giữ nguyên như gốc bạn gửi lần cuối)
const GITHUB = {
  owner: "phamhacmemory",
  repo: "Storage",
  branch: "main",
  pathPrefix: "", // quét toàn repo
  token: undefined as string | undefined, // public => không cần
};

export default function AssetsPage() {
  const [q, setQ] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null); // vẫn giữ state cũ (dù layout mới không cần)
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // Lấy tất cả .glb từ GitHub (giữ nguyên logic)
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const glbs: GithubGlb[] = await listGlbFilesFromGithub(GITHUB);
        const mapped: Project[] = glbs.map((g) => ({
          id: g.id,
          name: g.name.replace(/\.glb$/i, ""),
          tag: "GLB",
          assetsCount: 1,
          prompt: g.path, // hiển thị path
          modelUrl: g.downloadUrl, // dùng cho preview & edit
        }));
        setProjects(mapped);
        setSelectedId((prev) => prev ?? mapped[0]?.id ?? null);
        setErr(null);
      } catch (e: any) {
        setErr(e?.message || String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(s) || p.prompt?.toLowerCase().includes(s)
    );
  }, [q, projects]);

  // Giữ lại các hàm theo phong cách cũ (nhưng card sẽ gọi theo item cụ thể)
  const current = list.find((x) => x.id === selectedId) ?? null;

  const onOpenRaw = () => {
    if (!current?.modelUrl) return;
    window.open(current.modelUrl, "_blank");
  };
  const onEdit = () => {
    if (!current?.modelUrl) return;
    window.location.href = `/design?import=${encodeURIComponent(
      current.modelUrl
    )}`;
  };

  // Thêm helper cho CARD (không phá code cũ)
  const openRawOf = (url?: string) => url && window.open(url, "_blank");
  const editOf = (url?: string) =>
    url && (window.location.href = `/design?import=${encodeURIComponent(url)}`);
  const downloadOf = async (name: string, url?: string) => {
    if (!url) return;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name + ".glb";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      alert("Download failed.");
    }
  };

  /* =================== UI (only changed layout/UI; logic giữ nguyên) =================== */
  return (
    <div className="assets assets--light">
      <main className="assets__wrap">
        {/* Top (giữ nguyên cấu trúc, đổi màu qua CSS) */}
        <div className="assets__top">
          <h2>My Projects</h2>
          <div className="assets__actions">
            <div className="assets__search">
              <span className="i"></span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search my generation"
                aria-label="Search projects"
              />
            </div>
            <button className="btn-upload">Upload</button>
            <NavLink to="/design" className="btn-create">
            Create
            </NavLink>

            <button className="btn-icon" title="More">
              ⋯
            </button>
          </div>
        </div>

        {/* ===== NEW: GRID CARDS (thay cho sidebar + preview) ===== */}
        {loading && <div className="dim">Đang tải từ GitHub…</div>}
        {err && <div className="dim">Lỗi: {err}</div>}

        {!loading && !err && (
          <>
            {list.length === 0 ? (
              <div className="assets__emptyList">Không có file .glb nào.</div>
            ) : (
              <div className="assets__gridCards">
                {list.map((p) => (
                  <div key={p.id} className="asset-card">
                    <div className="asset-card__preview">
                      {/* tái dùng ModelViewer3D & keySeed như cũ */}
                      <ModelViewer3D url={p.modelUrl} keySeed={p.id} />
                    </div>

                    <div className="asset-card__body">
                      <div className="asset-card__title">{p.name}</div>
                      <div className="asset-card__meta">
                        <span className="chip">{p.tag}</span>
                        <span className="chip">{p.assetsCount} asset</span>
                      </div>
                      <div className="asset-card__path" title={p.prompt}>
                        {p.prompt}
                      </div>

                      <div className="asset-card__actions">
                        <button
                          className="btn sm"
                          onClick={() => openRawOf(p.modelUrl)}
                        >
                          Open
                        </button>
                        <button
                          className="btn sm"
                          onClick={() => downloadOf(p.name, p.modelUrl)}
                        >
                          Download
                        </button>
                        <button
                          className="btn sm"
                          onClick={() => editOf(p.modelUrl)}
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
