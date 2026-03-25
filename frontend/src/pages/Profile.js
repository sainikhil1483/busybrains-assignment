import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
  const { user, isAdmin } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  // Profile form
  const [profileForm, setProfileForm] = useState({ fullName: '', phoneNumber: '', profilePicture: '' });
  const [profileSaving, setProfileSaving] = useState(false);

  // Password form
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    profileAPI.get()
      .then(res => {
        setProfile(res.data);
        setProfileForm({
          fullName: res.data.fullName || '',
          phoneNumber: res.data.phoneNumber || '',
          profilePicture: res.data.profilePicture || '',
        });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const res = await profileAPI.update(profileForm);
      setProfile(res.data);
      toast.success('Profile updated! ✅');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords don't match.");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    setPasswordSaving(true);
    try {
      await profileAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password';
      setPasswordError(msg);
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className="profile-page">
      <div className="container">
        {/* Profile Header */}
        <div className="profile-header card">
          <div className="profile-avatar-lg">
            {profile?.profilePicture
              ? <img src={profile.profilePicture} alt="avatar" />
              : <span>{(profile?.username || 'U')[0].toUpperCase()}</span>
            }
          </div>
          <div className="profile-info">
            <div className="profile-name-row">
              <h2>{profile?.fullName || profile?.username}</h2>
              <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-user'}`}>
                {isAdmin ? 'Admin' : 'User'}
              </span>
              {profile?.provider && (
                <span className="badge" style={{ background: 'rgba(66,133,244,0.15)', color: '#4285f4' }}>
                  Google SSO
                </span>
              )}
            </div>
            <p className="profile-username">@{profile?.username}</p>
            <p className="profile-email">{profile?.email}</p>
            {profile?.createdAt && (
              <p className="profile-joined">
                Member since {new Date(profile.createdAt).toLocaleDateString('en-IN', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button className={`tab-btn ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>
            Edit Profile
          </button>
          {!profile?.provider && (
            <button className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`} onClick={() => setActiveTab('password')}>
              Change Password
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="profile-content card">
          {activeTab === 'info' && (
            <form onSubmit={handleProfileSave}>
              <h3 className="section-title">Personal Information</h3>
              <div className="profile-form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    value={profileForm.fullName}
                    onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    placeholder="Your full name"
                  />
                </div>
                <div className="form-group">
                  <label>Username</label>
                  <input value={profile?.username || ''} disabled className="disabled-input" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input value={profile?.email || ''} disabled className="disabled-input" />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    value={profileForm.phoneNumber}
                    onChange={e => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Profile Picture URL</label>
                <input
                  value={profileForm.profilePicture}
                  onChange={e => setProfileForm({ ...profileForm, profilePicture: e.target.value })}
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={profileSaving}>
                  {profileSaving ? <><span className="spinner-sm" /> Saving…</> : 'Save Changes'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSave}>
              <h3 className="section-title">Change Password</h3>
              <div className="password-form">
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="Min. 6 characters"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Repeat new password"
                    required
                  />
                </div>
              </div>
              {passwordError && (
                <div className="auth-error" style={{ marginBottom: 16 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {passwordError}
                </div>
              )}
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={passwordSaving}>
                  {passwordSaving ? <><span className="spinner-sm" /> Changing…</> : 'Change Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
