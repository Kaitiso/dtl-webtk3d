import React, { useState } from 'react';
import ModelShowcase from '../components/ModelShowcase';
import { MeshyAIService } from '../services/MeshyAIService';

const ModelDemo: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);

  const handleConfigureAPI = () => {
    if (apiKey.trim()) {
      MeshyAIService.initialize(apiKey.trim());
      setIsConfigured(true);
      localStorage.setItem('meshy_api_key', apiKey.trim());
    }
  };

  // Check if API key is already saved
  React.useEffect(() => {
    const savedKey = localStorage.getItem('meshy_api_key');
    if (savedKey) {
      MeshyAIService.initialize(savedKey);
      setIsConfigured(true);
      setApiKey(savedKey);
    }
  }, []);

  return (
    <div className="model-demo-page">
      <div className="demo-header">
        <h1>🚀 Professional 3D Model Generator</h1>
        <p>Powered by Meshy.ai - Create stunning 3D models from simple text descriptions!</p>
      </div>

      {!isConfigured ? (
        <div className="api-config">
          <h3>🔑 Configure Meshy.ai API Key</h3>
          <p>Enter your Meshy.ai API key to generate professional 3D models:</p>
          <div className="config-form">
            <input
              type="password"
              placeholder="Enter your Meshy.ai API key..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="api-input"
            />
            <button onClick={handleConfigureAPI} className="config-btn">
              Configure
            </button>
          </div>
          <div className="api-info">
            <p>🌟 <strong>Get your API key:</strong> Visit <a href="https://meshy.ai" target="_blank" rel="noopener noreferrer">meshy.ai</a> to sign up and get your API key.</p>
            <p>💡 <strong>No API key?</strong> No problem! The demo will use enhanced fallback models.</p>
          </div>
        </div>
      ) : (
        <div className="api-status">
          <p>✅ Meshy.ai API configured! You can now generate professional 3D models.</p>
          <button 
            onClick={() => setIsConfigured(false)} 
            className="reconfigure-btn"
          >
            Reconfigure API
          </button>
        </div>
      )}

      <ModelShowcase className="main-showcase" />

      <div className="demo-features">
        <h2>🎨 Meshy.ai Professional Features</h2>
        
        <div className="feature-grid">
          <div className="feature-card">
            <h3>� AI-aPowered Generation</h3>
            <ul>
              <li><strong>Text-to-3D:</strong> Generate models from descriptions</li>
              <li><strong>Multiple Styles:</strong> Realistic, cartoon, low-poly</li>
              <li><strong>High Quality:</strong> Professional GLTF/GLB output</li>
              <li><strong>Fast Processing:</strong> 1-5 minute generation</li>
            </ul>
          </div>

          <div className="feature-card">
            <h3>🎨 Art Styles</h3>
            <ul>
              <li><strong>Realistic:</strong> Photorealistic 3D models</li>
              <li><strong>Cartoon:</strong> Stylized and colorful designs</li>
              <li><strong>Low-Poly:</strong> Clean geometric aesthetics</li>
              <li><strong>Sculpture:</strong> Artistic and detailed forms</li>
            </ul>
          </div>

          <div className="feature-card">
            <h3>⚡ Enhanced Performance</h3>
            <ul>
              <li>Automatic model optimization</li>
              <li>Professional lighting setup</li>
              <li>Shadow casting and receiving</li>
              <li>Proper scaling and centering</li>
            </ul>
          </div>

          <div className="feature-card">
            <h3>🔄 Fallback System</h3>
            <ul>
              <li>Enhanced primitive generation</li>
              <li>Advanced materials and lighting</li>
              <li>Smooth animations</li>
              <li>Works without API key</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="demo-examples">
        <h2>🌟 Professional Model Examples</h2>
        <div className="example-grid">
          <div className="example-item">
            <h4>🐉 Realistic Dragon</h4>
            <p>Detailed scales, wings, and fierce expression with professional texturing</p>
          </div>
          <div className="example-item">
            <h4>🚗 Modern Sports Car</h4>
            <p>Sleek aerodynamic design with realistic materials and lighting</p>
          </div>
          <div className="example-item">
            <h4>🤖 Robot Warrior</h4>
            <p>Futuristic armor, glowing elements, and articulated joints</p>
          </div>
          <div className="example-item">
            <h4>🏰 Medieval Castle</h4>
            <p>Stone walls, towers, and architectural details</p>
          </div>
          <div className="example-item">
            <h4>🚀 Sci-Fi Spaceship</h4>
            <p>Advanced hull design with engine effects and details</p>
          </div>
          <div className="example-item">
            <h4>🗿 Ancient Statue</h4>
            <p>Classical Greek sculpture with weathered stone texture</p>
          </div>
        </div>
      </div>

      <style>{`
        .model-demo-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0f23, #1a1a2e, #16213e);
          color: white;
          padding: 20px;
        }

        .demo-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .demo-header h1 {
          font-size: 36px;
          margin: 0 0 15px 0;
          background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #f9ca24);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .demo-header p {
          font-size: 18px;
          color: #ccc;
          max-width: 600px;
          margin: 0 auto;
        }

        .api-config {
          max-width: 500px;
          margin: 0 auto 40px auto;
          padding: 30px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .api-config h3 {
          margin: 0 0 15px 0;
          color: #4ecdc4;
        }

        .config-form {
          display: flex;
          gap: 10px;
          margin: 20px 0;
        }

        .api-input {
          flex: 1;
          padding: 12px;
          border: 1px solid #333;
          border-radius: 6px;
          background: rgba(0, 0, 0, 0.3);
          color: white;
          font-size: 14px;
        }

        .config-btn, .reconfigure-btn {
          padding: 12px 20px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .config-btn:hover, .reconfigure-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }

        .api-info {
          margin-top: 20px;
          padding: 15px;
          background: rgba(76, 175, 80, 0.1);
          border-left: 4px solid #4caf50;
          border-radius: 4px;
        }

        .api-info p {
          margin: 8px 0;
        }

        .api-info a {
          color: #4ecdc4;
          text-decoration: none;
          font-weight: 500;
        }

        .api-info a:hover {
          text-decoration: underline;
        }

        .api-status {
          text-align: center;
          margin-bottom: 30px;
          padding: 20px;
          background: rgba(76, 175, 80, 0.1);
          border-radius: 8px;
          border: 1px solid rgba(76, 175, 80, 0.3);
        }

        .main-showcase {
          margin-bottom: 50px;
        }

        .demo-features {
          margin-bottom: 50px;
        }

        .demo-features h2 {
          text-align: center;
          margin-bottom: 30px;
          font-size: 28px;
          color: #4ecdc4;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .feature-card {
          padding: 25px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: transform 0.3s ease;
        }

        .feature-card:hover {
          transform: translateY(-5px);
        }

        .feature-card h3 {
          margin: 0 0 15px 0;
          color: #ff6b6b;
        }

        .feature-card ul {
          margin: 0;
          padding-left: 20px;
        }

        .feature-card li {
          margin-bottom: 8px;
          color: #ccc;
        }

        .demo-examples h2 {
          text-align: center;
          margin-bottom: 30px;
          font-size: 28px;
          color: #4ecdc4;
        }

        .example-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .example-item {
          padding: 20px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          border-left: 4px solid #f9ca24;
        }

        .example-item h4 {
          margin: 0 0 10px 0;
          color: #f9ca24;
        }

        .example-item p {
          margin: 0;
          color: #bbb;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
};

export default ModelDemo;