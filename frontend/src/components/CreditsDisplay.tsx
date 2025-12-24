// CreditsDisplay.tsx - Component hiển thị số xu của user
import React, { useState, useEffect } from 'react';
import { CreditsService } from '../services/CreditsService';
import './CreditsDisplay.css';

export default function CreditsDisplay() {
  const [credits, setCredits] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const loadCredits = async () => {
    try {
      const userCredits = await CreditsService.getCurrentUserCredits();
      setCredits(userCredits);
    } catch (error) {
      console.error('Error loading credits:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCredits();
    
    // Refresh credits every 30 seconds
    const interval = setInterval(loadCredits, 30000);
    return () => clearInterval(interval);
  }, []);

  // Listen for credit updates from other components
  useEffect(() => {
    const handleCreditsUpdate = () => {
      loadCredits();
    };

    window.addEventListener('creditsUpdated', handleCreditsUpdate);
    return () => window.removeEventListener('creditsUpdated', handleCreditsUpdate);
  }, []);

  if (loading) {
    return (
      <div className="credits-display loading">
        <span className="credits-icon">🪙</span>
        <span className="credits-text">...</span>
      </div>
    );
  }

  return (
    <div className={`credits-display ${credits <= 10 ? 'low-credits' : ''}`}>
      <span className="credits-icon">🪙</span>
      <span className="credits-amount">{credits.toLocaleString()}</span>
      <span className="credits-label">Credits</span>
    </div>
  );
}