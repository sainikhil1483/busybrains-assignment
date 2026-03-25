import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';
import toast from 'react-hot-toast';

/**
 * Handles the OAuth2 redirect from the backend after Google SSO login.
 * Extracts the JWT token from the URL, fetches user profile, and stores auth state.
 */
const OAuth2Redirect = () => {
  const [searchParams] = useSearchParams();
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      toast.error('OAuth2 login failed. No token received.');
      navigate('/login');
      return;
    }

    // Temporarily store the token so the profile API call has auth
    localStorage.setItem('token', token);

    profileAPI.get()
      .then(res => {
        const profile = res.data;
        const userData = {
          id: profile.id,
          username: profile.username,
          email: profile.email,
          role: profile.role,
          fullName: profile.fullName,
          profilePicture: profile.profilePicture,
        };
        loginWithToken(token, userData);
        toast.success(`Welcome, ${profile.fullName || profile.username}! 🎉`);
        navigate('/dashboard');
      })
      .catch(() => {
        localStorage.removeItem('token');
        toast.error('Failed to load user profile after login.');
        navigate('/login');
      });
  }, [searchParams, loginWithToken, navigate]);

  return (
    <div className="page-loading">
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>Completing sign in…</p>
      </div>
    </div>
  );
};

export default OAuth2Redirect;
