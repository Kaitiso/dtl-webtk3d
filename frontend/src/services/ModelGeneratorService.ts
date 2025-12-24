// ModelGeneratorService.ts - Generate Three.js objects from specifications
import * as THREE from "three";

export class ModelGeneratorService {
  private static textureLoader = new THREE.TextureLoader();
  
  static generateFromSpec(spec: any): THREE.Group {
    const group = new THREE.Group();
    group.name = spec.name || "Generated Model";

    // Add ambient lighting to the group
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    group.add(ambientLight);

    // Add directional light for better shadows
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    group.add(directionalLight);

    spec.primitives.forEach((primitiveSpec: any, index: number) => {
      const mesh = this.createPrimitive(primitiveSpec.type, primitiveSpec.params);
      
      if (mesh) {
        mesh.name = `${primitiveSpec.type}_${index}`;
        
        // Apply transform
        const t = primitiveSpec.transform;
        mesh.position.set(t.position[0], t.position[1], t.position[2]);
        mesh.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
        mesh.scale.set(t.scale[0], t.scale[1], t.scale[2]);
        
        // Apply enhanced material
        const material = this.createEnhancedMaterial(primitiveSpec.material, primitiveSpec.type);
        mesh.material = material;
        
        // Enable shadows
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Add subtle animation if specified
        if (primitiveSpec.animation) {
          this.addAnimation(mesh, primitiveSpec.animation);
        }
        
        group.add(mesh);
      }
    });

    // Removed ground plane - using scene grid instead

    return group;
  }

  private static createPrimitive(type: string, params: any): THREE.Mesh | null {
    let geometry: THREE.BufferGeometry;

    switch (type) {
      case "box":
        geometry = new THREE.BoxGeometry(
          params.width || 1,
          params.height || 1,
          params.depth || 1,
          params.widthSegments || 1,
          params.heightSegments || 1,
          params.depthSegments || 1
        );
        break;

      case "sphere":
        geometry = new THREE.SphereGeometry(
          params.radius || 1,
          params.widthSegments || 32,
          params.heightSegments || 32,
          params.phiStart || 0,
          params.phiLength || Math.PI * 2,
          params.thetaStart || 0,
          params.thetaLength || Math.PI
        );
        break;

      case "cylinder":
        geometry = new THREE.CylinderGeometry(
          params.radiusTop ?? 1,
          params.radiusBottom ?? 1,
          params.height || 1,
          params.radialSegments || 32,
          params.heightSegments || 1,
          params.openEnded || false,
          params.thetaStart || 0,
          params.thetaLength || Math.PI * 2
        );
        break;

      case "cone":
        geometry = new THREE.ConeGeometry(
          params.radius || 1,
          params.height || 1,
          params.radialSegments || 32,
          params.heightSegments || 1,
          params.openEnded || false,
          params.thetaStart || 0,
          params.thetaLength || Math.PI * 2
        );
        break;

      case "torus":
        geometry = new THREE.TorusGeometry(
          params.radius || 1,
          params.tube || 0.4,
          params.radialSegments || 16,
          params.tubularSegments || 100,
          params.arc || Math.PI * 2
        );
        break;

      case "plane":
        geometry = new THREE.PlaneGeometry(
          params.width || 1,
          params.height || 1,
          params.widthSegments || 1,
          params.heightSegments || 1
        );
        break;

      case "ring":
        geometry = new THREE.RingGeometry(
          params.innerRadius || 0.5,
          params.outerRadius || 1,
          params.thetaSegments || 32,
          params.phiSegments || 1,
          params.thetaStart || 0,
          params.thetaLength || Math.PI * 2
        );
        break;

      case "dodecahedron":
        geometry = new THREE.DodecahedronGeometry(
          params.radius || 1,
          params.detail || 0
        );
        break;

      case "icosahedron":
        geometry = new THREE.IcosahedronGeometry(
          params.radius || 1,
          params.detail || 0
        );
        break;

      case "octahedron":
        geometry = new THREE.OctahedronGeometry(
          params.radius || 1,
          params.detail || 0
        );
        break;

      case "tetrahedron":
        geometry = new THREE.TetrahedronGeometry(
          params.radius || 1,
          params.detail || 0
        );
        break;

      case "capsule":
        geometry = new THREE.CapsuleGeometry(
          params.radius || 1,
          params.length || 1,
          params.capSegments || 4,
          params.radialSegments || 8
        );
        break;

      default:
        console.warn(`Unknown primitive type: ${type}`);
        return null;
    }

    // Add smooth normals for better lighting
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial();
    return new THREE.Mesh(geometry, material);
  }

