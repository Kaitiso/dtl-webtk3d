// useProjectSave.ts - Hook to save/load 3D projects from Design page
import { useState, useCallback } from "react";
import { Project3DService } from "../services/Project3DService";
import * as THREE from "three";

export type ModelInScene = {
  model: THREE.Object3D;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  name?: string;
  // Additional metadata
  source?: "library" | "custom" | "group" | "ai-generated";
  modelId?: string; // for library models
  url?: string;
  fileName?: string;
  groupChildren?: any; // For group structure
};

export function useProjectSave() {
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  /**
   * Save current scene to Supabase
   */
  const saveProject = useCallback(
    async (params: {
      projectId?: string;
      projectName: string;
      models: ModelInScene[];
      canvasElement: HTMLCanvasElement;
      cameraPosition: [number, number, number];
      cameraTarget: [number, number, number];
    }) => {
      try {
        setSaving(true);

        // Transform models to service format
        const modelsData = params.models.map((m) => ({
          source: (m.source || "library") as "library" | "custom" | "group",
          modelId: m.modelId,
          url: m.url,
          fileName: m.fileName,
          object3D: m.model,
          groupChildren: m.groupChildren,
          transform: {
            position: m.position,
            rotation: m.rotation,
            scale: m.scale,
          },
        }));

        const result = await Project3DService.saveProject({
          projectId: params.projectId,
          name: params.projectName,
          models: modelsData,
          canvasElement: params.canvasElement,
          camera: {
            position: params.cameraPosition,
            target: params.cameraTarget,
          },
        });

        return result;
      } catch (error) {
        console.error("Save project error:", error);
        throw error;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  /**
   * Load project from Supabase
   */
  const loadProject = useCallback(async (projectId: string) => {
    try {
      setLoading(true);
      const project = await Project3DService.getProject(projectId);
      return project;
    } catch (error) {
      console.error("Load project error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    saveProject,
    loadProject,
    saving,
    loading,
  };
}
