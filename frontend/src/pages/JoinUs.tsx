import React, { useEffect, useState } from "react";
import "./joinus.css";

export default function JoinUs() {
  const [visibleTexts, setVisibleTexts] = useState<number[]>([]);

  const descriptions = [
    "Join our creative community",
    "Build amazing 3D projects together", 
    "Learn from industry experts",
    "Share your creations with the world",
    "Access exclusive resources and tools",
    "Connect with like-minded creators",
    "Participate in exciting challenges",
    "Get early access to new features"
  ];

  useEffect(() => {
    // Hiệu ứng text chạy từ dưới lên như after credit
    descriptions.forEach((_, index) => {
      setTimeout(() => {
        setVisibleTexts(prev => [...prev, index]);
      }, index * 800); // Mỗi text xuất hiện cách nhau 800ms
    });
  }, []);

  return (
    <div className="joinus-page">
      <div className="joinus-background">
        <div className="joinus-overlay"></div>
      </div>
      
      <div className="joinus-content">
        <div className="joinus-hero">
          <h1 className="joinus-title">
            <span className="gradient-text">Join Our Community</span>
          </h1>
          <p className="joinus-subtitle">
            Become part of the future of 3D creation and AI-powered design
          </p>
        </div>

        <div className="joinus-descriptions">
          {descriptions.map((text, index) => (
            <div
              key={index}
              className={`joinus-desc-item ${
                visibleTexts.includes(index) ? 'visible' : ''
              }`}
            >
              {text}
            </div>
          ))}
        </div>

        <div className="joinus-cta">
          <button className="btn btn--primary btn--large">
            Get Started Now
          </button>
          <button className="btn btn--ghost btn--large">
            Learn More
          </button>
        </div>
      </div>
    </div>
  );
}