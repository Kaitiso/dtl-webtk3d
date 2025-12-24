// Project3DService.ts - Service để lưu/load 3D projects
import { supabase } from "../lib/supabase";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import html2canvas from "html2canvas";

/* =================== TYPES =================== */
export type ModelData = {
  type: "library" | "custom" | "group";
  modelId?: string; // for library models
  fileName?: string; // for custom models
  url?: string;
  transform: {
    position: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
  };
  // For groups
  groupChildren?: Array<{
    type: "library" | "custom";
    modelId?: string;
    fileName?: string;
    url?: string;
    transform: {
      position: { x: number; y: number; z: number };
      rotation: { x: number; y: number; z: number };
      scale: { x: number; y: number; z: number };
    };
  }>;
};

export type Project3D = {
  id: string;
  user_id: string;
  name: string;
  thumbnail_url: string | null;
  models: ModelData[];
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  created_at: string;
  updated_at: string;
};

/* =================== HELPERS =================== */

/**
 * Capture canvas screenshot as base64
 */
async function captureCanvasScreenshot(
  canvasElement: HTMLCanvasElement
): Promise<string> {
  return new Promise((resolve) => {
    canvasElement.toBlob((blob) => {
      if (!blob) {
        resolve("");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    }, "image/png");
  });
}

/**
 * Export Three.js object to GLB blob
 */
async function exportToGLB(object: THREE.Object3D): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      object,
      (result) => {
        const blob = new Blob([result as ArrayBuffer], {
          type: "model/gltf-binary",
        });
        resolve(blob);
      },
      (error) => reject(error),
      { binary: true }
    );
  });
}

/**
 * Upload file to Supabase Storage
 */
async function uploadToStorage(
  bucket: string,
  path: string,
  file: Blob
): Promise<string> {
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: true,
  });

  if (error || !data) throw error || new Error("Upload failed");

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(data.path);

  return publicUrl;
}

/* =================== MAIN SERVICE =================== */

