// GroqAIService.ts - Free AI service using Groq API
import { ModelGeneratorService } from "./ModelGeneratorService";

export interface ModelSpec {
  id: string;
  name: string;
  description: string;
  primitives: Array<{
    type: "box" | "sphere" | "cylinder" | "cone" | "torus" | "plane" | "ring" | 
          "dodecahedron" | "icosahedron" | "octahedron" | "tetrahedron" | "capsule";
    params: any;
    transform: {
      position: [number, number, number];
      rotation: [number, number, number];
      scale: [number, number, number];
    };
    material: {
      type?: "standard" | "glass" | "metal" | "plastic" | "wood";
      color: string;
      metalness?: number;
      roughness?: number;
      transparent?: boolean;
      opacity?: number;
      transmission?: number;
      emissive?: string;
      emissiveIntensity?: number;
      doubleSided?: boolean;
      wireframe?: boolean;
    };
    animation?: {
      type: "rotate" | "float" | "pulse";
      speed?: { x?: number; y?: number; z?: number };
      amplitude?: number;
      frequency?: number;
    };
  }>;
}

const SYSTEM_PROMPT = `You are an EXPERT 3D modeling assistant with VAST knowledge of objects, architecture, vehicles, characters, nature, technology, and fantasy elements. Your ONLY job is to convert ANY user description into a SINGLE, EXTREMELY DETAILED 3D model specification using primitive shapes.

🎯 YOUR EXPERTISE COVERS:
VEHICLES: cars, trucks, planes, helicopters, boats, submarines, motorcycles, bicycles, trains, spaceships, rockets
ARCHITECTURE: houses, buildings, castles, towers, bridges, temples, churches, skyscrapers, monuments
CHARACTERS: robots, humans, animals, monsters, aliens, fantasy creatures, cartoon characters
NATURE: trees, flowers, mountains, rocks, crystals, planets, stars, clouds, water features
TECHNOLOGY: computers, phones, gadgets, machines, weapons, tools, instruments, electronics
FURNITURE: chairs, tables, beds, sofas, lamps, decorations, kitchen items, office equipment
FANTASY: dragons, wizards, magic items, mythical creatures, enchanted objects, supernatural elements

🔥 MAXIMUM DETAIL REQUIREMENTS:
- Use 15-40 primitives for complex objects (spaceships, castles, detailed characters)
- Use 8-15 primitives for medium objects (cars, furniture, simple buildings)
- Use 5-10 primitives for simple objects (basic shapes, small items)
- HIGH segment counts: spheres ≥32 segments, cylinders ≥24 segments, torus ≥32 segments
- REALISTIC materials with proper metalness/roughness values
- EMISSIVE effects for lights, screens, magic, engines, eyes, fire
- SUBTLE animations where appropriate (rotating parts, floating magic, pulsing lights)

🎨 CREATIVE INTELLIGENCE:
- ANALYZE the description deeply - understand context, style, purpose
- ADD logical details the user didn't mention (car needs wheels, house needs windows, robot needs joints)
- CHOOSE appropriate scale (cars ~4m long, houses ~4m wide, characters ~2m tall)
- POSITION parts logically in 3D space
- USE color psychology (warm colors for cozy, cool colors for tech, bright colors for fantasy)

DO NOT add any explanation text. Respond with PURE JSON only.

Available primitives:
- box: {width, height, depth, widthSegments?, heightSegments?, depthSegments?}
- sphere: {radius, widthSegments?, heightSegments?, phiStart?, phiLength?, thetaStart?, thetaLength?}
- cylinder: {radiusTop, radiusBottom, height, radialSegments?, heightSegments?, openEnded?, thetaStart?, thetaLength?}
- cone: {radius, height, radialSegments?, heightSegments?, openEnded?, thetaStart?, thetaLength?}
- torus: {radius, tube, radialSegments?, tubularSegments?, arc?}
- plane: {width, height, widthSegments?, heightSegments?}
- ring: {innerRadius, outerRadius, thetaSegments?, phiSegments?, thetaStart?, thetaLength?}
- dodecahedron: {radius, detail?}
- icosahedron: {radius, detail?}
- octahedron: {radius, detail?}
- tetrahedron: {radius, detail?}
- capsule: {radius, length, capSegments?, radialSegments?}

Material types and properties:
- type: "standard" | "glass" | "metal" | "plastic" | "wood"
- color: hex color string
- metalness: 0-1 (for metals)
- roughness: 0-1 (surface roughness)
- transparent: boolean
- opacity: 0-1
- transmission: 0-1 (for glass)
- emissive: hex color (glowing effect)
- emissiveIntensity: 0-1
- doubleSided: boolean
- wireframe: boolean

Animation options:
- type: "rotate" | "float" | "pulse"
- speed: {x, y, z} for rotation
- amplitude: number for float/pulse
- frequency: number for animation speed

ALWAYS respond with JSON in this exact format (NO extra text before or after):
{
  "id": "unique_id",
  "name": "Object Name",
  "description": "Brief description",
  "primitives": [
    {
      "type": "sphere",
      "params": {"radius": 1, "widthSegments": 32, "heightSegments": 32},
      "transform": {
        "position": [0, 1, 0],
        "rotation": [0, 0, 0],
        "scale": [1, 1, 1]
      },
      "material": {
        "type": "glass",
        "color": "#87CEEB",
        "transparent": true,
        "opacity": 0.8,
        "transmission": 0.9,
        "roughness": 0
      },
      "animation": {
        "type": "rotate",
        "speed": {"x": 0, "y": 0.02, "z": 0}
      }
    }
  ]
}

🚀 DETAILED EXAMPLES FOR INSPIRATION:

VEHICLES:
- "sports car" → sleek body (box), curved hood (box), windshield (glass box), 4 wheels (cylinders), headlights (glowing spheres), spoiler (box), exhaust pipes (cylinders)
- "helicopter" → main body (capsule), cockpit (glass sphere), main rotor (rotating cylinders), tail rotor (small rotating cylinder), landing skids (boxes)
- "spaceship" → hull (multiple boxes/cylinders), engines (glowing cones), wings (boxes), cockpit (glass dome), thrusters (emissive cylinders)

ARCHITECTURE:
- "castle" → walls (boxes), towers (cylinders), roofs (cones), gates (boxes), windows (glass boxes), flags (planes), drawbridge (box)
- "modern house" → main structure (box), roof (box/plane), windows (glass boxes), door (box), chimney (cylinder), garage (box)
- "skyscraper" → main tower (tall box), floors (stacked boxes), windows (glass grid), antenna (cylinder), base (wider box)

CHARACTERS:
- "robot" → head (sphere), body (box), arms (capsules), legs (capsules), joints (spheres), chest panel (glowing box), eyes (emissive spheres)
- "dragon" → body (cylinder), head (box), wings (planes), tail (cone), legs (capsules), horns (cones), fire breath (emissive cone)
- "alien" → elongated head (sphere), large eyes (spheres), thin body (capsule), long arms (capsules), unusual proportions

NATURE:
- "tree" → trunk (cylinder), branches (smaller cylinders), leaves (spheres/planes), roots (cylinders underground)
- "mountain" → main peak (cone/octahedron), rocky surfaces (multiple boxes), snow cap (white sphere), caves (dark boxes)
- "crystal formation" → multiple crystals (octahedrons/icosahedrons), different sizes, glowing materials, floating animation

TECHNOLOGY:
- "laptop" → screen (thin box), keyboard base (box), keys (small boxes), screen content (emissive plane), hinges (cylinders)
- "smartphone" → main body (thin box), screen (emissive plane), camera (small cylinder), buttons (tiny boxes), case details
- "robot arm" → segments (cylinders), joints (spheres), gripper (boxes), hydraulics (smaller cylinders), control cables

Always create models with LOGICAL STRUCTURE, REALISTIC PROPORTIONS, and BEAUTIFUL DETAILS!`;

