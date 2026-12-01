import React, { useState, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  Activity,
  Target,
  BookOpen,
  Music2,
  HeartPulse,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Loader2,
  Clock,
} from '../components/Icons';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const [moodData, setMoodData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [stats, setStats] = useState({
    totalChats: 0,
    averageMood: null,
    goalsCompleted: 0,
    totalGoals: 0,
    journalEntries: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.username) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [moodRes, goalsRes, journalRes, chatRes] = await Promise.allSettled([
        axios.get('/api/mood_history', { params: { username: user.username } }),
        axios.get('/api/goals', { params: { username: user.username } }),
        axios.get('/api/journal', { params: { username: user.username } }),
        axios.get('/api/chat_sessions', { params: { username: user.username } }),
      ]);

      const moodHistory =
        moodRes.status === 'fulfilled' && moodRes.value.data?.success
          ? moodRes.value.data.mood_history || {}
          : {};

      const goals =
        goalsRes.status === 'fulfilled' && goalsRes.value.data?.success
          ? goalsRes.value.data.goals || []
          : [];

      const entries =
        journalRes.status === 'fulfilled' && journalRes.value.data?.success
          ? journalRes.value.data.entries || []
          : [];

      const sessions =
        chatRes.status === 'fulfilled' && chatRes.value.data?.success
          ? chatRes.value.data.sessions || []
          : [];

      const avgMood = processMoodData(moodHistory);
      const completedGoals = goals.filter((goal) => goal.status === 'Completed').length;

      setStats({
        totalChats: sessions.length,
        averageMood: avgMood,
        goalsCompleted: completedGoals,
        totalGoals: goals.length,
        journalEntries: entries.length,
      });

      buildWeeklyTrend(entries, sessions);
      buildRecentActivity(sessions, entries, goals);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processMoodData = (moodHistory) => {
    const moodColors = {
      Happy: '#10B981',
      Neutral: '#6366F1',
      Anxious: '#F59E0B',
      Sad: '#818CF8',
      Angry: '#EF4444',
    };

    const moodCounts = {};
    Object.keys(moodHistory).forEach((mood) => {
      if (moodHistory[mood] > 0) {
        moodCounts[mood] = moodHistory[mood];
      }
    });

    const total = Object.values(moodCounts).reduce((sum, count) => sum + count, 0);
    const pieData = Object.keys(moodCounts).map((mood) => ({
      name: mood,
      value: moodCounts[mood],
      color: moodColors[mood] || '#9CA3AF',
    }));

    setMoodData(pieData);

    if (total === 0) {
      return null;
    }

    const moodValues = { Happy: 9, Neutral: 6, Sad: 3, Anxious: 4, Angry: 2 };
    let weightedSum = 0;
    Object.keys(moodCounts).forEach((mood) => {
      const weight = moodValues[mood] ?? 5;
      weightedSum += weight * moodCounts[mood];
    });
    return Number((weightedSum / total).toFixed(1));
  };

  const buildWeeklyTrend = (entries, sessions) => {
    const today = new Date();
    const dayBuckets = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      dayBuckets.push({ iso, day: label, checkIns: 0 });
    }

    entries.forEach((entry) => {
      if (!entry.timestamp) return;
      const iso = entry.timestamp.split('T')[0];
      const bucket = dayBuckets.find((b) => b.iso === iso);
      if (bucket) {
        bucket.checkIns += 1;
      }
    });

    sessions.forEach((session) => {
      const match = session.id?.match(/(\d{13})/);
      if (match) {
        const iso = new Date(parseInt(match[1], 10)).toISOString().split('T')[0];
        const bucket = dayBuckets.find((b) => b.iso === iso);
        if (bucket) {
          bucket.checkIns += 1;
        }
      }
    });

    setWeeklyData(dayBuckets);
  };

  const buildRecentActivity = (sessions, entries, goals) => {
    const activities = [];

    sessions.slice(0, 2).forEach((session) => {
      activities.push({
        icon: MessageSquare,
        content: session.name || 'AI Assistant conversation',
        meta: 'Chat session',
        path: '/chat',
      });
    });

    entries.slice(0, 2).forEach((entry) => {
      const firstLine = (entry.content || '').split('\n\n')[0] || 'Journal reflection';
      const dateLabel = entry.timestamp
        ? new Date(entry.timestamp).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })
        : 'Journal entry';
      activities.push({
        icon: BookOpen,
        content: firstLine,
        meta: `Journal · ${dateLabel}`,
        path: '/journal',
      });
    });

    goals.slice(0, 2).forEach((goal) => {
      const title = (goal.content || '').split('\n')[0] || 'Wellness goal';
      activities.push({
        icon: Target,
        content: title,
        meta: `Goal · ${goal.status}`,
        path: '/goals',
      });
    });

    setRecentActivity(activities.slice(0, 5));
  };

  const quickActions = [
    { icon: MessageSquare, label: 'Start AI Conversation', desc: 'Talk with SentiBot', path: '/chat' },
    { icon: BookOpen, label: 'Write Journal Entry', desc: 'Log daily thoughts', path: '/journal' },
    { icon: Target, label: 'Set a Wellness Goal', desc: 'Track new milestones', path: '/goals' },
    { icon: HeartPulse, label: 'Wellness Sanctuary', desc: 'Breathing & meditation', path: '/wellness' },
    { icon: Music2, label: 'Music Therapy', desc: 'Match tracks to mood', path: '/music' },
  ];

  const hasWeeklyActivity = weeklyData.some((d) => d.checkIns > 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{payload[0].name}</p>
          <p className="tooltip-value">{payload[0].value} messages</p>
        </div>
      );
    }
    return null;
  };

  const CustomAreaTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          <p className="tooltip-value">
            {payload[0].value} {payload[0].value === 1 ? 'check-in' : 'check-ins'}
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="page-loading-state">
          <Loader2 size={24} className="app-loading-spinner" />
          <p>Loading your wellness dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <section className="saas-hero dashboard-welcome">
        <div className="saas-hero-left">
          <div className="saas-hero-icon">
            <BrainCircuit size={22} />
          </div>
          <div className="saas-hero-text">
            <h2>Welcome back, {user?.username || 'User'}</h2>
            <p>Track your emotional wellness metrics, conversations, and personal progress.</p>
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={() => navigate('/chat')}>
          <MessageSquare size={16} />
          <span>New Conversation</span>
        </button>
      </section>

      <section className="stats-grid" aria-label="Key wellness metrics">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon">
              <MessageSquare size={18} />
            </div>
            <span className="stat-badge">Conversations</span>
          </div>
          <h3>Total Chats</h3>
          <div className="stat-number">{stats.totalChats}</div>
          <p className="stat-change">
            <ArrowUpRight size={14} />
            <span>Saved and active sessions</span>
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon stat-icon-success">
              <Activity size={18} />
            </div>
            <span className="stat-badge stat-badge-success">Sentiment</span>
          </div>
          <h3>Average Mood</h3>
          <div className="stat-number">
            {stats.averageMood !== null ? (
              <>
                {stats.averageMood}
                <span className="stat-number-suffix">/10</span>
              </>
            ) : (
              '—'
            )}
          </div>
          <p className="stat-change">
            {stats.averageMood !== null
              ? 'Weighted from recorded mood telemetry'
              : 'No mood telemetry recorded yet'}
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon stat-icon-warning">
              <Target size={18} />
            </div>
            <span className="stat-badge stat-badge-warning">Milestones</span>
          </div>
          <h3>Goals Completed</h3>
          <div className="stat-number">
            {stats.goalsCompleted}
            {stats.totalGoals > 0 && (
              <span className="stat-number-suffix">/{stats.totalGoals}</span>
            )}
          </div>
          <p className="stat-change">
            {stats.totalGoals > 0
              ? `${Math.round((stats.goalsCompleted / stats.totalGoals) * 100)}% completion rate`
              : 'No goals created yet'}
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon">
              <BookOpen size={18} />
            </div>
            <span className="stat-badge">Reflections</span>
          </div>
          <h3>Journal Entries</h3>
          <div className="stat-number">{stats.journalEntries}</div>
          <p className="stat-change">Total private reflections saved</p>
        </div>
      </section>

      <section className="charts-section" aria-label="Analytics charts">
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>Mood Distribution</h3>
              <p className="chart-subtitle">Emotional breakdown from recorded mood history</p>
            </div>
            {moodData.length > 0 && (
              <div className="chart-legend">
                {moodData.map((entry) => (
                  <div key={entry.name} className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: entry.color }}></span>
                    <span className="legend-label">{entry.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {moodData.length === 0 ? (
            <div className="chart-empty-state">
              <Activity size={24} />
              <p>No mood distribution data yet</p>
              <span>Recorded sentiment entries from your conversations will appear here.</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={moodData}
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={98}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {moodData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke="var(--bg-surface)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>7-Day Activity Trend</h3>
              <p className="chart-subtitle">Daily chats and journal check-ins over the past week</p>
            </div>
          </div>

          {!hasWeeklyActivity ? (
            <div className="chart-empty-state">
              <Clock size={24} />
              <p>No recent activity in the past 7 days</p>
              <span>Start a chat or write a journal entry to see your weekly engagement trend.</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                <YAxis allowDecimals={false} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip content={<CustomAreaTooltip />} />
                <Area
                  type="monotone"
                  dataKey="checkIns"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorActivity)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="bottom-section">
        <div className="activity-card">
          <div className="activity-card-header">
            <div>
              <h3>Recent Activity</h3>
              <p className="actions-subtitle">Latest items from your workspace</p>
            </div>
            <span className="activity-badge">{recentActivity.length} items</span>
          </div>

          {recentActivity.length === 0 ? (
            <div className="activity-empty-state">
              <Clock size={22} />
              <p>No recent activity yet</p>
              <span>Your latest conversations, reflections, and goals will show up here.</span>
            </div>
          ) : (
            <div className="activity-list">
              {recentActivity.map((activity, index) => {
                const Icon = activity.icon;
                return (
                  <button
                    key={index}
                    type="button"
                    className="activity-item"
                    onClick={() => navigate(activity.path)}
                  >
                    <div className="activity-icon-wrapper">
                      <Icon size={17} />
                    </div>
                    <div className="activity-content">
                      <p className="activity-text">{activity.content}</p>
                      <span className="activity-time">{activity.meta}</span>
                    </div>
                    <ArrowRight size={16} className="activity-arrow" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="actions-card">
          <div className="actions-card-header">
            <div>
              <h3>Quick Actions</h3>
              <p className="actions-subtitle">Jump directly into a wellness tool</p>
            </div>
          </div>
          <div className="action-buttons-grid">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.path}
                  type="button"
                  className="action-btn-modern"
                  onClick={() => navigate(action.path)}
                >
                  <div className="action-btn-icon">
                    <Icon size={17} />
                  </div>
                  <div className="action-btn-copy">
                    <span className="action-btn-label">{action.label}</span>
                    <span className="action-btn-desc">{action.desc}</span>
                  </div>
                  <ArrowRight size={16} className="action-btn-arrow" />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
