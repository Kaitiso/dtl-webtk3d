// MeshyAIService.ts - Professional 3D model generation using Meshy.ai API
import * as THREE from "three";

// Lazy load GLTFLoader to avoid import issues
let GLTFLoader: any = null;
const loadGLTFLoader = async () => {
  if (!GLTFLoader) {
    const module = await import('three/examples/jsm/loaders/GLTFLoader');
    GLTFLoader = module.GLTFLoader;
  }
  return GLTFLoader;
};

export interface MeshyModelResult {
  id: string;
  name: string;
  description: string;
  status: "pending" | "processing" | "completed" | "failed";
  modelUrl?: string;
  thumbnailUrl?: string;
  downloadUrl?: string;
  threeObject?: THREE.Group;
}

export interface MeshyGenerationRequest {
  prompt: string;
  artStyle?: "realistic" | "cartoon" | "low-poly" | "sculpture" | "pbr";
  negativePrompt?: string;
  seed?: number;
}

export class MeshyAIService {
  private static apiKey: string | null = null;
  private static baseUrl = "https://api.meshy.ai/v2";

  static initialize(apiKey?: string) {
    // Priority: parameter > localStorage > environment variable
    this.apiKey = apiKey || 
                  localStorage.getItem('meshy_api_key') || 
                  process.env.REACT_APP_MESHY_API_KEY || 
                  null;
    
    if (this.apiKey) {
      console.log("ðŸŽ¨ Meshy.ai API initialized successfully");
      console.log("ðŸš€ Ready to generate professional 3D models");
    } else {
      console.log("ðŸ’¡ Meshy.ai API not configured, using enhanced fallback models");
    }
  }

  static isInitialized(): boolean {
    return this.apiKey !== null;
  }

  static hasPaidPlan(): boolean {
    // You can add logic here to check if user has paid plan
    // For now, assume paid plan if API key exists
    return this.apiKey !== null;
  }

  /**
   * Generate 3D model from text prompt using Meshy.ai
   */
  static async generateModel(request: MeshyGenerationRequest): Promise<MeshyModelResult> {
    if (!this.apiKey) {
      throw new Error("Meshy.ai API key not configured");
    }

    try {
      console.log("ðŸš€ Starting Meshy.ai model generation:", request.prompt);

      // Step 1: Create generation task
      const taskResponse = await this.createGenerationTask(request);
      const taskId = taskResponse.result || taskResponse.id;

      console.log("ðŸ“ Generation task created:", taskId);

      // Step 2: Poll for completion
      const completedTask = await this.pollTaskCompletion(taskId);

      console.log("âœ… Model generation completed:", completedTask);

      // Step 3: Load the 3D model
      let threeObject: THREE.Group | undefined;
      if (completedTask.modelUrl) {
        try {
          threeObject = await this.loadGLTFModel(completedTask.modelUrl);
          console.log("ðŸŽ¯ 3D model loaded successfully");
        } catch (loadError) {
          console.warn("âš ï¸ Failed to load 3D model:", loadError);
        }
      }

      return {
        ...completedTask,
        threeObject
      };

    } catch (error) {
      console.error("âŒ Meshy.ai generation failed:", error);
      throw error;
    }
  }

  /**
   * Create a new generation task
   */
  private static async createGenerationTask(request: MeshyGenerationRequest): Promise<any> {
    console.log("ðŸ“¡ Making API request to Meshy.ai...");
    
    const requestBody = {
      mode: "preview", // or "refine" for higher quality
      prompt: request.prompt,
      art_style: request.artStyle || "realistic",
      negative_prompt: request.negativePrompt || "low quality, blurry, pixelated",
      seed: request.seed || Math.floor(Math.random() * 1000000),
    };
    
    console.log("ðŸ“ Request body:", requestBody);
    
    const response = await fetch(`${this.baseUrl}/text-to-3d`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    console.log("ðŸ“Š Response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("âŒ API Error Response:", errorText);
      throw new Error(`Meshy.ai API error (${response.status}): ${errorText}`);
    }

    const result = await response.json();
    console.log("âœ… API Response:", result);
    return result;
  }

  /**
   * Poll task status until completion
   */
  private static async pollTaskCompletion(taskId: string): Promise<MeshyModelResult> {
    const pollIntervalMs = Math.min(
      Math.max(parseInt(process.env.REACT_APP_MESHY_POLL_MS || "5000", 10) || 5000, 2000),
      15000
    ); // clamp to 2-15s
    const maxAttempts =
      parseInt(process.env.REACT_APP_MESHY_MAX_ATTEMPTS || "120", 10) || 120; // default ~10 minutes @5s
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`${this.baseUrl}/text-to-3d/${taskId}`, {
          headers: {
            "Authorization": `Bearer ${this.apiKey}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Status check failed: ${response.status}`);
        }

        const task = await response.json();
        
        console.log(`dY"S Task ${taskId} status: ${task.status} (${attempts + 1}/${maxAttempts})`);

        if (task.status === "SUCCEEDED") {
          return {
            id: taskId,
            name: task.prompt || "Generated Model",
            description: `3D model generated from: "${task.prompt}"`,
            status: "completed",
            modelUrl: task.model_urls?.glb,
            thumbnailUrl: task.thumbnail_url,
            downloadUrl: task.model_urls?.glb,
          };
        }

        if (task.status === "FAILED") {
          throw new Error(`Generation failed: ${task.error || "Unknown error"}`);
        }

        // Wait before next check
        await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
        attempts++;

      } catch (error) {
        console.error(`Г?O Error checking task status:`, error);
        attempts++;
        await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
      }
    }

