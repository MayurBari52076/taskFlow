import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { authService } from '../services/authService.js';
import AppearancePanel from '../components/layout/AppearancePanel.jsx';
import '../styles/settings.css';

export default function Settings() {
  const { user, setUser } = useAuth();
  const { mode, toggleTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [profileMsg, setProfileMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    setUploadingAvatar(true);
    try {
      const updated = await authService.uploadAvatar(file);
      setUser(updated);
      setAvatarPreview(updated.avatar);
    } catch (err) {
      // keep local preview even if upload failed; non-blocking
    }
    setUploadingAvatar(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const updated = await authService.updateProfile({ name });
      setUser(updated);
      setProfileMsg({ type: 'success', text: 'Profile updated' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    }
    setSavingProfile(false);
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMsg(null);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setPasswordMsg({ type: 'success', text: 'Password updated' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update password' });
    }
    setSavingPassword(false);
  };

  return (
    <div className="settings-page">
      <header className="page-head">
        <h1>Settings</h1>
      </header>

      <div className="settings-section">
        <h3>Profile</h3>
        <div className="settings-avatar-row">
          <img src={avatarPreview || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} alt={user?.name} />
          <div>
            <label htmlFor="avatarInput" className="btn-primary settings-avatar-btn">
              {uploadingAvatar ? 'Uploading...' : 'Change Photo'}
            </label>
            <input id="avatarInput" type="file" accept="image/*" onChange={handleAvatarChange} hidden />
          </div>
        </div>

        <form onSubmit={handleProfileSave}>
          <div className="settings-field">
            <label htmlFor="name">Username</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="settings-field">
            <label>Email</label>
            <input value={user?.email || ''} disabled aria-label="Email" />
          </div>
          <button className="btn-primary" type="submit" disabled={savingProfile}>
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
          {profileMsg && <p className={profileMsg.type === 'success' ? 'settings-success' : 'settings-error'}>{profileMsg.text}</p>}
        </form>
      </div>

      <div className="settings-section">
        <h3>Change Password</h3>
        <form onSubmit={handlePasswordSave}>
          <div className="settings-field">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="settings-field">
            <label htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              type="password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn-primary" type="submit" disabled={savingPassword}>
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
          {passwordMsg && <p className={passwordMsg.type === 'success' ? 'settings-success' : 'settings-error'}>{passwordMsg.text}</p>}
        </form>
      </div>

      <div className="settings-section">
        <h3>Appearance</h3>
        <div className="settings-toggle-row">
          <span className="settings-toggle-label">Dark Mode</span>
          <button
            className={`theme-switch ${mode === 'dark' ? 'on' : ''}`}
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            aria-pressed={mode === 'dark'}
            type="button"
          >
            <span className="knob" />
          </button>
        </div>
        <AppearancePanel />
      </div>
    </div>
  );
}
