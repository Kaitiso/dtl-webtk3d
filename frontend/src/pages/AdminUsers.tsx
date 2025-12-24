// AdminUsers.tsx - Trang quản lý người dùng cho admin
import React, { useState, useEffect } from 'react';
import { UserService, UserProfile } from '../services/UserService';
import './AdminUsers.css';

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [showBulkNotification, setShowBulkNotification] = useState(false);
  const [bulkNotificationData, setBulkNotificationData] = useState({
    title: '',
    message: '',
    type: 'info' as 'info' | 'success' | 'warning' | 'error'
  });

  // Load users
  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await UserService.getAllUsers(searchQuery);
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      alert('Failed to load user list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [searchQuery]);

  // Update user role
  const handleRoleChange = async (userId: string, newRole: 'user' | 'admin') => {
    try {
      console.log('🔄 Attempting to update role:', { userId, newRole });
      
      await UserService.updateUserRole(userId, newRole);
      
      console.log('✅ Role update successful, refreshing list...');
      await loadUsers(); // Refresh list
      
      alert(`Role updated successfully to ${newRole}!`);
    } catch (error) {
      console.error('❌ Error updating role:', error);
      
      // More specific error messages
      if (error instanceof Error) {
        if (error.message.includes('admin')) {
          alert('Error: Only admin users can update roles');
        } else if (error.message.includes('permission')) {
          alert('Error: Permission denied. Please check your admin privileges.');
        } else {
          alert(`Failed to update user role: ${error.message}`);
        }
      } else {
        alert('Failed to update user role. Please try again.');
      }
    }
  };

  // Send individual notification
  const handleSendNotification = async (userId: string) => {
    const title = prompt('Notification title:');
    if (!title) return;
    
    const message = prompt('Notification message:');
    if (!message) return;

    try {
      await UserService.createNotification({
        user_id: userId,
        title,
        message,
        type: 'info'
      });
      alert('Notification sent!');
    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Failed to send notification');
    }
  };

  // Send bulk notification
  const handleBulkNotification = async () => {
    if (selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }

    if (!bulkNotificationData.title || !bulkNotificationData.message) {
      alert('Please enter both title and message');
      return;
    }

    try {
      await UserService.sendBulkNotification({
        user_ids: selectedUsers,
        title: bulkNotificationData.title,
        message: bulkNotificationData.message,
        type: bulkNotificationData.type
      });
      
      alert(`Notification sent to ${selectedUsers.length} users!`);
      setSelectedUsers([]);
      setShowBulkNotification(false);
      setBulkNotificationData({ title: '', message: '', type: 'info' });
    } catch (error) {
      console.error('Error sending bulk notification:', error);
      alert('Failed to send bulk notification');
    }
  };

  // Toggle user selection
  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  // Select all users
  const selectAllUsers = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(u => u.id));
    }
  };

  // Sync users from auth
  const handleSyncUsers = async () => {
    try {
      setLoading(true);
      
      // Đảm bảo user hiện tại có profile
      await UserService.ensureCurrentUserProfile();
      
      // Sync users (phiên bản đơn giản)
      const result = await UserService.syncUsersFromAuth();
      
      // Refresh list
      await loadUsers();
      
      if (result.syncedCount > 0) {
        alert(`Successfully synced ${result.syncedCount} user(s)! Total profile users: ${result.totalProfileUsers}`);
      } else {
        alert(`All users are already synced. Total profile users: ${result.totalProfileUsers}`);
      }
    } catch (error) {
      console.error('Error syncing users:', error);
      alert('Failed to sync users. Please ensure you have admin permissions.');
    } finally {
      setLoading(false);
    }
  };

  // Get role badge color
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return '#ff6b6b';
      case 'user': return '#6bcf7f';
      default: return '#74c0fc';
    }
  };

  // Get role display name
  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrator';
      case 'user': return 'User';
      default: return role;
    }
  };

  return (
    <div className="admin-users">
      <div className="admin-users-header">
        <h1>User Management</h1>
        <div className="admin-users-stats">
          <div className="stat-card">
            <span className="stat-number">{users.length}</span>
            <span className="stat-label">Total Users</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{users.filter(u => u.role === 'admin').length}</span>
            <span className="stat-label">Admin</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{users.filter(u => u.role === 'user').length}</span>
            <span className="stat-label">Users</span>
          </div>
        </div>
      </div>

      <div className="admin-users-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by email or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="bulk-actions">
          <button 
            className="btn btn-secondary"
            onClick={handleSyncUsers}
            disabled={loading}
          >
            Sync Users from Auth
          </button>
          
          {selectedUsers.length > 0 && (
            <>
              <span className="selected-count">{selectedUsers.length} users selected</span>
              <button 
                className="btn btn-primary"
                onClick={() => setShowBulkNotification(true)}
              >
                Send Bulk Notification
              </button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <span>Loading users...</span>
        </div>
      ) : (
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === users.length && users.length > 0}
                    onChange={selectAllUsers}
                  />
                </th>
                <th>Email</th>
                <th>Name</th>
                <th>Role</th>
                <th>Credits</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => toggleUserSelection(user.id)}
                    />
                  </td>
                  <td className="user-email">{user.email}</td>
                  <td className="user-name">{user.full_name || 'Not updated'}</td>
                  <td>
                    <span 
                      className="role-badge"
                      style={{ backgroundColor: getRoleBadgeColor(user.role) }}
                    >
                      {getRoleDisplayName(user.role)}
                    </span>
                  </td>
                  <td className="user-credits">
                    <span className="credits-display">
                      🪙 {user.credits || 0}
                    </span>
                  </td>
                  <td className="user-date">
                    {new Date(user.created_at).toLocaleDateString('en-US')}
                  </td>
                  <td className="user-actions">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as any)}
                      className="role-select"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => handleSendNotification(user.id)}
                    >
                      Send Notification
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && (
            <div className="empty-state">
              <span>No users found</span>
            </div>
          )}
        </div>
      )}

      {/* Bulk Notification Modal */}
      {showBulkNotification && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Send Bulk Notification</h3>
              <button 
                className="modal-close"
                onClick={() => setShowBulkNotification(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>Send notification to {selectedUsers.length} selected users</p>
              
              <div className="form-group">
                <label>Notification type:</label>
                <select
                  value={bulkNotificationData.type}
                  onChange={(e) => setBulkNotificationData(prev => ({
                    ...prev,
                    type: e.target.value as any
                  }))}
                >
                  <option value="info">Information</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </select>
              </div>

              <div className="form-group">
                <label>Title:</label>
                <input
                  type="text"
                  value={bulkNotificationData.title}
                  onChange={(e) => setBulkNotificationData(prev => ({
                    ...prev,
                    title: e.target.value
                  }))}
                  placeholder="Enter notification title"
                />
              </div>

              <div className="form-group">
                <label>Message:</label>
                <textarea
                  value={bulkNotificationData.message}
                  onChange={(e) => setBulkNotificationData(prev => ({
                    ...prev,
                    message: e.target.value
                  }))}
                  placeholder="Enter notification message"
                  rows={4}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowBulkNotification(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleBulkNotification}
              >
                Send Notification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}