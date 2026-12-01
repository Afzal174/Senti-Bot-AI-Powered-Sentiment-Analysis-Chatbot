import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Target,
  Plus,
  Calendar,
  Trash2,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from '../components/Icons';
import './Goals.css';

const Goals = ({ user }) => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'Personal',
    deadline: '',
  });

  const [filter, setFilter] = useState('All');

  const categories = ['Personal', 'Health', 'Career', 'Wellness', 'Education', 'Finance'];

  useEffect(() => {
    if (user?.username) {
      loadGoals();
    }
  }, [user]);

  const loadGoals = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/goals?username=${user.username}`);
      if (response.data.success) {
        setGoals(
          response.data.goals.map((goal) => {
            const contentParts = goal.content ? goal.content.split('\n') : [];
            const title = contentParts[0] || goal.content || 'Untitled Goal';
            const description = contentParts[1] || '';
            const category =
              contentParts.find((p) => p.startsWith('Category:'))?.replace('Category: ', '') ||
              'Personal';
            const deadline =
              contentParts.find((p) => p.startsWith('Deadline:'))?.replace('Deadline: ', '') || '';
            return {
              ...goal,
              title,
              description,
              category,
              deadline: deadline === 'No deadline' ? '' : deadline,
              progress:
                goal.status === 'Completed' ? 100 : goal.status === 'In Progress' ? 50 : 0,
            };
          })
        );
      }
    } catch (err) {
      setError('Failed to load goals');
      console.error('Error loading goals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newGoal.title && user?.username) {
      setSaving(true);
      setError(null);
      try {
        const response = await axios.post('/api/goals', {
          username: user.username,
          content: `${newGoal.title}\n${newGoal.description || ''}\nCategory: ${newGoal.category}\nDeadline: ${newGoal.deadline || 'No deadline'}`,
        });

        if (response.data.success) {
          await loadGoals();
          setNewGoal({ title: '', description: '', category: 'Personal', deadline: '' });
        } else {
          setError('Failed to save goal');
        }
      } catch (err) {
        setError('Failed to save goal');
        console.error('Error saving goal:', err);
      } finally {
        setSaving(false);
      }
    }
  };

  const updateGoalStatus = async (id, status) => {
    try {
      const response = await axios.put(`/api/goals/${id}`, { status });
      if (response.data.success) {
        await loadGoals();
      } else {
        setError('Failed to update goal status');
      }
    } catch (err) {
      setError('Failed to update goal status');
      console.error('Error updating goal status:', err);
    }
  };

  const deleteGoal = async (id) => {
    try {
      const response = await axios.delete(`/api/goals/${id}`);
      if (response.data.success) {
        await loadGoals();
      } else {
        setError('Failed to delete goal');
      }
    } catch (err) {
      setError('Failed to delete goal');
      console.error('Error deleting goal:', err);
    }
  };

  const filteredGoals =
    filter === 'All' ? goals : goals.filter((goal) => goal.status === filter);

  const completedCount = goals.filter((g) => g.status === 'Completed').length;

  const getStatusClass = (status) => {
    switch (status) {
      case 'Completed':
        return 'completed';
      case 'In Progress':
        return 'in-progress';
      case 'Not Started':
      default:
        return 'not-started';
    }
  };

  const getProgress = (status) => {
    switch (status) {
      case 'Completed':
        return 100;
      case 'In Progress':
        return 50;
      case 'Not Started':
      default:
        return 0;
    }
  };

  return (
    <div className="goals-page">
      <section className="saas-hero">
        <div className="saas-hero-left">
          <div className="saas-hero-icon">
            <Target size={22} />
          </div>
          <div className="saas-hero-text">
            <h2>Goal Tracker</h2>
            <p>Set meaningful milestones, organize by category, and track completion over time.</p>
          </div>
        </div>
        <div className="goals-summary-pill">
          <CheckCircle2 size={15} />
          <span>
            {completedCount} of {goals.length} completed
          </span>
        </div>
      </section>

      {error && (
        <div className="goals-error-banner" role="alert">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="goals-main">
        <section className="new-goal-card-modern" aria-label="Create new goal">
          <div className="new-goal-header">
            <div className="new-goal-title-row">
              <Plus size={18} />
              <h3>Create New Goal</h3>
            </div>
            <p>Define your next objective with a category and optional target date.</p>
          </div>
          <form onSubmit={handleSubmit} className="goals-form">
            <div className="form-group-modern">
              <label className="form-label" htmlFor="goal-title">
                Goal Title
              </label>
              <input
                id="goal-title"
                type="text"
                className="form-input-modern"
                placeholder="e.g., Practice 10 minutes of mindfulness daily"
                value={newGoal.title}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                required
              />
            </div>

            <div className="form-row-modern">
              <div className="form-group-modern">
                <label className="form-label" htmlFor="goal-category">
                  Category
                </label>
                <select
                  id="goal-category"
                  className="form-select-modern"
                  value={newGoal.category}
                  onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group-modern">
                <label className="form-label" htmlFor="goal-deadline">
                  Deadline
                </label>
                <input
                  id="goal-deadline"
                  type="date"
                  className="form-input-modern"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group-modern">
              <label className="form-label" htmlFor="goal-description">
                Description
              </label>
              <textarea
                id="goal-description"
                className="form-textarea-modern"
                placeholder="Describe your goal and key steps..."
                value={newGoal.description}
                onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                rows="3"
              />
            </div>

            <button type="submit" className="create-goal-btn" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Plus size={16} />
                  <span>Create Goal</span>
                </>
              )}
            </button>
          </form>
        </section>

        <section className="goals-section" aria-label="Goals list">
          <div className="goals-section-header">
            <h3>My Goals</h3>
            <div className="filter-tabs" role="tablist" aria-label="Filter goals by status">
              {['All', 'Not Started', 'In Progress', 'Completed'].map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={filter === status}
                  className={`filter-tab ${filter === status ? 'active' : ''}`}
                  onClick={() => setFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="page-loading-state">
              <Loader2 size={24} className="app-loading-spinner" />
              <p>Loading your goals...</p>
            </div>
          ) : filteredGoals.length === 0 ? (
            <div className="goals-empty">
              <div className="goals-empty-icon">
                <Target size={24} />
              </div>
              <h4>No goals found</h4>
              <p>
                {filter === 'All'
                  ? 'Create your first goal using the form to start tracking progress.'
                  : `No goals currently marked as "${filter}".`}
              </p>
            </div>
          ) : (
            <div className="goals-grid">
              {filteredGoals.map((goal) => (
                <article key={goal.id} className="goal-card-modern">
                  <div className="goal-card-header">
                    <div className="goal-title-section">
                      <h4>{goal.title}</h4>
                      <div className="goal-meta-tags">
                        <span className="goal-category-tag">{goal.category}</span>
                        {goal.deadline && (
                          <span className="goal-deadline-tag">
                            <Calendar size={12} />
                            <span>{goal.deadline}</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`goal-status-badge ${getStatusClass(goal.status)}`}>
                      {goal.status}
                    </span>
                  </div>

                  {goal.description && (
                    <p className="goal-description-text">{goal.description}</p>
                  )}

                  <div className="goal-progress-section">
                    <div className="goal-progress-header">
                      <span className="goal-progress-label">Progress</span>
                      <span className="goal-progress-value">{getProgress(goal.status)}%</span>
                    </div>
                    <div className="goal-progress-bar-container">
                      <div
                        className={`goal-progress-bar-fill ${getStatusClass(goal.status)}`}
                        style={{ width: `${getProgress(goal.status)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="goal-actions-row">
                    <select
                      value={goal.status}
                      onChange={(e) => updateGoalStatus(goal.id, e.target.value)}
                      className="goal-status-select"
                      aria-label={`Status for ${goal.title}`}
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      className="goal-delete-btn"
                      onClick={() => deleteGoal(goal.id)}
                      aria-label={`Delete ${goal.title}`}
                    >
                      <Trash2 size={15} />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Goals;
