import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BrainCircuit,
  LayoutDashboard,
  MessageSquare,
  Music2,
  BookOpen,
  Target,
  HeartPulse,
  UserRound,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from './Icons';
import './Sidebar.css';

const Sidebar = ({
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed,
  user,
  onLogout,
}) => {
  const location = useLocation();

  const mainNavItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/chat', icon: MessageSquare, label: 'AI Assistant' },
    { path: '/music', icon: Music2, label: 'Music Therapy' },
    { path: '/journal', icon: BookOpen, label: 'My Journal' },
    { path: '/goals', icon: Target, label: 'Goal Tracker' },
    { path: '/wellness', icon: HeartPulse, label: 'Wellness Sanctuary' },
  ];

  const preferenceNavItems = [
    { path: '/profile', icon: UserRound, label: 'Profile', matchExact: true },
    { path: '/profile?section=preferences', icon: Settings, label: 'Settings', matchQuery: '?section=preferences' },
  ];

  const isNavItemActive = (item) => {
    if (item.matchQuery) {
      return location.pathname === '/profile' && location.search === item.matchQuery;
    }
    if (item.matchExact) {
      return location.pathname === item.path && !location.search;
    }
    return location.pathname === item.path;
  };

  const userInitial = (user?.username || 'U').charAt(0).toUpperCase();

  return (
    <>
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${sidebarOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}
        aria-label="Primary Navigation"
      >
        <div className="sidebar-header">
          <Link
            to="/"
            className="sidebar-brand"
            onClick={() => setSidebarOpen(false)}
            title="SentiBot — AI Wellness Platform"
          >
            <div className="sidebar-brand-icon">
              <BrainCircuit size={20} />
            </div>
            {!collapsed && (
              <div className="sidebar-brand-text">
                <span className="sidebar-brand-name">SentiBot</span>
                <span className="sidebar-brand-subtitle">AI Wellness Platform</span>
              </div>
            )}
          </Link>

          <button
            type="button"
            className="collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>

          <button
            type="button"
            className="close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-scroll">
          <div className="nav-section">
            {!collapsed && <div className="nav-section-title">Workspace</div>}
            <nav className="sidebar-nav">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(item);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`nav-item ${active ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                    title={collapsed ? item.label : undefined}
                    data-tooltip={collapsed ? item.label : undefined}
                  >
                    <span className="nav-icon">
                      <Icon size={18} />
                    </span>
                    {!collapsed && <span className="nav-label">{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="nav-section">
            {!collapsed && <div className="nav-section-title">Preferences</div>}
            <nav className="sidebar-nav">
              {preferenceNavItems.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(item);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`nav-item ${active ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                    title={collapsed ? item.label : undefined}
                    data-tooltip={collapsed ? item.label : undefined}
                  >
                    <span className="nav-icon">
                      <Icon size={18} />
                    </span>
                    {!collapsed && <span className="nav-label">{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="user-info" title={collapsed ? user?.username || 'User' : undefined}>
            <div className="user-avatar" aria-hidden="true">
              {userInitial}
            </div>
            {!collapsed && (
              <div className="user-details">
                <p className="user-name">{user?.username || 'User'}</p>
                <p className="user-status">
                  <span className="user-status-dot" aria-hidden="true"></span>
                  Active session
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            className="logout-btn"
            onClick={onLogout}
            title={collapsed ? 'Sign out' : undefined}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
