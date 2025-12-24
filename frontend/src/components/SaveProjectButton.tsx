// SaveProjectButton.tsx - Button and modal to save 3D project
import React, { useState } from "react";

type SaveProjectButtonProps = {
  onSave: (projectName: string) => Promise<void>;
  saving?: boolean;
  currentProjectName?: string;
};

export default function SaveProjectButton({
  onSave,
  saving = false,
  currentProjectName = "",
}: SaveProjectButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [projectName, setProjectName] = useState(currentProjectName);

  const handleSave = async () => {
    if (!projectName.trim()) {
      alert("Please enter a project name");
      return;
    }

    try {
      await onSave(projectName.trim());
      setShowModal(false);
      alert("Project saved successfully!");
    } catch (error: any) {
      alert(`Failed to save: ${error?.message || error}`);
    }
  };

  return (
    <>
      <button
        onClick={() => {
          setProjectName(currentProjectName);
          setShowModal(true);
        }}
        disabled={saving}
        style={{
          backgroundColor: "#222",
          color: "#95ed1b",
          border: "1px solid #95ed1b",
          borderRadius: 6,
          padding: "10px 12px",
          cursor: saving ? "not-allowed" : "pointer",
          fontSize: 16,
          opacity: saving ? 0.6 : 1,
        }}
      >
        {saving ? "Saving..." : " Save Project"}
      </button>

      {/* Modal */}
      {showModal && (
        <>
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              zIndex: 9998,
            }}
            onClick={() => setShowModal(false)}
          />
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background: "#1a1a1a",
              padding: 24,
              borderRadius: 12,
              border: "1px solid #FFD700",
              zIndex: 9999,
              minWidth: 400,
            }}
          >
            <h3 style={{ margin: "0 0 16px", color: "#95ed1b" }}>
              Save Project
            </h3>

            <label
              style={{
                display: "block",
                marginBottom: 8,
                color: "#95ed1b",
                fontSize: 14,
              }}
            >
              Project Name
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Enter project name..."
              autoFocus
              style={{
                width: "100%",
                padding: "10px 12px",
                background: "#0d0d0d",
                border: "1px solid #333",
                borderRadius: 6,
                color: "#95ed1b",
                fontSize: 16,
                marginBottom: 16,
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") setShowModal(false);
              }}
            />

            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                style={{
                  padding: "10px 20px",
                  background: "transparent",
                  border: "1px solid #666",
                  borderRadius: 6,
                  color: "#aaa",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  padding: "10px 20px",
                  background: "#FFD700",
                  border: "none",
                  borderRadius: 6,
                  color: "#000",
                  fontWeight: 600,
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
