import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./profile.css";

export default function Profile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  
  // Form fields
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        alert("Please sign in first");
        return;
      }

      setUser(user);
      
      // Load profile from user_metadata or database
      const metadata = user.user_metadata || {};
      setDisplayName(metadata.full_name || metadata.name || user.email?.split('@')[0] || "");
      setAvatarUrl(metadata.avatar_url || metadata.picture || "");
      setBio(metadata.bio || "");
      
    } catch (error: any) {
      console.error("Error loading profile:", error);
      alert("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: displayName,
          avatar_url: avatarUrl,
          bio: bio,
        }
      });

      if (error) throw error;
      
      alert("Profile updated successfully!");
      await loadProfile(); // Reload to confirm
      
    } catch (error: any) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <p>Please sign in to view your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <h1>My Profile</h1>
        
        <div className="profile-header">
          <div className="avatar-section">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="profile-avatar" />
            ) : (
              <div className="profile-avatar-placeholder">
                {displayName[0]?.toUpperCase() || "U"}
              </div>
            )}
          </div>
          
          <div className="profile-info">
            <h2>{displayName || "User"}</h2>
            <p className="email">{user.email}</p>
          </div>
        </div>

        <div className="profile-form">
          <div className="form-group">
            <label htmlFor="displayName">Display Name</label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="avatarUrl">Avatar URL</label>
            <input
              id="avatarUrl"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
            />
            <small>Enter a URL to your profile picture</small>
          </div>

          <div className="form-group">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
            />
          </div>

          <div className="form-group">
            <label>Email (read-only)</label>
            <input
              type="email"
              value={user.email}
              disabled
              className="readonly"
            />
          </div>

          <div className="form-actions">
            <button 
              className="btn-save" 
              onClick={saveProfile}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