  private static createEnhancedMaterial(materialSpec: any, primitiveType: string): THREE.Material {
    const baseColor = new THREE.Color(materialSpec.color || "#ffffff");
    
    // Create different material types based on properties
    if (materialSpec.type === "glass" || materialSpec.transparent) {
      return new THREE.MeshPhysicalMaterial({
        color: baseColor,
        metalness: 0,
        roughness: 0,
        transmission: materialSpec.transmission || 0.9,
        transparent: true,
        opacity: materialSpec.opacity || 0.8,
        thickness: materialSpec.thickness || 0.5,
        ior: materialSpec.ior || 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0
      });
    }
    
    if (materialSpec.type === "metal") {
      return new THREE.MeshStandardMaterial({
        color: baseColor,
        metalness: materialSpec.metalness || 0.9,
        roughness: materialSpec.roughness || 0.1,
        envMapIntensity: 1
      });
    }

    if (materialSpec.type === "plastic") {
      return new THREE.MeshPhysicalMaterial({
        color: baseColor,
        metalness: 0,
        roughness: materialSpec.roughness || 0.4,
        clearcoat: 0.3,
        clearcoatRoughness: 0.25
      });
    }

    if (materialSpec.type === "wood") {
      return new THREE.MeshLambertMaterial({
        color: baseColor,
        // Could add wood texture here
      });
    }

    if (materialSpec.emissive) {
      return new THREE.MeshStandardMaterial({
        color: baseColor,
        metalness: materialSpec.metalness || 0,
        roughness: materialSpec.roughness || 0.5,
        emissive: new THREE.Color(materialSpec.emissive),
        emissiveIntensity: materialSpec.emissiveIntensity || 0.5
      });
    }

    // Default enhanced material
    return new THREE.MeshStandardMaterial({
      color: baseColor,
      metalness: materialSpec.metalness || 0.1,
      roughness: materialSpec.roughness || 0.5,
      transparent: materialSpec.transparent || false,
      opacity: materialSpec.opacity || 1,
      side: materialSpec.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
      flatShading: materialSpec.flatShading || false,
      wireframe: materialSpec.wireframe || false
    });
  }

  private static addAnimation(mesh: THREE.Mesh, animationSpec: any): void {
    // Simple rotation animation
    if (animationSpec.type === "rotate") {
      const animate = () => {
        mesh.rotation.x += animationSpec.speed?.x || 0;
        mesh.rotation.y += animationSpec.speed?.y || 0.01;
        mesh.rotation.z += animationSpec.speed?.z || 0;
        requestAnimationFrame(animate);
      };
      animate();
    }

    // Floating animation
    if (animationSpec.type === "float") {
      const startY = mesh.position.y;
      const amplitude = animationSpec.amplitude || 0.5;
      const frequency = animationSpec.frequency || 0.02;
      let time = 0;
      
      const animate = () => {
        time += frequency;
        mesh.position.y = startY + Math.sin(time) * amplitude;
        requestAnimationFrame(animate);
      };
      animate();
    }

    // Pulse animation (scale)
    if (animationSpec.type === "pulse") {
      const originalScale = mesh.scale.clone();
      const amplitude = animationSpec.amplitude || 0.1;
      const frequency = animationSpec.frequency || 0.05;
      let time = 0;
      
      const animate = () => {
        time += frequency;
        const scale = 1 + Math.sin(time) * amplitude;
        mesh.scale.copy(originalScale).multiplyScalar(scale);
        requestAnimationFrame(animate);
      };
      animate();
    }
  }
}