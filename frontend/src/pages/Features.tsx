import React from "react";
import "./features.css";

export default function Features() {
  return (
    <div className="features-page">
      {/* Hero Section */}
      <section className="features-hero">
        <div className="features-hero__container">
          <div className="features-hero__content">
            <h1 className="features-hero__title">
              <span className="gradient-text">Powerful Features</span>
              <br />
              for Unlimited Creativity
            </h1>
            <p className="features-hero__subtitle">
              Discover our comprehensive toolkit that helps you create amazing 3D, AI and XR projects. 
              From design to programming, from learning to sharing - all in one platform.
            </p>
            <div className="features-hero__stats">
              <div className="hero-stat">
                <span className="hero-stat__number">50+</span>
                <span className="hero-stat__label">Professional Tools</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__number">100%</span>
                <span className="hero-stat__label">Free Basic Plan</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat__number">24/7</span>
                <span className="hero-stat__label">Online Support</span>
              </div>
            </div>
          </div>
          <div className="features-hero__visual">
            <div className="floating-elements">
              <div className="floating-element floating-element--1">🎨</div>
              <div className="floating-element floating-element--2">🤖</div>
              <div className="floating-element floating-element--3">🧩</div>
              <div className="floating-element floating-element--4">🥽</div>
              <div className="floating-element floating-element--5">👥</div>
              <div className="floating-element floating-element--6">📚</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Features Grid */}
      <section className="features-main">
        <div className="features-main__container">
          <div className="features-grid">
            
            {/* Feature 1: 3D Design Studio */}
            <div className="feature-item feature-item--large feature-item--primary">
              <div className="feature-item__header">
                <div className="feature-item__icon">
                  <span className="icon-3d">🎨</span>
                </div>
                <div className="feature-item__badge">Design</div>
              </div>
              <h3 className="feature-item__title">3D Design Studio</h3>
              <p className="feature-item__description">
                Professional 3D design tools with intuitive interface. 
                Create, edit and render 3D models in real-time right in your browser.
              </p>
              <div className="feature-item__details">
                <div className="feature-detail">
                  <span>Real-time rendering engine</span>
                </div>
                <div className="feature-detail">
                  <span>Precision modeling tools</span>
                </div>
                <div className="feature-detail">
                  <span>Cross-platform compatibility</span>
                </div>
                <div className="feature-detail">
                  <span>Advanced material editor</span>
                </div>
              </div>
            </div>

            {/* Feature 2: AI Model Generator */}
            <div className="feature-item feature-item--secondary">
              <div className="feature-item__header">
                <div className="feature-item__icon">
                  <span className="icon-ai">🤖</span>
                </div>
                <div className="feature-item__badge">AI Powered</div>
              </div>
              <h3 className="feature-item__title">AI Model Generator</h3>
              <p className="feature-item__description">
                Generate 3D models from text descriptions using advanced AI technology. 
                Just describe your idea and AI will create the model for you.
              </p>
              <div className="feature-item__details">
                <div className="feature-detail">
                  <span>Advanced neural networks</span>
                </div>
                <div className="feature-detail">
                  <span>Instant generation</span>
                </div>
                <div className="feature-detail">
                  <span>Creative freedom</span>
                </div>
              </div>
            </div>

            {/* Feature 3: Block Coding */}
            <div className="feature-item feature-item--accent">
              <div className="feature-item__header">
                <div className="feature-item__icon">
                  <span className="icon-code">🧩</span>
                </div>
                <div className="feature-item__badge">Programming</div>
              </div>
              <h3 className="feature-item__title">Visual Block Coding</h3>
              <p className="feature-item__description">
                Learn programming through visual blocks. Drag and drop to create logic, 
                animations and interactions for your 3D models.
              </p>
              <div className="feature-item__details">
                <div className="feature-detail">
                  <span>Interactive learning</span>
                </div>
                <div className="feature-detail">
                  <span>Beginner friendly</span>
                </div>
                <div className="feature-detail">
                  <span>No coding required</span>
                </div>
              </div>
            </div>

            {/* Feature 4: XR/AR Integration */}
            <div className="feature-item feature-item--gradient">
              <div className="feature-item__header">
                <div className="feature-item__icon">
                  <span className="icon-xr">🥽</span>
                </div>
                <div className="feature-item__badge">XR/AR</div>
              </div>
              <h3 className="feature-item__title">XR & AR Experience</h3>
              <p className="feature-item__description">
                Experience your models in virtual and augmented reality. 
                View your creations in real 3D space.
              </p>
              <div className="feature-item__details">
                <div className="feature-detail">
                  <span>Immersive experience</span>
                </div>
                <div className="feature-detail">
                  <span>Mobile AR ready</span>
                </div>
                <div className="feature-detail">
                  <span>Virtual showcase</span>
                </div>
              </div>
            </div>

            {/* Feature 5: Team Collaboration */}
            <div className="feature-item feature-item--team">
              <div className="feature-item__header">
                <div className="feature-item__icon">
                  <span className="icon-team">👥</span>
                </div>
                <div className="feature-item__badge">Collaboration</div>
              </div>
              <h3 className="feature-item__title">Team Collaboration</h3>
              <p className="feature-item__description">
                Work together in real-time, share projects and get feedback. 
                Version management and automatic sync.
              </p>
              <div className="feature-item__details">
                <div className="feature-detail">
                  <span>Real-time sync</span>
                </div>
                <div className="feature-detail">
                  <span>Live comments</span>
                </div>
                <div className="feature-detail">
                  <span>Project management</span>
                </div>
              </div>
            </div>

            {/* Feature 6: Learning Path */}
            <div className="feature-item feature-item--learning">
              <div className="feature-item__header">
                <div className="feature-item__icon">
                  <span className="icon-learning">📚</span>
                </div>
                <div className="feature-item__badge">Learning</div>
              </div>
              <h3 className="feature-item__title">Structured Learning</h3>
              <p className="feature-item__description">
                Systematic learning path from basic to advanced. 
                Practical exercises, real projects and certificates.
              </p>
              <div className="feature-item__details">
                <div className="feature-detail">
                  <span>Certified courses</span>
                </div>
                <div className="feature-detail">
                  <span>Achievement system</span>
                </div>
                <div className="feature-detail">
                  <span>Expert mentors</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Advanced Features Section */}
      <section className="advanced-features">
        <div className="advanced-features__container">
          <h2 className="section-title">Advanced Features</h2>
          <p className="section-subtitle">
            Professional tools for experienced users
          </p>
          
          <div className="advanced-grid">
            <div className="advanced-item">
              <div className="advanced-item__icon">⚙️</div>
              <h4>Custom Scripting</h4>
              <p>Write custom scripts with JavaScript/TypeScript</p>
            </div>
            <div className="advanced-item">
              <div className="advanced-item__icon">🔌</div>
              <h4>Plugin System</h4>
              <p>Extend functionality with plugin system</p>
            </div>
            <div className="advanced-item">
              <div className="advanced-item__icon">☁️</div>
              <h4>Cloud Rendering</h4>
              <p>High-quality rendering on the cloud</p>
            </div>
            <div className="advanced-item">
              <div className="advanced-item__icon">🔗</div>
              <h4>API Integration</h4>
              <p>Integrate with external services</p>
            </div>
            <div className="advanced-item">
              <div className="advanced-item__icon">📊</div>
              <h4>Analytics Dashboard</h4>
              <p>Track performance and statistics</p>
            </div>
            <div className="advanced-item">
              <div className="advanced-item__icon">🛡️</div>
              <h4>Enterprise Security</h4>
              <p>Enterprise-grade security</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="features-cta">
        <div className="features-cta__container">
          <div className="cta-content">
            <h2>Ready to explore the power of DTL?</h2>
            <p>
              Start your creative journey today. 
              Free for all basic features.
            </p>
            <div className="cta-buttons">
              <button className="btn btn--primary btn--large">
                Start Free
              </button>
              <button className="btn btn--ghost btn--large">
                Contact Sales
              </button>
            </div>
          </div>
          <div className="cta-visual">
            <div className="cta-circle cta-circle--1"></div>
            <div className="cta-circle cta-circle--2"></div>
            <div className="cta-circle cta-circle--3"></div>
          </div>
        </div>
      </section>
    </div>
  );
}