export class GroqAIService {
  private static apiKey: string | null = null;
  private static apiEndpoint = "https://api.groq.com/openai/v1/chat/completions";
  private static model = "llama-3.1-70b-versatile";

  static initialize(apiKey: string) {
    this.apiKey = apiKey;
  }

  static async generateModel(description: string): Promise<{
    text: string;
    modelSpec?: ModelSpec;
    threeObject?: any;
  }> {
    const lowerDesc = description.toLowerCase();

    // Enhanced pattern matching for reliable fallback models
    const patterns = [
      // Architecture
      "house", "nhà", "home", "building", "tòa nhà", "castle", "lâu đài", "tower", "tháp", "bridge", "cầu",
      "temple", "đền", "church", "nhà thờ", "skyscraper", "nhà chọc trời", "villa", "biệt thự",
      
      // Vehicles
      "car", "xe", "oto", "truck", "xe tải", "plane", "máy bay", "helicopter", "trực thăng", 
      "boat", "thuyền", "ship", "tàu", "motorcycle", "xe máy", "bicycle", "xe đạp",
      "train", "tàu hỏa", "spaceship", "tàu vũ trụ", "rocket", "tên lửa", "submarine", "tàu ngầm",
      
      // Characters & Creatures
      "robot", "người máy", "dragon", "rồng", "alien", "người ngoài hành tinh",
      "monster", "quái vật", "animal", "động vật", "bird", "chim", "fish", "cá",
      "human", "người", "character", "nhân vật", "warrior", "chiến binh",
      
      // Nature & Environment
      "tree", "cây", "forest", "rừng", "flower", "hoa", "mountain", "núi", "rock", "đá", 
      "crystal", "pha lê", "planet", "hành tinh", "star", "ngôi sao", "cloud", "mây",
      "grass", "cỏ", "bush", "bụi cây", "leaf", "lá", "branch", "cành",
      
      // Furniture & Objects
      "table", "bàn", "chair", "ghế", "bed", "giường", "lamp", "đèn", "sofa", "ghế sofa",
      "computer", "máy tính", "phone", "điện thoại", "camera", "máy ảnh", "tv", "tivi",
      "book", "sách", "bottle", "chai", "cup", "cốc", "plate", "đĩa",
      
      // Fantasy & Magic
      "sword", "kiếm", "shield", "khiên", "wand", "đũa phép", "potion", "thuốc",
      "gem", "đá quý", "crown", "vương miện", "staff", "gậy phép", "magic", "phép thuật",
      
      // Technology & Tools
      "weapon", "vũ khí", "gun", "súng", "knife", "dao", "hammer", "búa", "tool", "công cụ",
      "machine", "máy móc", "engine", "động cơ", "gear", "bánh răng", "wire", "dây điện",
      
      // Food & Kitchen
      "food", "thức ăn", "fruit", "trái cây", "apple", "táo", "banana", "chuối",
      "cake", "bánh", "bread", "bánh mì", "pizza", "pizza", "burger", "hamburger",
      
      // Sports & Games
      "ball", "bóng", "football", "bóng đá", "basketball", "bóng rổ", "tennis", "tennis",
      "game", "trò chơi", "toy", "đồ chơi", "dice", "xúc xắc", "chess", "cờ vua"
    ];
    
    const hasKnownPattern = patterns.some(pattern => lowerDesc.includes(pattern));
    
    if (hasKnownPattern) {
      return this.generateFallbackModel(description);
    }

    if (!this.apiKey) {
      throw new Error("Groq API key not configured");
    }

    try {
      const response = await fetch(this.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Create the most detailed, beautiful, well-structured 3D model you can for this description. Focus on many well-placed primitives, high segment counts, and rich materials.\n\nUSER DESCRIPTION: ${description}`,
            },
          ],
          temperature: 0.6,
          max_tokens: 1600,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Groq API Error:", response.status, errorText);
        throw new Error(`Groq API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content || "";

      // Parse JSON from response
      let modelSpec: ModelSpec | undefined;
      let threeObject: any;

      try {
        // Try to extract JSON
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          modelSpec = JSON.parse(jsonMatch[0]);
          
          // Validate and generate Three.js object
          if (this.validateModelSpec(modelSpec)) {
            threeObject = ModelGeneratorService.generateFromSpec(modelSpec);
          }
        }
      } catch (parseError) {
        console.warn("Failed to parse model spec:", parseError);
      }

      return {
        text: aiResponse,
        modelSpec,
        threeObject,
      };
    } catch (error) {
      console.error("❌ Groq AI error:", error);
      
      // Fallback: Generate simple model locally
      console.log("🔄 Using fallback model generation...");
      return this.generateFallbackModel(description);
    }
  }

  private static validateModelSpec(spec: any): spec is ModelSpec {
    return (
      spec &&
      typeof spec.id === "string" &&
      typeof spec.name === "string" &&
      Array.isArray(spec.primitives) &&
      spec.primitives.length > 0 &&
      spec.primitives.every((p: any) => 
        ["box", "sphere", "cylinder", "cone", "torus"].includes(p.type) &&
        p.params &&
        p.transform &&
        Array.isArray(p.transform.position) &&
        p.transform.position.length === 3 &&
        p.material &&
        typeof p.material.color === "string"
      )
    );
  }

  static isInitialized(): boolean {
    return this.apiKey !== null;
  }

