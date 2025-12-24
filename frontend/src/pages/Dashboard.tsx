import React from "react";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {/* Hero Image */}
        <div className="hero-image">
          <img 
            src="/hero-3d-design.png" 
            alt="3D Design Platform" 
            onError={(e) => {
              // Fallback nếu không có ảnh
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            }}
          />
        </div>

        {/* Welcome Text */}
        <div className="welcome-section">
          <h1>Welcome to 3D Design Platform</h1>
          <p>Create, edit, and manage your 3D projects with ease</p>
        </div>

        {/* Start Button */}
        <button 
          className="start-design-btn"
          onClick={() => navigate('/my-3d-projects')}
        >
          Start Designing
        </button>

        {/* Features */}
        <div className="features-grid">
          <div className="feature-item">
            <img
              src="/design-model.png"
              alt="Design model"
              className="feature-icon"
              onError={(e)=>{ (e.currentTarget as HTMLImageElement).src = '/assets/project1.png'; }}
            />
            <h3>Design model</h3>
            <p>Build and sculpt 3D objects using a palette of shapes and tools with precise control.</p>
          </div>
          <div className="feature-item">
            <img
              src="/block-coding.png"
              alt="Block Coding"
              className="feature-icon"
              onError={(e)=>{ (e.currentTarget as HTMLImageElement).src = '/assets/project2.png'; }}
            />
            <h3>Block Coding</h3>
            <p>Learn to code with colorful drag-and-drop blocks — perfect for beginners and kids.</p>
          </div>
          <div className="feature-item">
            <img
              src="/simulation-map-3d.png"
              alt="Simulation map 3D"
              className="feature-icon"
              onError={(e)=>{ (e.currentTarget as HTMLImageElement).src = '/assets/project3.png'; }}
            />
            <h3>Simulation map 3D</h3>
            <p>Visualize and run simulations on interactive 3D environments with dynamic data overlays.</p>
          </div>
          <div className="feature-item">
            <img
              src="/3d-xr-studio.png"
              alt="3D and XR Studio"
              className="feature-icon"
              onError={(e)=>{ (e.currentTarget as HTMLImageElement).src = '/assets/project4.png'; }}
            />
            <h3>3D and XR Studio</h3>
            <p>Create 3D models and explore new dimensions of creativity with AR and VR.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
