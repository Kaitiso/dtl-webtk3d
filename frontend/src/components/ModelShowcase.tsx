import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MeshyAIService } from '../services/MeshyAIService';
// import { testMeshyAPI } from '../utils/testMeshyAPI';

interface ModelShowcaseProps {
  className?: string;
}

const ModelShowcase: React.FC<ModelShowcaseProps> = ({ className }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const [currentModel, setCurrentModel] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState<string>('');
  const [estimatedTime, setEstimatedTime] = useState<string>('');

  const sampleModels = [
    'realistic dragon sculpture',
    'modern sports car',
    'futuristic robot warrior',
    'magical crystal tower',
    'beautiful flower bouquet',
    'elegant wooden chair',
    'medieval castle',
    'cute cartoon character',
    'sci-fi spaceship',
    'ancient greek statue'
  ];

  useEffect(() => {
    // Auto-initialize Meshy.ai API
    MeshyAIService.initialize();
    
    // Test API in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🧪 Development mode - Meshy.ai service ready');
    }
    
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    rendererRef.current = renderer;

    mountRef.current.appendChild(renderer.domElement);

    // Controls (simple orbit)
    let mouseDown = false;
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseDown = (event: MouseEvent) => {
      mouseDown = true;
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const handleMouseUp = () => {
      mouseDown = false;
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!mouseDown) return;

      const deltaX = event.clientX - mouseX;
      const deltaY = event.clientY - mouseY;

      const spherical = new THREE.Spherical();
      spherical.setFromVector3(camera.position);
      spherical.theta -= deltaX * 0.01;
      spherical.phi += deltaY * 0.01;
      spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));

      camera.position.setFromSpherical(spherical);
      camera.lookAt(0, 0, 0);

      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    renderer.domElement.addEventListener('mouseup', handleMouseUp);
    renderer.domElement.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const generateModel = async (description: string) => {
    if (!sceneRef.current) return;

    setIsGenerating(true);
    setCurrentModel(description);
    setGenerationProgress('Initializing...');
    
    // Estimate generation time
    const timeEstimate = MeshyAIService.estimateGenerationTime(description);
    setEstimatedTime(timeEstimate);

    try {
      // Clear previous models (keep lights)
      const objectsToRemove = sceneRef.current.children.filter(
        child => !(child instanceof THREE.Light)
      );
      objectsToRemove.forEach(obj => sceneRef.current!.remove(obj));

      let result;

      if (MeshyAIService.isInitialized()) {
        // Use Meshy.ai for professional 3D models
        setGenerationProgress('Creating 3D model with AI...');
        
        try {
          result = await MeshyAIService.generateModel({
            prompt: description,
            artStyle: "realistic"
          });
        } catch (meshyError) {
          console.warn('⚠️ Meshy.ai failed, using fallback:', meshyError);
          setGenerationProgress('Using enhanced fallback generation...');
          result = await MeshyAIService.generateFallbackModel(description);
        }
      } else {
        // Use enhanced fallback models
        setGenerationProgress('Using enhanced fallback generation...');
        result = await MeshyAIService.generateFallbackModel(description);
      }
      
      if (result.threeObject) {
        sceneRef.current.add(result.threeObject);
        setGenerationProgress('Model loaded successfully!');
        console.log('✅ Model generated:', result.name);
        
        // Clear success message after 2 seconds
        setTimeout(() => setGenerationProgress(''), 2000);
      }
    } catch (error) {
      console.error('❌ Failed to generate model:', error);
      setGenerationProgress('Generation failed. Please try again.');
      
      // Clear error message after 3 seconds
      setTimeout(() => setGenerationProgress(''), 3000);
    } finally {
      setIsGenerating(false);
      setEstimatedTime('');
    }
  };

  return (
    <div className={`model-showcase ${className || ''}`}>
      <div className="showcase-header">
        <h3>🎨 Professional 3D Model Generator</h3>
        <p>Powered by Meshy.ai - Generate realistic 3D models from text descriptions!</p>
        {!MeshyAIService.isInitialized() && (
          <div className="fallback-notice">
            <p>💡 Using enhanced fallback models. Configure Meshy.ai API for professional results!</p>
          </div>
        )}
      </div>

      <div className="model-buttons">
        {sampleModels.map((model, index) => (
          <button
            key={index}
            onClick={() => generateModel(model)}
            disabled={isGenerating}
            className={`model-btn ${currentModel === model ? 'active' : ''}`}
          >
            {model}
          </button>
        ))}
      </div>

      <div 
        ref={mountRef} 
        className="model-viewer"
        style={{
          width: '100%',
          height: '400px',
          border: '2px solid #333',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
          position: 'relative'
        }}
      >
        {isGenerating && (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <div className="loading-info">
              <p className="loading-title">Generating: {currentModel}</p>
              <p className="loading-status">{generationProgress}</p>
              {estimatedTime && (
                <p className="loading-time">⏱️ Estimated time: {estimatedTime}</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="showcase-info">
        <h4>🚀 Meshy.ai Features:</h4>
        <ul>
          <li>🎯 Professional AI-generated 3D models</li>
          <li>🎨 Multiple art styles (realistic, cartoon, low-poly)</li>
          <li>📱 High-quality GLTF/GLB format</li>
          <li>⚡ Fast generation (1-5 minutes)</li>
          <li>🌟 Enhanced materials and lighting</li>
          <li>🔄 Automatic model optimization</li>
        </ul>
      </div>

      <style>{`
        .model-showcase {
          padding: 20px;
          background: linear-gradient(135deg, #0f0f23, #1a1a2e);
          border-radius: 12px;
          color: white;
        }

        .showcase-header {
          text-align: center;
          margin-bottom: 20px;
        }

        .showcase-header h3 {
          margin: 0 0 10px 0;
          font-size: 24px;
          background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .fallback-notice {
          margin-top: 10px;
          padding: 10px;
          background: rgba(255, 193, 7, 0.1);
          border-left: 3px solid #ffc107;
          border-radius: 4px;
        }

        .fallback-notice p {
          margin: 0;
          font-size: 14px;
          color: #ffc107;
        }

        .model-buttons {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 10px;
          margin-bottom: 20px;
        }

        .model-btn {
          padding: 12px 16px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
          text-transform: capitalize;
        }

        .model-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }

        .model-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .model-btn.active {
          background: linear-gradient(135deg, #ff6b6b, #ee5a24);
          box-shadow: 0 0 20px rgba(255, 107, 107, 0.5);
        }

        .model-viewer {
          position: relative;
          overflow: hidden;
        }

        .loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #333;
          border-top: 4px solid #4ecdc4;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }

        .loading-info {
          text-align: center;
        }

        .loading-title {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 10px 0;
          color: #4ecdc4;
        }

        .loading-status {
          font-size: 14px;
          margin: 0 0 8px 0;
          color: #ccc;
        }

        .loading-time {
          font-size: 12px;
          margin: 0;
          color: #999;
          font-style: italic;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .showcase-info {
          margin-top: 20px;
          padding: 15px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          border-left: 4px solid #4ecdc4;
        }

        .showcase-info h4 {
          margin: 0 0 10px 0;
          color: #4ecdc4;
        }

        .showcase-info ul {
          margin: 0;
          padding-left: 20px;
        }

        .showcase-info li {
          margin-bottom: 5px;
          color: #ccc;
        }
      `}</style>
    </div>
  );
};

export default ModelShowcase;