export class Project3DService {
  /**
   * Save project to Supabase
   */
  static async saveProject(params: {
    projectId?: string; // if updating existing
    name: string;
    models: Array<{
      source: "library" | "custom" | "group";
      modelId?: string;
      url?: string;
      fileName?: string;
      object3D?: THREE.Object3D;
      groupChildren?: any;
      transform: {
        position: { x: number; y: number; z: number };
        rotation: { x: number; y: number; z: number };
        scale: { x: number; y: number; z: number };
      };
    }>;
    canvasElement: HTMLCanvasElement;
    camera: {
      position: [number, number, number];
      target: [number, number, number];
    };
  }): Promise<{ id: string; success: boolean }> {
    try {
      console.log("🚀 Starting project save...");
      
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const userId = user.id;
      // Generate temp ID for new projects (for storage path)
      const projectId = params.projectId || `project_${Date.now()}`;
      
      console.log(`📝 Saving project: ${params.name} (${params.models.length} models)`);

      if (!params.name || params.name.trim().length === 0) {
        throw new Error("Project name is required");
      }

    // 1. Process models (avoid circular references completely)
    const processedModels: ModelData[] = [];
    
    for (const model of params.models) {
      try {
        // Resolve source and transform with fallbacks
        const source =
          (model.source as ModelData["type"] | undefined) ||
          ((model.object3D as any)?.userData?.source as
            ModelData["type"] | undefined) ||
          ("custom" as ModelData["type"]); // default to custom so we upload if unknown

        const transform = model.transform || {
          position: model.object3D
            ? (model.object3D.getWorldPosition(new (THREE as any).Vector3()) as any)
            : { x: 0, y: 0, z: 0 },
          rotation: model.object3D
            ? (model.object3D.rotation as any)
            : { x: 0, y: 0, z: 0 },
          scale: model.object3D
            ? (model.object3D.scale as any)
            : { x: 1, y: 1, z: 1 },
        };

        // Library model - just save reference
        if (source === "library") {
          processedModels.push({
            type: "library" as const,
            modelId: model.modelId,
            url: model.url || "",
              transform: {
                position: { x: transform.position.x, y: transform.position.y, z: transform.position.z },
                rotation: { x: transform.rotation.x, y: transform.rotation.y, z: transform.rotation.z },
                scale: { x: transform.scale.x, y: transform.scale.y, z: transform.scale.z },
              },
            });
            continue;
          }

          // Custom/imported model handling (upload GLB if needed)
        if (source === "custom") {
          if (model.url) {
            processedModels.push({
              type: "custom" as const,
              fileName: model.fileName || `custom_${Date.now()}.glb`,
              url: model.url,
              transform: {
                position: { x: transform.position.x, y: transform.position.y, z: transform.position.z },
                rotation: { x: transform.rotation.x, y: transform.rotation.y, z: transform.rotation.z },
                scale: { x: transform.scale.x, y: transform.scale.y, z: transform.scale.z },
              },
            });
            continue;
          }

          if (model.object3D) {
            const fileName = model.fileName || `custom_${Date.now()}.glb`;
            const glbBlob = await exportToGLB(model.object3D);
            const storagePath = `${userId}/${projectId}/${fileName}`;
            const publicUrl = await uploadToStorage("custom-models", storagePath, glbBlob);

            processedModels.push({
              type: "custom" as const,
              fileName,
              url: publicUrl,
              transform: {
                position: { x: transform.position.x, y: transform.position.y, z: transform.position.z },
                rotation: { x: transform.rotation.x, y: transform.rotation.y, z: transform.rotation.z },
                scale: { x: transform.scale.x, y: transform.scale.y, z: transform.scale.z },
              },
            });
            continue;
          }
        }

        // AI-generated model - handle differently based on source
        if (model.object3D) {
          // Check if this is a Meshy.ai model (has original URL)
          const meshyUrl = model.url || 
                          (model.object3D as any).userData?.meshyUrl ||
                          (model as any).modelUrl ||
                          (model as any).downloadUrl;
          
          if (meshyUrl && (meshyUrl.includes('meshy.ai') || meshyUrl.includes('amazonaws.com'))) {
            // Save as Meshy.ai reference - will be reloaded from URL
            console.log("💾 Saving Meshy.ai model as URL reference:", meshyUrl);
            processedModels.push({
              type: "custom" as const,
              fileName: `meshy_${Date.now()}.glb`,
              url: meshyUrl, // Keep original Meshy.ai URL
              transform: {
                position: { x: transform.position.x, y: transform.position.y, z: transform.position.z },
                rotation: { x: transform.rotation.x, y: transform.rotation.y, z: transform.rotation.z },
                scale: { x: transform.scale.x, y: transform.scale.y, z: transform.scale.z },
              },
            });
          } else {
            // Chat bot generated (no URL) - export and upload so it can be restored
            const fileName = model.fileName || `chatbot_${Date.now()}.glb`;
            const glbBlob = await exportToGLB(model.object3D);
            const storagePath = `${userId}/${projectId}/${fileName}`;
            const publicUrl = await uploadToStorage("custom-models", storagePath, glbBlob);

            processedModels.push({
              type: "custom" as const,
              fileName,
              url: publicUrl,
              transform: {
                position: { x: transform.position.x, y: transform.position.y, z: transform.position.z },
                rotation: { x: transform.rotation.x, y: transform.rotation.y, z: transform.rotation.z },
                scale: { x: transform.scale.x, y: transform.scale.y, z: transform.scale.z },
              },
            });
            continue;
          }
        }

        // Fallback: export any remaining object3D as custom
        if (model.object3D) {
          const fileName = model.fileName || `custom_${Date.now()}.glb`;
          const glbBlob = await exportToGLB(model.object3D);
          const storagePath = `${userId}/${projectId}/${fileName}`;
          const publicUrl = await uploadToStorage("custom-models", storagePath, glbBlob);

          processedModels.push({
            type: "custom" as const,
            fileName,
            url: publicUrl,
            transform: {
              position: { x: transform.position.x, y: transform.position.y, z: transform.position.z },
              rotation: { x: transform.rotation.x, y: transform.rotation.y, z: transform.rotation.z },
              scale: { x: transform.scale.x, y: transform.scale.y, z: transform.scale.z },
            },
          });
          continue;
        }
      } catch (modelError) {
        console.warn("Failed to process model:", modelError);
        // Skip this model but continue with others
      }
    }

    // 2. Capture thumbnail (with error handling)
    let thumbnailUrl: string | null = null;
    
    try {
      const thumbnailBase64 = await captureCanvasScreenshot(params.canvasElement);
      
      if (thumbnailBase64 && thumbnailBase64.length > 100) {
        // Convert base64 to blob
        const response = await fetch(thumbnailBase64);
        const blob = await response.blob();

        const thumbPath = `${userId}/${projectId}/thumbnail.png`;
        thumbnailUrl = await uploadToStorage("thumbnails", thumbPath, blob);
      }
    } catch (thumbnailError) {
      console.warn("Failed to capture thumbnail:", thumbnailError);
      // Continue without thumbnail
    }

    // 3. Save to database (clean data to avoid JSON errors)
    const projectData = {
      user_id: userId,
      name: params.name.trim(),
      thumbnail_url: thumbnailUrl,
      models: processedModels, // Direct assignment - no need for JSON serialization
      camera: {
        position: [params.camera.position[0], params.camera.position[1], params.camera.position[2]] as [number, number, number],
        target: [params.camera.target[0], params.camera.target[1], params.camera.target[2]] as [number, number, number],
      },
    };

    console.log("Saving project data:", {
      name: projectData.name,
      modelsCount: projectData.models.length,
      hasThumb: !!projectData.thumbnail_url
    });

    if (params.projectId) {
      // Update existing
      const { error } = await supabase
        .from("projects_3d")
        .update(projectData)
        .eq("id", params.projectId);

      if (error) {
        console.error("Database update error:", error);
        throw error;
      }
      return { id: params.projectId, success: true };
    } else {
      // Insert new (let Supabase generate UUID)
      const { data, error } = await supabase
        .from("projects_3d")
        .insert(projectData)
        .select()
        .single();

      if (error) {
        console.error("Database insert error:", error);
        throw error;
      }
      console.log("✅ Project saved successfully:", data.id);
      return { id: data.id, success: true };
    }
  } catch (error: any) {
    console.error("❌ Save project failed:", error);
    
    // Provide user-friendly error messages
    if (error.message?.includes("not authenticated")) {
      throw new Error("Please log in to save projects");
    }
    if (error.message?.includes("storage")) {
      throw new Error("Failed to upload files. Please check your connection.");
    }
    if (error.message?.includes("database") || error.code) {
      throw new Error("Failed to save project data. Please try again.");
    }
    
    throw new Error(error.message || "Failed to save project");
  }
}

