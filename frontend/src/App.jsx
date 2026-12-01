import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Music from './pages/Music';
import Journal from './pages/Journal';
import Goals from './pages/Goals';
import Wellness from './pages/Wellness';
import Profile from './pages/Profile';
import { Menu, Loader2, Flame } from './components/Icons';
import './App.css';

// Global speech management
const stopAllSpeech = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

const PAGE_META = {
  '/': { title: 'Dashboard', subtitle: 'Overview of your emotional well-being' },
  '/chat': { title: 'AI Assistant', subtitle: 'Supportive conversations and sentiment insights' },
  '/music': { title: 'Music Therapy', subtitle: 'Curated tracks matched to your current mood' },
  '/journal': { title: 'My Journal', subtitle: 'Private reflections and daily check-ins' },
  '/goals': { title: 'Goal Tracker', subtitle: 'Build steady habits and track milestones' },
  '/wellness': { title: 'Wellness Sanctuary', subtitle: 'Guided breathing, mindfulness, and crisis support' },
  '/profile': { title: 'Profile & Settings', subtitle: 'Manage account details, preferences, and privacy' },
};

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('sentibot_sidebar_collapsed') === 'true';
  });
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('sentibot_theme') || 'Blue (Default)';
  });
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sentibot_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('sentibot_sidebar_collapsed', String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  useEffect(() => {
    const savedUser = localStorage.getItem('sentibot_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        if (parsed.theme) {
          setTheme(parsed.theme);
        }
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('sentibot_user');
      }
    }
    setLoading(false);

    const handleBeforeUnload = () => stopAllSpeech();
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAllSpeech();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('sentibot_user', JSON.stringify(userData));
    if (userData.theme) {
      setTheme(userData.theme);
    }
  };

  const handleLogout = () => {
    stopAllSpeech();
    setUser(null);
    localStorage.removeItem('sentibot_user');
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    if (user) {
      const updatedUser = { ...user, theme: newTheme };
      setUser(updatedUser);
      localStorage.setItem('sentibot_user', JSON.stringify(updatedUser));
    }
  };

  const currentMeta = PAGE_META[location.pathname] || {
    title: 'SentiBot',
    subtitle: 'AI Wellness Platform',
  };

  if (loading) {
    return (
      <div className="app-loading-screen">
        <Loader2 size={24} className="app-loading-spinner" />
        <span>Loading SentiBot Workspace...</span>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className={`app ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        user={user}
        onLogout={handleLogout}
      />

      <div className="main-content">
        <header className="header">
          <div className="header-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="header-title-group">
              <h1>{currentMeta.title}</h1>
              <p className="header-subtitle">{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="header-right">
            {user?.streak ? (
              <div className="header-streak-pill" title="Current daily login streak">
                <Flame size={15} />
                <span>{user.streak} day streak</span>
              </div>
            ) : null}
          </div>
        </header>

        <main className="content">
          <div className="content-container">
            <Routes>
              <Route path="/" element={<Dashboard user={user} />} />
              <Route path="/chat" element={<Chat user={user} />} />
              <Route path="/music" element={<Music />} />
              <Route path="/journal" element={<Journal user={user} />} />
              <Route path="/goals" element={<Goals user={user} />} />
              <Route path="/wellness" element={<Wellness />} />
              <Route
                path="/profile"
                element={
                  <Profile
                    user={user}
                    currentTheme={theme}
                    onThemeChange={handleThemeChange}
                    onLogout={handleLogout}
                  />
                }
              />
            </Routes>
          </div>

          {location.pathname !== '/chat' && (
            <footer className="app-footer">
              <span>SentiBot AI Wellness Platform</span>
              <span className="footer-sep" aria-hidden="true">·</span>
              <span>Private &amp; Secure Workspace</span>
            </footer>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