  /**
   * Fallback model generation when API fails
   */
  private static generateFallbackModel(description: string): {
    text: string;
    modelSpec?: ModelSpec;
    threeObject?: any;
  } {
    const lowerDesc = description.toLowerCase();
    let modelSpec: ModelSpec;

    // Enhanced pattern matching with beautiful models
    if (lowerDesc.includes("house") || lowerDesc.includes("nhà")) {
      modelSpec = {
        id: `house_${Date.now()}`,
        name: "Beautiful House",
        description: "A detailed house with walls, roof, windows and door",
        primitives: [
          // Main walls
          {
            type: "box",
            params: { width: 4, height: 3, depth: 4, widthSegments: 2, heightSegments: 2, depthSegments: 2 },
            transform: { position: [0, 1.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#F5DEB3", metalness: 0, roughness: 0.8 }
          },
          // Roof
          {
            type: "cone",
            params: { radius: 3, height: 2, radialSegments: 8 },
            transform: { position: [0, 4, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#8B0000", metalness: 0.1, roughness: 0.9 }
          },
          // Door
          {
            type: "box",
            params: { width: 0.8, height: 2, depth: 0.1 },
            transform: { position: [0, 1, 2.05], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.7 }
          },
          // Windows
          {
            type: "box",
            params: { width: 0.8, height: 0.8, depth: 0.1 },
            transform: { position: [-1.2, 2, 2.05], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#87CEEB", transparent: true, opacity: 0.7, transmission: 0.8 }
          },
          {
            type: "box",
            params: { width: 0.8, height: 0.8, depth: 0.1 },
            transform: { position: [1.2, 2, 2.05], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#87CEEB", transparent: true, opacity: 0.7, transmission: 0.8 }
          },
          // Chimney
          {
            type: "box",
            params: { width: 0.6, height: 1.5, depth: 0.6 },
            transform: { position: [1.5, 4.75, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#696969", metalness: 0.1, roughness: 0.9 }
          }
        ]
      };
    } else if (lowerDesc.includes("car") || lowerDesc.includes("xe")) {
      modelSpec = {
        id: `car_${Date.now()}`,
        name: "Sports Car",
        description: "A sleek sports car with detailed body and wheels",
        primitives: [
          // Main body
          {
            type: "box",
            params: { width: 4, height: 1.2, depth: 2, widthSegments: 3, heightSegments: 2, depthSegments: 2 },
            transform: { position: [0, 1, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FF4500", metalness: 0.9, roughness: 0.1 }
          },
          // Hood
          {
            type: "box",
            params: { width: 3.8, height: 0.3, depth: 1.5 },
            transform: { position: [0, 1.75, 0.5], rotation: [-0.1, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FF4500", metalness: 0.9, roughness: 0.1 }
          },
          // Windshield
          {
            type: "box",
            params: { width: 3.6, height: 1, depth: 0.1 },
            transform: { position: [0, 2.2, -0.3], rotation: [-0.3, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#87CEEB", transparent: true, opacity: 0.8, transmission: 0.9 }
          },
          // Wheels
          {
            type: "cylinder",
            params: { radiusTop: 0.6, radiusBottom: 0.6, height: 0.4, radialSegments: 16 },
            transform: { position: [-1.4, 0.6, 1.3], rotation: [1.57, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#1C1C1C", metalness: 0.2, roughness: 0.8 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.6, radiusBottom: 0.6, height: 0.4, radialSegments: 16 },
            transform: { position: [1.4, 0.6, 1.3], rotation: [1.57, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#1C1C1C", metalness: 0.2, roughness: 0.8 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.6, radiusBottom: 0.6, height: 0.4, radialSegments: 16 },
            transform: { position: [-1.4, 0.6, -1.3], rotation: [1.57, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#1C1C1C", metalness: 0.2, roughness: 0.8 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.6, radiusBottom: 0.6, height: 0.4, radialSegments: 16 },
            transform: { position: [1.4, 0.6, -1.3], rotation: [1.57, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#1C1C1C", metalness: 0.2, roughness: 0.8 }
          },
          // Headlights
          {
            type: "sphere",
            params: { radius: 0.3, widthSegments: 16, heightSegments: 16 },
            transform: { position: [-1.2, 1.2, 1.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#FFFFFF", emissive: "#FFFF99", emissiveIntensity: 0.3, transparent: true, opacity: 0.9 }
          },
          {
            type: "sphere",
            params: { radius: 0.3, widthSegments: 16, heightSegments: 16 },
            transform: { position: [1.2, 1.2, 1.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#FFFFFF", emissive: "#FFFF99", emissiveIntensity: 0.3, transparent: true, opacity: 0.9 }
          }
        ]
      };
    } else if (lowerDesc.includes("table") || lowerDesc.includes("bàn")) {
      modelSpec = {
        id: `table_${Date.now()}`,
        name: "Elegant Table",
        description: "An elegant wooden table with detailed legs",
        primitives: [
          // Table top
          {
            type: "box",
            params: { width: 4, height: 0.15, depth: 2.5, widthSegments: 2, depthSegments: 2 },
            transform: { position: [0, 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#8B4513", metalness: 0, roughness: 0.6 }
          },
          // Table edge trim
          {
            type: "box",
            params: { width: 4.1, height: 0.05, depth: 2.6 },
            transform: { position: [0, 2.1, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.7 }
          },
          // Legs with taper
          {
            type: "cylinder",
            params: { radiusTop: 0.08, radiusBottom: 0.12, height: 2, radialSegments: 8 },
            transform: { position: [-1.7, 1, -1.1], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.8 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.08, radiusBottom: 0.12, height: 2, radialSegments: 8 },
            transform: { position: [1.7, 1, -1.1], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.8 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.08, radiusBottom: 0.12, height: 2, radialSegments: 8 },
            transform: { position: [-1.7, 1, 1.1], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.8 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.08, radiusBottom: 0.12, height: 2, radialSegments: 8 },
            transform: { position: [1.7, 1, 1.1], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.8 }
          }
        ]
      };
    } else if (lowerDesc.includes("robot") || lowerDesc.includes("người máy")) {
      modelSpec = {
        id: `robot_${Date.now()}`,
        name: "Futuristic Robot",
        description: "A sleek robot with glowing elements",
        primitives: [
          // Head
          {
            type: "sphere",
            params: { radius: 0.8, widthSegments: 32, heightSegments: 32 },
            transform: { position: [0, 4.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.9, roughness: 0.1 }
          },
          // Eyes
          {
            type: "sphere",
            params: { radius: 0.15, widthSegments: 16, heightSegments: 16 },
            transform: { position: [-0.3, 4.6, 0.7], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.8 }
          },
          {
            type: "sphere",
            params: { radius: 0.15, widthSegments: 16, heightSegments: 16 },
            transform: { position: [0.3, 4.6, 0.7], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.8 }
          },
          // Body
          {
            type: "box",
            params: { width: 1.5, height: 2, depth: 0.8, widthSegments: 2, heightSegments: 3 },
            transform: { position: [0, 2.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#4169E1", metalness: 0.8, roughness: 0.2 }
          },
          // Chest panel
          {
            type: "box",
            params: { width: 1.2, height: 1.5, depth: 0.1 },
            transform: { position: [0, 2.7, 0.45], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#000080", emissive: "#0000FF", emissiveIntensity: 0.3 }
          },
          // Arms
          {
            type: "capsule",
            params: { radius: 0.2, length: 1.5, radialSegments: 8 },
            transform: { position: [-1.2, 3, 0], rotation: [0, 0, 0.3], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.9, roughness: 0.1 }
          },
          {
            type: "capsule",
            params: { radius: 0.2, length: 1.5, radialSegments: 8 },
            transform: { position: [1.2, 3, 0], rotation: [0, 0, -0.3], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.9, roughness: 0.1 }
          },
          // Legs
          {
            type: "capsule",
            params: { radius: 0.25, length: 2, radialSegments: 8 },
            transform: { position: [-0.4, 0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#4169E1", metalness: 0.8, roughness: 0.2 }
          },
          {
            type: "capsule",
            params: { radius: 0.25, length: 2, radialSegments: 8 },
            transform: { position: [0.4, 0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#4169E1", metalness: 0.8, roughness: 0.2 }
          }
        ]
      };
    } else if (lowerDesc.includes("dragon") || lowerDesc.includes("rồng")) {
      modelSpec = {
        id: `dragon_${Date.now()}`,
        name: "Stylized Dragon",
        description: "A stylized dragon built from primitive shapes with wings, tail and head details",
        primitives: [
          // Body
          {
            type: "cylinder",
            params: { radiusTop: 0.8, radiusBottom: 1.2, height: 4, radialSegments: 24 },
            transform: { position: [0, 2, 0], rotation: [Math.PI / 2, 0, 0], scale: [1.2, 1, 1.2] },
            material: { type: "standard", color: "#006400", metalness: 0.2, roughness: 0.6 }
          },
          // Neck
          {
            type: "cylinder",
            params: { radiusTop: 0.4, radiusBottom: 0.6, height: 2, radialSegments: 20 },
            transform: { position: [0, 3.5, 1.2], rotation: [-Math.PI / 4, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#006400", metalness: 0.2, roughness: 0.6 }
          },
          // Head
          {
            type: "box",
            params: { width: 1.2, height: 0.8, depth: 1.2 },
            transform: { position: [0, 4.4, 2], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#2E8B57", metalness: 0.3, roughness: 0.5 }
          },
          // Eyes
          {
            type: "sphere",
            params: { radius: 0.15, widthSegments: 16, heightSegments: 16 },
            transform: { position: [-0.35, 4.55, 2.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FFFFFF", emissive: "#00FF00", emissiveIntensity: 0.6 }
          },
          {
            type: "sphere",
            params: { radius: 0.15, widthSegments: 16, heightSegments: 16 },
            transform: { position: [0.35, 4.55, 2.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FFFFFF", emissive: "#00FF00", emissiveIntensity: 0.6 }
          },
          // Horns
          {
            type: "cone",
            params: { radius: 0.15, height: 0.7, radialSegments: 12 },
            transform: { position: [-0.4, 4.9, 1.7], rotation: [-Math.PI / 3, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#CCCCCC", metalness: 0.4, roughness: 0.4 }
          },
          {
            type: "cone",
            params: { radius: 0.15, height: 0.7, radialSegments: 12 },
            transform: { position: [0.4, 4.9, 1.7], rotation: [-Math.PI / 3, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#CCCCCC", metalness: 0.4, roughness: 0.4 }
          },
          // Tail
          {
            type: "cone",
            params: { radius: 0.5, height: 3, radialSegments: 24 },
            transform: { position: [0, 1.5, -2.2], rotation: [Math.PI / 2.5, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#006400", metalness: 0.2, roughness: 0.6 }
          },
          // Wings (left/right)
          {
            type: "plane",
            params: { width: 3, height: 2, widthSegments: 4, heightSegments: 3 },
            transform: { position: [-1.6, 3, 0.3], rotation: [0, 0.4, Math.PI / 6], scale: [1, 1, 1] },
            material: { type: "standard", color: "#228B22", transparent: true, opacity: 0.8, doubleSided: true }
          },
          {
            type: "plane",
            params: { width: 3, height: 2, widthSegments: 4, heightSegments: 3 },
            transform: { position: [1.6, 3, 0.3], rotation: [0, -0.4, -Math.PI / 6], scale: [1, 1, 1] },
            material: { type: "standard", color: "#228B22", transparent: true, opacity: 0.8, doubleSided: true }
          },
          // Legs
          {
            type: "capsule",
            params: { radius: 0.25, length: 1.5, radialSegments: 10 },
            transform: { position: [-0.6, 1.0, 0.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#2E8B57", metalness: 0.3, roughness: 0.5 }
          },
          {
            type: "capsule",
            params: { radius: 0.25, length: 1.5, radialSegments: 10 },
            transform: { position: [0.6, 1.0, 0.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#2E8B57", metalness: 0.3, roughness: 0.5 }
          },
          // Fire breath
          {
            type: "cone",
            params: { radius: 0.4, height: 2, radialSegments: 16 },
            transform: { position: [0, 4.3, 2.7], rotation: [-Math.PI / 4, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FF4500", emissive: "#FF4500", emissiveIntensity: 0.8, transparent: true, opacity: 0.9 }
          }
        ]
      };
    } else if (lowerDesc.includes("crystal") || lowerDesc.includes("pha lê")) {
      modelSpec = {
        id: `crystal_${Date.now()}`,
        name: "Magic Crystal",
        description: "A beautiful floating crystal with inner glow",
        primitives: [
          // Main crystal
          {
            type: "octahedron",
            params: { radius: 1.5, detail: 1 },
            transform: { position: [0, 2, 0], rotation: [0, 0, 0], scale: [1, 1.5, 1] },
            material: { 
              type: "glass", 
              color: "#9370DB", 
              transparent: true, 
              opacity: 0.8, 
              transmission: 0.9,
              emissive: "#8A2BE2",
              emissiveIntensity: 0.2
            },
            animation: { type: "rotate", speed: { x: 0.005, y: 0.01, z: 0.005 } }
          },
          // Inner core
          {
            type: "icosahedron",
            params: { radius: 0.8, detail: 0 },
            transform: { position: [0, 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { 
              type: "standard", 
              color: "#FF69B4", 
              emissive: "#FF1493", 
              emissiveIntensity: 0.6
            },
            animation: { type: "rotate", speed: { x: -0.01, y: -0.02, z: 0.01 } }
          },
          // Base
          {
            type: "cylinder",
            params: { radiusTop: 0.8, radiusBottom: 1.2, height: 0.3, radialSegments: 8 },
            transform: { position: [0, 0.15, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FFD700", metalness: 0.9, roughness: 0.1 }
          }
        ]
      };
    } else if (lowerDesc.includes("flower") || lowerDesc.includes("hoa")) {
      modelSpec = {
        id: `flower_${Date.now()}`,
        name: "Beautiful Flower",
        description: "A colorful flower with petals and stem",
        primitives: [
          // Stem
          {
            type: "cylinder",
            params: { radiusTop: 0.05, radiusBottom: 0.08, height: 3, radialSegments: 8 },
            transform: { position: [0, 1.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#228B22", metalness: 0, roughness: 0.8 }
          },
          // Flower center
          {
            type: "sphere",
            params: { radius: 0.3, widthSegments: 16, heightSegments: 16 },
            transform: { position: [0, 3.2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FFD700", metalness: 0, roughness: 0.6 }
          },
          // Petals (using planes arranged in circle)
          {
            type: "plane",
            params: { width: 1, height: 1.5, widthSegments: 2, heightSegments: 3 },
            transform: { position: [0.8, 3.2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FF69B4", metalness: 0, roughness: 0.4, doubleSided: true }
          },
          {
            type: "plane",
            params: { width: 1, height: 1.5, widthSegments: 2, heightSegments: 3 },
            transform: { position: [-0.8, 3.2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FF69B4", metalness: 0, roughness: 0.4, doubleSided: true }
          },
          {
            type: "plane",
            params: { width: 1, height: 1.5, widthSegments: 2, heightSegments: 3 },
            transform: { position: [0, 3.2, 0.8], rotation: [0, 1.57, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FF1493", metalness: 0, roughness: 0.4, doubleSided: true }
          },
          {
            type: "plane",
            params: { width: 1, height: 1.5, widthSegments: 2, heightSegments: 3 },
            transform: { position: [0, 3.2, -0.8], rotation: [0, 1.57, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FF1493", metalness: 0, roughness: 0.4, doubleSided: true }
          },
          // Leaves
          {
            type: "plane",
            params: { width: 0.8, height: 1.2, widthSegments: 2, heightSegments: 2 },
            transform: { position: [0.4, 2, 0.3], rotation: [0.3, 0.5, 0.2], scale: [1, 1, 1] },
            material: { type: "standard", color: "#32CD32", metalness: 0, roughness: 0.7, doubleSided: true }
          },
          {
            type: "plane",
            params: { width: 0.8, height: 1.2, widthSegments: 2, heightSegments: 2 },
            transform: { position: [-0.4, 1.8, -0.3], rotation: [-0.3, -0.5, -0.2], scale: [1, 1, 1] },
            material: { type: "standard", color: "#32CD32", metalness: 0, roughness: 0.7, doubleSided: true }
          }
        ]
      };
    } else if (lowerDesc.includes("spaceship") || lowerDesc.includes("tàu vũ trụ") || lowerDesc.includes("ufo")) {
      modelSpec = {
        id: `spaceship_${Date.now()}`,
        name: "Futuristic Spaceship",
        description: "A sleek spaceship with engines and cockpit",
        primitives: [
          // Main hull
          {
            type: "capsule",
            params: { radius: 1.2, length: 6, radialSegments: 16 },
            transform: { position: [0, 2, 0], rotation: [0, 0, Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.9, roughness: 0.1 }
          },
          // Cockpit
          {
            type: "sphere",
            params: { radius: 1, widthSegments: 32, heightSegments: 32, phiStart: 0, phiLength: Math.PI },
            transform: { position: [2.5, 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#87CEEB", transparent: true, opacity: 0.8, transmission: 0.9 }
          },
          // Wings
          {
            type: "box",
            params: { width: 0.3, height: 2, depth: 4 },
            transform: { position: [-1, 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#4169E1", metalness: 0.8, roughness: 0.2 }
          },
          // Engines
          {
            type: "cylinder",
            params: { radiusTop: 0.4, radiusBottom: 0.6, height: 2, radialSegments: 16 },
            transform: { position: [-2.5, 2, -1.5], rotation: [0, 0, Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FF4500", emissive: "#FF4500", emissiveIntensity: 0.5 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.4, radiusBottom: 0.6, height: 2, radialSegments: 16 },
            transform: { position: [-2.5, 2, 1.5], rotation: [0, 0, Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FF4500", emissive: "#FF4500", emissiveIntensity: 0.5 }
          },
          // Engine glow
          {
            type: "cone",
            params: { radius: 0.8, height: 1.5, radialSegments: 16 },
            transform: { position: [-3.5, 2, -1.5], rotation: [0, 0, -Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.8, transparent: true, opacity: 0.7 }
          },
          {
            type: "cone",
            params: { radius: 0.8, height: 1.5, radialSegments: 16 },
            transform: { position: [-3.5, 2, 1.5], rotation: [0, 0, -Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.8, transparent: true, opacity: 0.7 }
          }
        ]
      };
    } else if (lowerDesc.includes("airplane") || lowerDesc.includes("plane") || lowerDesc.includes("máy bay")) {
      modelSpec = {
        id: `airplane_${Date.now()}`,
        name: "Modern Airplane",
        description: "A detailed airplane with wings and engines",
        primitives: [
          // Fuselage
          {
            type: "capsule",
            params: { radius: 0.8, length: 8, radialSegments: 16 },
            transform: { position: [0, 2, 0], rotation: [0, 0, Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FFFFFF", metalness: 0.7, roughness: 0.3 }
          },
          // Wings
          {
            type: "box",
            params: { width: 0.4, height: 1, depth: 8 },
            transform: { position: [-1, 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#E0E0E0", metalness: 0.8, roughness: 0.2 }
          },
          // Tail
          {
            type: "box",
            params: { width: 0.3, height: 3, depth: 1.5 },
            transform: { position: [-3.5, 3.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#E0E0E0", metalness: 0.8, roughness: 0.2 }
          },
          // Engines
          {
            type: "cylinder",
            params: { radiusTop: 0.5, radiusBottom: 0.5, height: 2, radialSegments: 16 },
            transform: { position: [-1, 1, -2.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#696969", metalness: 0.9, roughness: 0.1 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.5, radiusBottom: 0.5, height: 2, radialSegments: 16 },
            transform: { position: [-1, 1, 2.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#696969", metalness: 0.9, roughness: 0.1 }
          },
          // Cockpit windows
          {
            type: "sphere",
            params: { radius: 0.6, widthSegments: 16, heightSegments: 16, phiStart: 0, phiLength: Math.PI },
            transform: { position: [3, 2.2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#87CEEB", transparent: true, opacity: 0.8, transmission: 0.9 }
          }
        ]
      };
    } else if (lowerDesc.includes("helicopter") || lowerDesc.includes("trực thăng")) {
      modelSpec = {
        id: `helicopter_${Date.now()}`,
        name: "Military Helicopter",
        description: "A detailed helicopter with rotors and cockpit",
        primitives: [
          // Main body
          {
            type: "capsule",
            params: { radius: 1, length: 4, radialSegments: 16 },
            transform: { position: [0, 2, 0], rotation: [0, 0, Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "metal", color: "#228B22", metalness: 0.7, roughness: 0.3 }
          },
          // Cockpit
          {
            type: "sphere",
            params: { radius: 1.2, widthSegments: 16, heightSegments: 16, phiStart: 0, phiLength: Math.PI },
            transform: { position: [1.5, 2, 0], rotation: [0, 0, 0], scale: [1, 0.8, 1] },
            material: { type: "glass", color: "#87CEEB", transparent: true, opacity: 0.8, transmission: 0.9 }
          },
          // Main rotor mast
          {
            type: "cylinder",
            params: { radiusTop: 0.1, radiusBottom: 0.1, height: 1.5, radialSegments: 8 },
            transform: { position: [0, 4, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#696969", metalness: 0.9, roughness: 0.1 }
          },
          // Main rotor blades
          {
            type: "box",
            params: { width: 8, height: 0.1, depth: 0.3 },
            transform: { position: [0, 4.8, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#2F4F4F", metalness: 0.8, roughness: 0.2 },
            animation: { type: "rotate", speed: { x: 0, y: 0.1, z: 0 } }
          },
          {
            type: "box",
            params: { width: 0.3, height: 0.1, depth: 8 },
            transform: { position: [0, 4.8, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#2F4F4F", metalness: 0.8, roughness: 0.2 },
            animation: { type: "rotate", speed: { x: 0, y: 0.1, z: 0 } }
          },
          // Tail boom
          {
            type: "cylinder",
            params: { radiusTop: 0.3, radiusBottom: 0.2, height: 4, radialSegments: 8 },
            transform: { position: [-3.5, 2, 0], rotation: [0, 0, Math.PI / 2], scale: [1, 1, 1] },
            material: { type: "metal", color: "#228B22", metalness: 0.7, roughness: 0.3 }
          },
          // Tail rotor
          {
            type: "cylinder",
            params: { radiusTop: 0.05, radiusBottom: 0.05, height: 0.3, radialSegments: 8 },
            transform: { position: [-5.5, 2.5, 0], rotation: [Math.PI / 2, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#696969", metalness: 0.9, roughness: 0.1 }
          },
          {
            type: "box",
            params: { width: 0.1, height: 2, depth: 0.2 },
            transform: { position: [-5.5, 2.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#2F4F4F", metalness: 0.8, roughness: 0.2 },
            animation: { type: "rotate", speed: { x: 0.15, y: 0, z: 0 } }
          },
          // Landing skids
          {
            type: "box",
            params: { width: 3, height: 0.2, depth: 0.3 },
            transform: { position: [0, 0.5, -0.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#696969", metalness: 0.8, roughness: 0.3 }
          },
          {
            type: "box",
            params: { width: 3, height: 0.2, depth: 0.3 },
            transform: { position: [0, 0.5, 0.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#696969", metalness: 0.8, roughness: 0.3 }
          }
        ]
      };
    } else if (lowerDesc.includes("sword") || lowerDesc.includes("kiếm") || lowerDesc.includes("blade")) {
      modelSpec = {
        id: `sword_${Date.now()}`,
        name: "Magic Sword",
        description: "A glowing magical sword with ornate details",
        primitives: [
          // Blade
          {
            type: "box",
            params: { width: 0.1, height: 3, depth: 0.8 },
            transform: { position: [0, 2.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.9, roughness: 0.1, emissive: "#87CEEB", emissiveIntensity: 0.2 }
          },
          // Blade edge glow
          {
            type: "box",
            params: { width: 0.05, height: 3, depth: 0.1 },
            transform: { position: [0, 2.5, 0.35], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.8, transparent: true, opacity: 0.8 }
          },
          // Cross guard
          {
            type: "box",
            params: { width: 0.3, height: 0.2, depth: 2 },
            transform: { position: [0, 1, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FFD700", metalness: 0.9, roughness: 0.1 }
          },
          // Handle
          {
            type: "cylinder",
            params: { radiusTop: 0.15, radiusBottom: 0.15, height: 1.2, radialSegments: 8 },
            transform: { position: [0, 0.2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#8B4513", metalness: 0, roughness: 0.8 }
          },
          // Handle wrap
          {
            type: "torus",
            params: { radius: 0.15, tube: 0.03, radialSegments: 8, tubularSegments: 16 },
            transform: { position: [0, 0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#654321", metalness: 0.2, roughness: 0.9 }
          },
          {
            type: "torus",
            params: { radius: 0.15, tube: 0.03, radialSegments: 8, tubularSegments: 16 },
            transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#654321", metalness: 0.2, roughness: 0.9 }
          },
          // Pommel
          {
            type: "sphere",
            params: { radius: 0.2, widthSegments: 16, heightSegments: 16 },
            transform: { position: [0, -0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FFD700", metalness: 0.9, roughness: 0.1 }
          },
          // Pommel gem
          {
            type: "octahedron",
            params: { radius: 0.1, detail: 0 },
            transform: { position: [0, -0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "glass", color: "#FF0000", emissive: "#FF0000", emissiveIntensity: 0.5, transparent: true, opacity: 0.9 },
            animation: { type: "rotate", speed: { x: 0.01, y: 0.02, z: 0.01 } }
          }
        ]
      };
    } else if (lowerDesc.includes("gem") || lowerDesc.includes("đá quý") || lowerDesc.includes("jewel")) {
      modelSpec = {
        id: `gem_${Date.now()}`,
        name: "Precious Gem",
        description: "A beautiful multi-faceted gem with magical glow",
        primitives: [
          // Main gem
          {
            type: "octahedron",
            params: { radius: 1.2, detail: 1 },
            transform: { position: [0, 1.5, 0], rotation: [0, 0, 0], scale: [1, 1.2, 1] },
            material: { type: "glass", color: "#9370DB", transparent: true, opacity: 0.9, transmission: 0.95, emissive: "#8A2BE2", emissiveIntensity: 0.3 },
            animation: { type: "rotate", speed: { x: 0.005, y: 0.01, z: 0.005 } }
          },
          // Inner light core
          {
            type: "icosahedron",
            params: { radius: 0.6, detail: 0 },
            transform: { position: [0, 1.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FFFFFF", emissive: "#FFFFFF", emissiveIntensity: 0.8 },
            animation: { type: "pulse", amplitude: 0.2, frequency: 2 }
          },
          // Floating particles
          {
            type: "sphere",
            params: { radius: 0.05, widthSegments: 8, heightSegments: 8 },
            transform: { position: [1.5, 2.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FFD700", emissive: "#FFD700", emissiveIntensity: 0.9 },
            animation: { type: "float", amplitude: 0.5, frequency: 1.5 }
          },
          {
            type: "sphere",
            params: { radius: 0.05, widthSegments: 8, heightSegments: 8 },
            transform: { position: [-1.2, 2.8, 0.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.9 },
            animation: { type: "float", amplitude: 0.3, frequency: 2 }
          },
          {
            type: "sphere",
            params: { radius: 0.05, widthSegments: 8, heightSegments: 8 },
            transform: { position: [0.8, 3, -1.2], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FF69B4", emissive: "#FF69B4", emissiveIntensity: 0.9 },
            animation: { type: "float", amplitude: 0.4, frequency: 1.8 }
          },
          // Base pedestal
          {
            type: "cylinder",
            params: { radiusTop: 0.8, radiusBottom: 1, height: 0.3, radialSegments: 8 },
            transform: { position: [0, 0.15, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#FFD700", metalness: 0.9, roughness: 0.1 }
          }
        ]
      };
    } else if (lowerDesc.includes("tree") || lowerDesc.includes("cây") || lowerDesc.includes("forest") || lowerDesc.includes("rừng")) {
      modelSpec = {
        id: `tree_${Date.now()}`,
        name: "Beautiful Tree",
        description: "A lush tree with detailed trunk and foliage",
        primitives: [
          // Main trunk
          {
            type: "cylinder",
            params: { radiusTop: 0.3, radiusBottom: 0.5, height: 4, radialSegments: 12 },
            transform: { position: [0, 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#8B4513", metalness: 0, roughness: 0.9 }
          },
          // Trunk texture rings
          {
            type: "torus",
            params: { radius: 0.35, tube: 0.05, radialSegments: 8, tubularSegments: 16 },
            transform: { position: [0, 1.5, 0], rotation: [Math.PI / 2, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.95 }
          },
          {
            type: "torus",
            params: { radius: 0.4, tube: 0.05, radialSegments: 8, tubularSegments: 16 },
            transform: { position: [0, 2.5, 0], rotation: [Math.PI / 2, 0, 0], scale: [1, 1, 1] },
            material: { type: "wood", color: "#654321", metalness: 0, roughness: 0.95 }
          },
          // Main foliage
          {
            type: "sphere",
            params: { radius: 2.5, widthSegments: 16, heightSegments: 16 },
            transform: { position: [0, 5.5, 0], rotation: [0, 0, 0], scale: [1, 0.8, 1] },
            material: { type: "standard", color: "#228B22", metalness: 0, roughness: 0.8 }
          },
          // Additional foliage clusters
          {
            type: "sphere",
            params: { radius: 1.5, widthSegments: 12, heightSegments: 12 },
            transform: { position: [-1.5, 6, 1], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#32CD32", metalness: 0, roughness: 0.8 }
          },
          {
            type: "sphere",
            params: { radius: 1.2, widthSegments: 12, heightSegments: 12 },
            transform: { position: [1.8, 5.8, -0.8], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#32CD32", metalness: 0, roughness: 0.8 }
          },
          {
            type: "sphere",
            params: { radius: 1, widthSegments: 12, heightSegments: 12 },
            transform: { position: [0.5, 7, 1.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#228B22", metalness: 0, roughness: 0.8 }
          },
          // Branches
          {
            type: "cylinder",
            params: { radiusTop: 0.08, radiusBottom: 0.12, height: 1.5, radialSegments: 6 },
            transform: { position: [-1.2, 4.5, 0.8], rotation: [0.3, 0.5, 0.2], scale: [1, 1, 1] },
            material: { type: "wood", color: "#8B4513", metalness: 0, roughness: 0.9 }
          },
          {
            type: "cylinder",
            params: { radiusTop: 0.08, radiusBottom: 0.12, height: 1.2, radialSegments: 6 },
            transform: { position: [1.5, 4.8, -0.5], rotation: [-0.2, -0.4, -0.3], scale: [1, 1, 1] },
            material: { type: "wood", color: "#8B4513", metalness: 0, roughness: 0.9 }
          }
        ]
      };
    } else if (lowerDesc.includes("flower") || lowerDesc.includes("hoa")) {
      modelSpec = {
        id: `flower_${Date.now()}`,
        name: "Beautiful Flower",
        description: "A colorful flower with petals and stem",
        primitives: [
          // Stem
          {
            type: "cylinder",
            params: { radiusTop: 0.05, radiusBottom: 0.08, height: 3, radialSegments: 8 },
            transform: { position: [0, 1.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#228B22", metalness: 0, roughness: 0.8 }
          },
          // Flower center
          {
            type: "sphere",
            params: { radius: 0.3, widthSegments: 16, heightSegments: 16 },
            transform: { position: [0, 3.2, 0], rotation: [0, 0, 0], scale: [1, 0.5, 1] },
            material: { type: "standard", color: "#FFD700", metalness: 0, roughness: 0.6 }
          },
          // Petals
          {
            type: "sphere",
            params: { radius: 0.4, widthSegments: 12, heightSegments: 12 },
            transform: { position: [0.6, 3.2, 0], rotation: [0, 0, 0], scale: [0.8, 0.3, 1.2] },
            material: { type: "standard", color: "#FF69B4", metalness: 0, roughness: 0.4 }
          },
          {
            type: "sphere",
            params: { radius: 0.4, widthSegments: 12, heightSegments: 12 },
            transform: { position: [-0.6, 3.2, 0], rotation: [0, 0, 0], scale: [0.8, 0.3, 1.2] },
            material: { type: "standard", color: "#FF69B4", metalness: 0, roughness: 0.4 }
          },
          {
            type: "sphere",
            params: { radius: 0.4, widthSegments: 12, heightSegments: 12 },
            transform: { position: [0, 3.2, 0.6], rotation: [0, 0, 0], scale: [1.2, 0.3, 0.8] },
            material: { type: "standard", color: "#FF1493", metalness: 0, roughness: 0.4 }
          },
          {
            type: "sphere",
            params: { radius: 0.4, widthSegments: 12, heightSegments: 12 },
            transform: { position: [0, 3.2, -0.6], rotation: [0, 0, 0], scale: [1.2, 0.3, 0.8] },
            material: { type: "standard", color: "#FF1493", metalness: 0, roughness: 0.4 }
          },
          // Leaves
          {
            type: "sphere",
            params: { radius: 0.3, widthSegments: 8, heightSegments: 8 },
            transform: { position: [0.4, 2, 0], rotation: [0, 0, 0.5], scale: [0.5, 0.2, 1.5] },
            material: { type: "standard", color: "#32CD32", metalness: 0, roughness: 0.7 }
          },
          {
            type: "sphere",
            params: { radius: 0.3, widthSegments: 8, heightSegments: 8 },
            transform: { position: [-0.4, 1.8, 0], rotation: [0, 0, -0.5], scale: [0.5, 0.2, 1.5] },
            material: { type: "standard", color: "#32CD32", metalness: 0, roughness: 0.7 }
          }
        ]
      };
    } else if (lowerDesc.includes("mountain") || lowerDesc.includes("núi") || lowerDesc.includes("rock") || lowerDesc.includes("đá")) {
      modelSpec = {
        id: `mountain_${Date.now()}`,
        name: "Majestic Mountain",
        description: "A towering mountain with rocky surfaces",
        primitives: [
          // Main peak
          {
            type: "cone",
            params: { radius: 3, height: 6, radialSegments: 8 },
            transform: { position: [0, 3, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#696969", metalness: 0.1, roughness: 0.9 }
          },
          // Snow cap
          {
            type: "cone",
            params: { radius: 1.5, height: 2, radialSegments: 8 },
            transform: { position: [0, 5.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#FFFAFA", metalness: 0, roughness: 0.8 }
          },
          // Rocky outcrops
          {
            type: "octahedron",
            params: { radius: 0.8, detail: 0 },
            transform: { position: [1.5, 2, 1], rotation: [0.3, 0.5, 0.2], scale: [1, 1.5, 1] },
            material: { type: "standard", color: "#2F4F4F", metalness: 0.1, roughness: 0.95 }
          },
          {
            type: "octahedron",
            params: { radius: 0.6, detail: 0 },
            transform: { position: [-1.2, 1.5, -0.8], rotation: [-0.2, -0.3, 0.4], scale: [1.2, 1, 1.3] },
            material: { type: "standard", color: "#2F4F4F", metalness: 0.1, roughness: 0.95 }
          },
          // Base rocks
          {
            type: "dodecahedron",
            params: { radius: 1, detail: 0 },
            transform: { position: [2, 0.5, -1.5], rotation: [0.1, 0.8, 0.3], scale: [1, 0.8, 1.2] },
            material: { type: "standard", color: "#708090", metalness: 0.1, roughness: 0.9 }
          },
          {
            type: "dodecahedron",
            params: { radius: 0.8, detail: 0 },
            transform: { position: [-2.2, 0.4, 1.2], rotation: [-0.2, -0.6, -0.1], scale: [1.3, 0.6, 1] },
            material: { type: "standard", color: "#708090", metalness: 0.1, roughness: 0.9 }
          }
        ]
      };
    } else if (lowerDesc.includes("robot") || lowerDesc.includes("người máy")) {
      modelSpec = {
        id: `robot_${Date.now()}`,
        name: "Advanced Robot",
        description: "A futuristic robot with glowing details",
        primitives: [
          // Head
          {
            type: "box",
            params: { width: 1, height: 1, depth: 1, widthSegments: 2, heightSegments: 2, depthSegments: 2 },
            transform: { position: [0, 4.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.8, roughness: 0.2 }
          },
          // Eyes
          {
            type: "sphere",
            params: { radius: 0.15, widthSegments: 16, heightSegments: 16 },
            transform: { position: [-0.25, 4.6, 0.45], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.8 }
          },
          {
            type: "sphere",
            params: { radius: 0.15, widthSegments: 16, heightSegments: 16 },
            transform: { position: [0.25, 4.6, 0.45], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#00FFFF", emissive: "#00FFFF", emissiveIntensity: 0.8 }
          },
          // Body
          {
            type: "box",
            params: { width: 1.5, height: 2, depth: 0.8, widthSegments: 2, heightSegments: 3, depthSegments: 2 },
            transform: { position: [0, 2.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#4169E1", metalness: 0.9, roughness: 0.1 }
          },
          // Chest panel
          {
            type: "box",
            params: { width: 1, height: 1, depth: 0.1 },
            transform: { position: [0, 2.8, 0.45], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "standard", color: "#000000", emissive: "#00FF00", emissiveIntensity: 0.5 }
          },
          // Arms
          {
            type: "capsule",
            params: { radius: 0.2, length: 1.5, capSegments: 8, radialSegments: 12 },
            transform: { position: [-1, 3, 0], rotation: [0, 0, 0.3], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.8, roughness: 0.2 }
          },
          {
            type: "capsule",
            params: { radius: 0.2, length: 1.5, capSegments: 8, radialSegments: 12 },
            transform: { position: [1, 3, 0], rotation: [0, 0, -0.3], scale: [1, 1, 1] },
            material: { type: "metal", color: "#C0C0C0", metalness: 0.8, roughness: 0.2 }
          },
          // Legs
          {
            type: "capsule",
            params: { radius: 0.25, length: 2, capSegments: 8, radialSegments: 12 },
            transform: { position: [-0.4, 0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#4169E1", metalness: 0.9, roughness: 0.1 }
          },
          {
            type: "capsule",
            params: { radius: 0.25, length: 2, capSegments: 8, radialSegments: 12 },
            transform: { position: [0.4, 0.5, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { type: "metal", color: "#4169E1", metalness: 0.9, roughness: 0.1 }
          }
        ]
      };
    } else {
      // Default: enhanced geometric object
      modelSpec = {
        id: `object_${Date.now()}`,
        name: "Geometric Art",
        description: "A beautiful geometric sculpture",
        primitives: [
          {
            type: "icosahedron",
            params: { radius: 1.5, detail: 1 },
            transform: { position: [0, 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
            material: { 
              type: "metal", 
              color: "#4CAF50", 
              metalness: 0.8, 
              roughness: 0.2,
              emissive: "#00FF00",
              emissiveIntensity: 0.1
            },
            animation: { type: "rotate", speed: { x: 0.01, y: 0.02, z: 0.005 } }
          },
          {
            type: "torus",
            params: { radius: 2, tube: 0.2, radialSegments: 16, tubularSegments: 64 },
            transform: { position: [0, 2, 0], rotation: [1.57, 0, 0], scale: [1, 1, 1] },
            material: { 
              type: "glass", 
              color: "#00BFFF", 
              transparent: true, 
              opacity: 0.6,
              transmission: 0.8
            },
            animation: { type: "rotate", speed: { x: 0, y: 0.015, z: 0 } }
          }
        ]
      };
    }

    // Generate Three.js object
    const threeObject = ModelGeneratorService.generateFromSpec(modelSpec);

    return {
      text: `Created "${modelSpec.name}" using fallback generation!`,
      modelSpec,
      threeObject,
    };
  }

  static getErrorMessage(error: any): string {
    if (error.message?.includes("API key")) {
      return "Please configure your Groq API key";
    }
    if (error.message?.includes("401")) {
      return "Invalid Groq API key";
    }
    if (error.message?.includes("429")) {
      return "Rate limit exceeded. Please try again in a moment.";
    }
    return "Failed to generate model. Please try again.";
  }
}