  /**
   * List all projects for current user
   */
  static async listProjects(): Promise<Project3D[]> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from("projects_3d")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []) as Project3D[];
  }

  /**
   * Get single project by ID
   */
  static async getProject(projectId: string): Promise<Project3D | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("projects_3d")
      .select("*")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single();

    if (error) throw error;

    return data as Project3D;
  }

  /**
   * Load 3D model from URL (for project loading)
   */
  static async loadModelFromUrl(url: string): Promise<THREE.Group | null> {
    try {
      console.log("📥 Loading model from URL:", url);
      
      // Check if it's a Meshy.ai model
      if (url.includes('meshy.ai') || url.includes('amazonaws.com')) {
        // Use MeshyAIService to load with proxy
        const { MeshyAIService } = await import('./MeshyAIService');
        return await (MeshyAIService as any).loadGLTFModel(url);
      }
      
      // Load regular GLB/GLTF files
      const loader = new GLTFLoader();
      
      return new Promise((resolve, reject) => {
        loader.load(
          url,
          (gltf) => {
            console.log("✅ Model loaded from storage");
            resolve(gltf.scene);
          },
          (progress) => {
            const percent = Math.round((progress.loaded / progress.total) * 100);
            console.log(`📥 Loading progress: ${percent}%`);
          },
          (error) => {
            console.error("❌ Failed to load model:", error);
            reject(error);
          }
        );
      });
    } catch (error) {
      console.error("❌ Load model error:", error);
      return null;
    }
  }

  /**
   * Delete project and its files
   */
  static async deleteProject(projectId: string): Promise<void> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    // 1. Get project data
    const project = await this.getProject(projectId);
    if (!project) throw new Error("Project not found");

    // 2. Delete custom model files from storage
    const customModels = project.models.filter((m) => m.type === "custom");
    for (const model of customModels) {
      if (model.url) {
        const path = this.extractPathFromUrl(model.url);
        if (path) {
          await supabase.storage.from("custom-models").remove([path]);
        }
      }
    }

    // 3. Delete thumbnail
    if (project.thumbnail_url) {
      const thumbPath = this.extractPathFromUrl(project.thumbnail_url);
      if (thumbPath) {
        await supabase.storage.from("thumbnails").remove([thumbPath]);
      }
    }

    // 4. Delete from database
    const { error } = await supabase
      .from("projects_3d")
      .delete()
      .eq("id", projectId)
      .eq("user_id", user.id);

    if (error) throw error;
  }

  /**
   * Get storage usage for current user
   */
  static async getStorageUsage(): Promise<{ used: number; total: number }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { used: 0, total: 1024 };

    const projects = await this.listProjects();

    let totalSize = 0;
    for (const project of projects) {
      for (const model of project.models) {
        if (model.type === "custom") {
          // Estimate size (you can get actual size from storage API if needed)
          totalSize += 10; // Assume 10MB per custom model
        }
      }
    }

    return { used: totalSize, total: 1024 }; // 1GB free tier
  }

  /**
   * Extract file path from Supabase public URL
   */
  private static extractPathFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split("/");
      // URL format: /storage/v1/object/public/bucket-name/path/to/file
      const bucketIndex = pathParts.indexOf("public");
      if (bucketIndex >= 0 && bucketIndex + 2 < pathParts.length) {
        return pathParts.slice(bucketIndex + 2).join("/");
      }
      return null;
    } catch {
      return null;
    }
  }
}
