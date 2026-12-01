import React, { useState } from 'react';
import axios from 'axios';
import {
  BrainCircuit,
  MessageSquare,
  BookOpen,
  Music2,
  Target,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Shield,
} from '../components/Icons';
import './Login.css';

const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateEmail = (email) => {
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return gmailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (!isLogin && !validateEmail(formData.email)) {
      setError('Please use a valid Gmail address (e.g., yourname@gmail.com)');
      setLoading(false);
      return;
    }

    try {
      const endpoint = isLogin ? '/api/login' : '/api/signup';
      const response = await axios.post(endpoint, formData);

      if (response.data.success) {
        if (isLogin) {
          onLogin({
            username: response.data.username,
            streak: response.data.streak,
            theme: response.data.theme,
            emergencyEmail: response.data.emergency_email,
            emergencyPhone: response.data.emergency_phone,
          });
        } else {
          setSuccessMsg('Account created successfully. Please sign in.');
          setIsLogin(true);
          setFormData({
            username: formData.username,
            password: '',
            email: '',
            phone: '',
          });
        }
      } else {
        setError(response.data.error || 'An error occurred');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setError('');
    setSuccessMsg('');
    setShowPassword(false);
    setFormData({ username: '', password: '', email: '', phone: '' });
  };

  const toggleMode = () => {
    switchMode(!isLogin);
  };

  const features = [
    {
      icon: MessageSquare,
      title: 'AI Assistant',
      description: 'Empathetic, real-time emotional support and guided check-ins.',
    },
    {
      icon: BookOpen,
      title: 'Smart Journal',
      description: 'Structured daily reflections in a private workspace.',
    },
    {
      icon: Music2,
      title: 'Music Therapy',
      description: 'Curated tracks matched to your current emotional state.',
    },
    {
      icon: Target,
      title: 'Goal Tracker',
      description: 'Actionable wellness milestones with clear progress tracking.',
    },
  ];

  return (
    <div className="login-page">
      {/* Left Branding & Product Introduction */}
      <section className="login-showcase" aria-label="SentiBot overview">
        <div className="showcase-grid-bg" aria-hidden="true"></div>

        <header className="showcase-top">
          <div className="brand-lockup">
            <div className="brand-mark">
              <BrainCircuit size={20} />
            </div>
            <div className="brand-copy">
              <span className="brand-name">SentiBot</span>
              <span className="brand-subtitle">AI Wellness Platform</span>
            </div>
          </div>
          <span className="brand-pill">
            <Shield size={13} />
            <span>Private Workspace</span>
          </span>
        </header>

        <div className="showcase-body">
          <p className="showcase-eyebrow">EMOTIONAL INTELLIGENCE &amp; WELLNESS</p>
          <h1 className="showcase-title">
            A calm, structured workspace for your mental well-being.
          </h1>
          <p className="showcase-subtitle">
            Connect with an empathetic AI assistant, reflect in your private journal,
            track personal goals, and access guided wellness tools in one place.
          </p>

          <div className="showcase-features">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="showcase-feature-card">
                  <div className="showcase-feature-icon">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="showcase-footer">
          <span>SentiBot AI Wellness Platform</span>
          <span className="footer-dot" aria-hidden="true">·</span>
          <span>Always-on emotional support</span>
        </footer>
      </section>

      {/* Right Authentication Form */}
      <section className="login-auth-panel">
        <div className="login-container">
          <div className="login-header">
            <div className="mobile-brand">
              <div className="login-logo">
                <BrainCircuit size={18} />
              </div>
              <div className="mobile-brand-copy">
                <span className="mobile-brand-name">SentiBot</span>
                <span className="mobile-brand-subtitle">AI Wellness Platform</span>
              </div>
            </div>
            <h2>{isLogin ? 'Sign in to SentiBot' : 'Create your account'}</h2>
            <p>
              {isLogin
                ? 'Enter your credentials to access your wellness dashboard.'
                : 'Set up your personal account to get started.'}
            </p>
          </div>

          <div className="login-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`login-tab ${isLogin ? 'active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`login-tab ${!isLogin ? 'active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-form-group">
              <label className="login-label" htmlFor="auth-username">Username</label>
              <input
                id="auth-username"
                type="text"
                name="username"
                className="login-input"
                value={formData.username}
                onChange={handleChange}
                required
                autoComplete="username"
                placeholder="Enter your username"
              />
            </div>

            <div className="login-form-group">
              <label className="login-label" htmlFor="auth-password">Password</label>
              <div className="password-input-wrapper">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="login-input password-input"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="signup-extra-fields">
                <div className="login-form-group">
                  <label className="login-label" htmlFor="auth-email">Gmail Address</label>
                  <input
                    id="auth-email"
                    type="email"
                    name="email"
                    className="login-input"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    placeholder="yourname@gmail.com"
                  />
                </div>

                <div className="login-form-group">
                  <label className="login-label" htmlFor="auth-phone">Phone Number (Optional)</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    name="phone"
                    className="login-input"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>
            )}

            {successMsg && (
              <div className="login-success" role="status">
                <CheckCircle2 size={16} />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div className="login-error" role="alert">
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} />
                  <span>Please wait...</span>
                </>
              ) : (
                <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button type="button" className="login-toggle" onClick={toggleMode}>
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
