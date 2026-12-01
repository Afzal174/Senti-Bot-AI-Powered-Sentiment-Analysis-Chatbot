import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import NotificationPermission from '../components/NotificationPermission';
import {
  UserRound,
  Shield,
  SlidersHorizontal,
  Download,
  AlertTriangle,
  Save,
  Loader2,
  CheckCircle2,
  Info,
  X,
} from '../components/Icons';
import './Profile.css';

const Profile = ({ user, currentTheme, onThemeChange, onLogout }) => {
  const location = useLocation();
  const preferencesRef = useRef(null);

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    emergencyEmail: '',
    emergencyPhone: '',
    theme: currentTheme || 'Blue (Default)',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [statusFeedback, setStatusFeedback] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    if (user?.username) {
      loadProfileData();
    }
  }, [user]);

  useEffect(() => {
    if (location.search === '?section=preferences' && preferencesRef.current && !loading) {
      preferencesRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [location.search, loading]);

  const loadProfileData = async () => {
    try {
      const response = await axios.get('/api/profile', {
        params: { username: user.username },
      });

      if (response.data.success) {
        const loadedTheme = response.data.theme || currentTheme || 'Blue (Default)';
        setProfile({
          name: user.username || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
          emergencyEmail: response.data.emergency_email || '',
          emergencyPhone: response.data.emergency_phone || '',
          theme: loadedTheme,
        });
        if (onThemeChange && loadedTheme) {
          onThemeChange(loadedTheme);
        }
      } else {
        setProfile({
          name: user.username || '',
          email: user.email || '',
          phone: user.phone || '',
          emergencyEmail: user.emergencyEmail || '',
          emergencyPhone: user.emergencyPhone || '',
          theme: user.theme || currentTheme || 'Blue (Default)',
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setProfile({
        name: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        emergencyEmail: user.emergencyEmail || '',
        emergencyPhone: user.emergencyPhone || '',
        theme: user.theme || currentTheme || 'Blue (Default)',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.username) return;

    setSaving(true);
    setStatusFeedback(null);
    try {
      const response = await axios.put('/api/profile', {
        username: user.username,
        email: profile.email,
        phone: profile.phone,
        emergency_email: profile.emergencyEmail,
        emergency_phone: profile.emergencyPhone,
        theme: profile.theme,
      });

      if (response.data.success) {
        if (onThemeChange) {
          onThemeChange(profile.theme);
        }
        const saved = localStorage.getItem('sentibot_user');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            localStorage.setItem(
              'sentibot_user',
              JSON.stringify({
                ...parsed,
                emergencyEmail: profile.emergencyEmail,
                emergencyPhone: profile.emergencyPhone,
                theme: profile.theme,
              })
            );
          } catch (_) {
            // ignore storage parse issue
          }
        }
        setStatusFeedback({ type: 'success', text: 'Profile and preferences saved.' });
      } else {
        setStatusFeedback({ type: 'error', text: 'Failed to update profile.' });
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setStatusFeedback({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    if (field === 'theme' && onThemeChange) {
      onThemeChange(value);
    }
  };

  const exportData = async () => {
    if (!user?.username) return;
    setExporting(true);
    setStatusFeedback(null);

    try {
      const [profileRes, journalRes, goalsRes, chatsRes] = await Promise.allSettled([
        axios.get('/api/profile', { params: { username: user.username } }),
        axios.get('/api/journal', { params: { username: user.username } }),
        axios.get('/api/goals', { params: { username: user.username } }),
        axios.get('/api/chat_sessions', { params: { username: user.username } }),
      ]);

      const exportPayload = {
        exportedAt: new Date().toISOString(),
        username: user.username,
        profile: profileRes.status === 'fulfilled' ? profileRes.value.data : {},
        journalEntries: journalRes.status === 'fulfilled' ? journalRes.value.data?.entries || [] : [],
        goals: goalsRes.status === 'fulfilled' ? goalsRes.value.data?.goals || [] : [],
        chatSessions: chatsRes.status === 'fulfilled' ? chatsRes.value.data?.sessions || [] : [],
      };

      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sentibot-export-${user.username}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatusFeedback({ type: 'success', text: 'Personal data exported as JSON.' });
    } catch (err) {
      console.error('Error exporting data:', err);
      setStatusFeedback({ type: 'error', text: 'Unable to export data.' });
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDeleteSessionData = async () => {
    if (deleteConfirmText !== user?.username) return;
    try {
      const sessionId = localStorage.getItem('sentibot_session_id');
      if (sessionId) {
        await axios.post('/api/clear', { session_id: sessionId, username: user.username });
      }
      localStorage.removeItem('sentibot_session_id');
      setShowDeleteModal(false);
      setDeleteConfirmText('');
      if (onLogout) {
        onLogout();
      }
    } catch (err) {
      console.error('Error clearing account session data:', err);
      setStatusFeedback({ type: 'error', text: 'Failed to clear session data.' });
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="page-loading-state">
          <Loader2 size={24} className="app-loading-spinner" />
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  const userInitial = (profile.name || user?.username || 'U').charAt(0).toUpperCase();
  const isSettingsHighlighted = location.search === '?section=preferences';

  return (
    <div className="profile-page">
      <section className="saas-hero profile-hero-card">
        <div className="saas-hero-left">
          <div className="profile-avatar-large" aria-hidden="true">
            {userInitial}
          </div>
          <div className="saas-hero-text">
            <h2>{profile.name || user?.username}</h2>
            <p>Manage personal details, crisis contacts, theme preferences, and data privacy.</p>
          </div>
        </div>
      </section>

      {statusFeedback && (
        <div
          className={`profile-feedback-banner ${statusFeedback.type}`}
          role={statusFeedback.type === 'error' ? 'alert' : 'status'}
        >
          {statusFeedback.type === 'success' ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertTriangle size={16} />
          )}
          <span>{statusFeedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="profile-main">
          <section className="profile-section" aria-label="Personal Information">
            <div className="profile-section-header">
              <div className="profile-section-icon">
                <UserRound size={18} />
              </div>
              <h3>Personal Information</h3>
            </div>
            <div className="profile-form">
              <div className="profile-form-group">
                <label className="profile-label" htmlFor="profile-username">
                  Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  className="profile-input"
                  value={profile.name}
                  disabled
                />
              </div>
              <div className="profile-form-group">
                <label className="profile-label" htmlFor="profile-email">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="profile-input"
                  value={profile.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="your.email@example.com"
                />
              </div>
              <div className="profile-form-group">
                <label className="profile-label" htmlFor="profile-phone">
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  className="profile-input"
                  value={profile.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>
          </section>

          <section className="profile-section" aria-label="Emergency Contacts">
            <div className="profile-section-header">
              <div className="profile-section-icon profile-icon-danger">
                <AlertTriangle size={18} />
              </div>
              <h3>Emergency Contacts</h3>
            </div>
            <div className="profile-form">
              <div className="profile-form-group">
                <label className="profile-label" htmlFor="profile-emergency-email">
                  Emergency Email
                </label>
                <input
                  id="profile-emergency-email"
                  type="email"
                  className="profile-input"
                  value={profile.emergencyEmail}
                  onChange={(e) => handleChange('emergencyEmail', e.target.value)}
                  placeholder="emergency@example.com"
                />
              </div>
              <div className="profile-form-group">
                <label className="profile-label" htmlFor="profile-emergency-phone">
                  Emergency Phone
                </label>
                <input
                  id="profile-emergency-phone"
                  type="tel"
                  className="profile-input"
                  value={profile.emergencyPhone}
                  onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                  placeholder="+1 (555) 987-6543"
                />
              </div>
              <p className="profile-help">
                <Info size={14} />
                <span>These contacts may be notified if crisis language is detected in chat.</span>
              </p>
            </div>
          </section>

          <section
            ref={preferencesRef}
            className={`profile-section ${isSettingsHighlighted ? 'section-highlighted' : ''}`}
            aria-label="Preferences and Settings"
          >
            <div className="profile-section-header">
              <div className="profile-section-icon">
                <SlidersHorizontal size={18} />
              </div>
              <h3>Preferences &amp; Settings</h3>
            </div>
            <div className="profile-form">
              <div className="profile-form-group">
                <label className="profile-label" htmlFor="profile-theme">
                  Interface Theme
                </label>
                <select
                  id="profile-theme"
                  className="profile-select"
                  value={profile.theme}
                  onChange={(e) => handleChange('theme', e.target.value)}
                >
                  <option value="Blue (Default)">Indigo Dark (Default)</option>
                  <option value="Dark">Obsidian Dark</option>
                  <option value="Light">Clean Light</option>
                  <option value="Green">Emerald Dark</option>
                </select>
              </div>
              <div className="profile-checkbox-group">
                <input
                  type="checkbox"
                  className="profile-checkbox"
                  id="notifications"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                />
                <label htmlFor="notifications" className="profile-checkbox-label">
                  Enable in-app wellness reminders
                </label>
              </div>
              {notifications && <NotificationPermission username={user?.username} />}
            </div>
          </section>

          <section className="profile-section" aria-label="Data and Privacy">
            <div className="profile-section-header">
              <div className="profile-section-icon">
                <Shield size={18} />
              </div>
              <h3>Data &amp; Privacy</h3>
            </div>
            <div className="profile-data-actions">
              <button
                type="button"
                className="profile-export-btn"
                onClick={exportData}
                disabled={exporting}
              >
                {exporting ? <Loader2 size={15} /> : <Download size={15} />}
                <span>{exporting ? 'Preparing Export...' : 'Export My Data (JSON)'}</span>
              </button>
              <p className="profile-help">
                <Info size={14} />
                <span>Download a copy of your profile, journal entries, goals, and chat sessions.</span>
              </p>
            </div>
            <div className="danger-zone">
              <h4>Danger Zone</h4>
              <p>
                Clear your active workspace session or remove local session data. Full server-side
                database account removal requires administrator confirmation.
              </p>
              <button
                type="button"
                className="danger-btn"
                onClick={() => setShowDeleteModal(true)}
              >
                Clear Session &amp; Sign Out
              </button>
            </div>
          </section>

          <div className="profile-actions">
            <button type="button" className="btn-secondary" onClick={loadProfileData}>
              Reset Changes
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={15} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={15} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {showDeleteModal && (
        <div className="modal-overlay-modern" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content-modern" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-row">
                <AlertTriangle size={18} />
                <h3>Confirm Session Reset</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p className="confirm-modal-copy">
                This will clear your active conversation buffer and sign you out of this device.
                Type <strong>{user?.username}</strong> below to confirm.
              </p>
              <input
                type="text"
                className="modal-input"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder={`Type "${user?.username}" to confirm`}
                autoFocus
              />
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="modal-btn modal-btn-secondary"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText('');
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                disabled={deleteConfirmText !== user?.username}
                onClick={handleConfirmDeleteSessionData}
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
