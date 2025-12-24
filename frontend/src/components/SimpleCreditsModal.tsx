// SimpleCreditsModal.tsx - Modal đơn giản để nạp xu
import { useRef, useEffect, useState } from "react";
import { useUpgrade } from "../context/UpgradeContext";
import { CreditsService } from "../services/CreditsService";
import "./upgrade.css";

export default function SimpleCreditsModal() {
  const { open, closeModal } = useUpgrade();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [creditsAmount, setCreditsAmount] = useState<number>(100);
  const [loading, setLoading] = useState(false);

  // Click outside to close
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!open) return;
      if (panelRef.current && !panelRef.current.contains(t)) closeModal();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open, closeModal]);

  // Handle credits purchase
  const handlePurchase = async () => {
    if (creditsAmount <= 0) {
      alert('Please enter a valid amount of credits');
      return;
    }

    try {
      setLoading(true);
      
      // Tự động cộng xu (demo mode - trong thực tế cần payment gateway)
      await CreditsService.addCredits(
        creditsAmount, 
        `Direct credit purchase: ${creditsAmount} credits`
      );

      // Trigger credits update event
      window.dispatchEvent(new Event('creditsUpdated'));
      
      alert(`Successfully added ${creditsAmount} credits to your account!`);
      closeModal();
      setCreditsAmount(100);
    } catch (error) {
      console.error('Error purchasing credits:', error);
      alert('Failed to purchase credits. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Preset amounts
  const presetAmounts = [50, 100, 250, 500, 1000];

  if (!open) return null;

  return (
    <div className="upg-overlay">
      <div className="upg-wrap">
        <div className="upg-panel simple-credits-modal" ref={panelRef}>
          <div className="upg-header">
            <h3>🪙 Buy Credits</h3>
            <button className="x-btn" onClick={closeModal}>
              ✕
            </button>
          </div>

          <div className="upg-body">
            <div className="credits-info">
              <h3>Add Credits to Your Account</h3>
              <p>Credits are used to power our AI services:</p>
              <div className="service-costs">
                <div className="cost-item">
                  <span className="service-name">Groq Chat Bot</span>
                  <span className="service-cost">5 credits per use</span>
                </div>
                <div className="cost-item">
                  <span className="service-name">Meshy AI 3D Generation</span>
                  <span className="service-cost">10 credits per use</span>
                </div>
              </div>
            </div>

            <div className="credits-input-section">
              <label htmlFor="credits-amount">Enter Credits Amount:</label>
              <div className="credits-input-container">
                <input
                  id="credits-amount"
                  type="number"
                  min="1"
                  max="10000"
                  value={creditsAmount}
                  onChange={(e) => setCreditsAmount(parseInt(e.target.value) || 0)}
                  className="credits-input"
                  placeholder="Enter amount..."
                />
                <span className="credits-unit">Credits</span>
              </div>
            </div>

            <div className="preset-amounts">
              <label>Quick Select:</label>
              <div className="preset-buttons">
                {presetAmounts.map((amount) => (
                  <button
                    key={amount}
                    className={`preset-btn ${creditsAmount === amount ? 'active' : ''}`}
                    onClick={() => setCreditsAmount(amount)}
                  >
                    {amount}
                  </button>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              <button 
                className="btn-secondary" 
                onClick={closeModal}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handlePurchase}
                disabled={loading || creditsAmount <= 0}
              >
                {loading ? 'Adding Credits...' : `Add ${creditsAmount} Credits`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}