    throw new Error("Generation timeout - task took too long to complete");
  }

  /**
   * Load GLTF model from URL using backend proxy to bypass CORS
   */
  private static async loadGLTFModel(url: string): Promise<THREE.Group> {
    console.log("ðŸ“¥ Loading GLTF model from:", url);
    
    try {
      const LoaderClass = await loadGLTFLoader();
      const loader = new LoaderClass();
      
      // Use backend proxy to bypass CORS
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
      const proxyUrl = `${backendUrl}/api/proxy/model?url=${encodeURIComponent(url)}`;
      
      console.log("ðŸ”„ Using proxy URL:", proxyUrl);
      
      return new Promise((resolve, reject) => {
        loader.load(
          proxyUrl,
          (gltf: any) => {
            const model = gltf.scene;
            console.log("âœ… GLTF model loaded successfully via proxy");
            
            // Store original Meshy.ai URL for saving
            model.userData = model.userData || {};
            model.userData.meshyUrl = url;
            model.userData.isFromMeshy = true;
            
            // Enhance the model
            this.enhanceModel(model);
            
            resolve(model);
          },
          (progress: any) => {
            const percent = Math.round((progress.loaded / progress.total) * 100);
            console.log(`ðŸ“¥ Loading progress: ${percent}%`);
          },
          (error: any) => {
            console.error("âŒ GLTF loading error:", error);
            
            // Try direct URL as fallback
            console.log("ðŸ”„ Trying direct URL as fallback...");
            loader.load(
              url,
              (gltf: any) => {
                const model = gltf.scene;
                console.log("âœ… GLTF model loaded directly (fallback)");
                
                // Store original URL
                model.userData = model.userData || {};
                model.userData.meshyUrl = url;
                model.userData.isFromMeshy = true;
                
                this.enhanceModel(model);
                resolve(model);
              },
              undefined,
              (directError: any) => {
                console.error("âŒ Direct loading also failed:", directError);
                reject(directError);
              }
            );
          }
        );
      });
    } catch (error) {
      console.error("âŒ Failed to load GLTFLoader:", error);
      
      // Fallback: create a placeholder model
      const placeholderGroup = new THREE.Group();
      const geometry = new THREE.BoxGeometry(2, 2, 2);
      const material = new THREE.MeshStandardMaterial({ 
        color: 0x4CAF50,
        metalness: 0.3,
        roughness: 0.4
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, 1, 0);
      placeholderGroup.add(mesh);
      
      console.log("ðŸŽ¯ Created placeholder model due to loader error");
      return placeholderGroup;
    }
  }

  /**
   * Enhance loaded model with better materials and lighting
   */
  private static enhanceModel(model: THREE.Group): void {
    // Add lighting to the model group
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    model.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    model.add(directionalLight);

    // Enhance materials and enable shadows
    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Enable shadows
        child.castShadow = true;
        child.receiveShadow = true;

        // Enhance materials
        if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material.envMapIntensity = 1;
          child.material.needsUpdate = true;
        }
      }
    });

    // NOTE: Do not recenter/scale here to preserve original pivot/transform from file
  }

  /**
   * Get list of user's generated models
   */
  static async getMyModels(): Promise<MeshyModelResult[]> {
    if (!this.apiKey) {
      throw new Error("Meshy.ai API key not configured");
    }

    try {
      const response = await fetch(`${this.baseUrl}/text-to-3d`, {
        headers: {
          "Authorization": `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch models: ${response.status}`);
      }

      const data = await response.json();
      
      return data.map((task: any) => ({
        id: task.id,
        name: task.prompt || "Generated Model",
        description: `3D model generated from: "${task.prompt}"`,
        status: task.status === "SUCCEEDED" ? "completed" : 
                task.status === "FAILED" ? "failed" : "processing",
        modelUrl: task.model_urls?.glb,
        thumbnailUrl: task.thumbnail_url,
        downloadUrl: task.model_urls?.glb,
      }));

    } catch (error) {
      console.error("âŒ Failed to fetch models:", error);
      throw error;
    }
  }

  /**
   * Enhanced fallback generation with better primitive models
   */
  static async generateFallbackModel(prompt: string): Promise<MeshyModelResult> {
    console.log("ðŸ”„ Using enhanced fallback generation for:", prompt);

    try {
      // Import the enhanced fallback from GroqAIService
      const { GroqAIService } = await import("./GroqAIService");
      
      // Initialize GroqAIService if needed
      const groqKey = process.env.REACT_APP_GROQ_API_KEY;
      if (groqKey && !GroqAIService.isInitialized()) {
        GroqAIService.initialize(groqKey);
      }
      
      const fallbackResult = await GroqAIService.generateModel(prompt);

      return {
        id: `fallback_${Date.now()}`,
        name: fallbackResult.modelSpec?.name || "Fallback Model",
        description: fallbackResult.modelSpec?.description || `Fallback model for: ${prompt}`,
        status: "completed",
        threeObject: fallbackResult.threeObject,
      };
    } catch (error) {
      console.error("âŒ Fallback generation failed:", error);
      
      // Create a simple fallback model
      return {
        id: `simple_fallback_${Date.now()}`,
        name: "Simple Model",
        description: `Simple model for: ${prompt}`,
        status: "completed",
        threeObject: this.createSimpleFallbackModel(prompt),
      };
    }
  }

  /**
   * Create a simple fallback model when everything else fails
   */
  private static createSimpleFallbackModel(prompt: string): THREE.Group {
    const group = new THREE.Group();
    
    // Create a simple colored cube based on prompt
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const color = this.getColorFromPrompt(prompt);
    const material = new THREE.MeshStandardMaterial({ 
      color: color,
      metalness: 0.3,
      roughness: 0.4
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 1, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    group.add(mesh);
    
    // Add basic lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    group.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    group.add(directionalLight);
    
    return group;
  }

  private static getColorFromPrompt(prompt: string): number {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('red') || lowerPrompt.includes('fire')) return 0xff4444;
    if (lowerPrompt.includes('blue') || lowerPrompt.includes('water')) return 0x4444ff;
    if (lowerPrompt.includes('green') || lowerPrompt.includes('tree')) return 0x44ff44;
    if (lowerPrompt.includes('yellow') || lowerPrompt.includes('sun')) return 0xffff44;
    if (lowerPrompt.includes('purple') || lowerPrompt.includes('magic')) return 0xff44ff;
    if (lowerPrompt.includes('orange') || lowerPrompt.includes('car')) return 0xff8844;
    if (lowerPrompt.includes('pink') || lowerPrompt.includes('flower')) return 0xff88cc;
    
    // Default colors
    return 0x4CAF50;
  }

  /**
   * Get error message for user display
   */
  static getErrorMessage(error: any): string {
    const errorMsg = error.message || error.toString();
    
    if (errorMsg.includes("API key")) {
      return "Please configure your Meshy.ai API key";
    }
    if (errorMsg.includes("401")) {
      return "Invalid Meshy.ai API key";
    }
    if (errorMsg.includes("402") || errorMsg.includes("NoMorePendingTasks")) {
      return "Free plan limit reached. Please upgrade to continue generating models.";
    }
    if (errorMsg.includes("429")) {
      return "Rate limit exceeded. Please try again later.";
    }
    if (errorMsg.includes("timeout")) {
      return "Model generation is taking longer than expected. Please try again.";
    }
    if (errorMsg.includes("CORS")) {
      return "Network error. Please check your connection and try again.";
    }
    return "Failed to generate model. Please try again.";
  }

  /**
   * Estimate generation time based on complexity
   */
  static estimateGenerationTime(prompt: string): string {
    const complexity = this.analyzePromptComplexity(prompt);
    
    if (complexity === "simple") {
      return "1-2 minutes";
    } else if (complexity === "medium") {
      return "2-4 minutes";
    } else {
      return "3-5 minutes";
    }
  }

  private static analyzePromptComplexity(prompt: string): "simple" | "medium" | "complex" {
    const lowerPrompt = prompt.toLowerCase();
    
    // Simple objects
    if (lowerPrompt.match(/\b(box|sphere|cube|ball|simple|basic)\b/)) {
      return "simple";
    }
    
    // Complex objects
    if (lowerPrompt.match(/\b(detailed|intricate|complex|realistic|highly detailed|photorealistic)\b/)) {
      return "complex";
    }
    
    // Medium complexity by default
    return "medium";
  }
}

