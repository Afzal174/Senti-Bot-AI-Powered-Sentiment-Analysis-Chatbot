import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, PenLine, Save, Loader2, AlertTriangle, Calendar } from '../components/Icons';
import './Journal.css';

const Journal = ({ user }) => {
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState({ title: '', content: '', mood: 'Neutral' });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const username = user?.username;

  const moods = [
    { value: 'Happy', label: 'Happy' },
    { value: 'Excited', label: 'Excited' },
    { value: 'Neutral', label: 'Neutral' },
    { value: 'Sad', label: 'Sad' },
    { value: 'Anxious', label: 'Anxious' },
    { value: 'Angry', label: 'Angry' },
  ];

  useEffect(() => {
    if (username) {
      loadJournalEntries();
    }
  }, [username]);

  const loadJournalEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/journal?username=${username}`);
      if (response.data.success) {
        const formattedEntries = response.data.entries.map((entry, index) => {
          const contentParts = entry.content.split('\n\n');
          const title = contentParts.length > 1 ? contentParts[0] : `Journal Entry ${index + 1}`;
          const content =
            contentParts.length > 1 ? contentParts.slice(1).join('\n\n') : entry.content;
          return {
            id: index + 1,
            date: entry.timestamp.split('T')[0],
            title,
            content,
            mood: 'Neutral',
          };
        });
        setEntries(formattedEntries);
      }
    } catch (err) {
      setError('Failed to load journal entries');
      console.error('Error loading journal entries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newEntry.title && newEntry.content) {
      setSaving(true);
      setError(null);
      try {
        const response = await axios.post('/api/journal', {
          username,
          content: `${newEntry.title}\n\n${newEntry.content}`,
        });

        if (response.data.success) {
          await loadJournalEntries();
          setNewEntry({ title: '', content: '', mood: 'Neutral' });
        } else {
          setError('Failed to save journal entry');
        }
      } catch (err) {
        setError('Failed to save journal entry');
        console.error('Error saving journal entry:', err);
      } finally {
        setSaving(false);
      }
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="journal-page">
      <section className="saas-hero">
        <div className="saas-hero-left">
          <div className="saas-hero-icon">
            <BookOpen size={22} />
          </div>
          <div className="saas-hero-text">
            <h2>My Journal</h2>
            <p>Capture your thoughts, reflect on emotional patterns, and maintain a private log.</p>
          </div>
        </div>
        <span className="entries-count">
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
        </span>
      </section>

      {error && (
        <div className="journal-error-banner" role="alert">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="journal-main">
        <section className="new-entry-card-modern" aria-label="New journal entry">
          <div className="new-entry-header">
            <div className="new-entry-title-row">
              <PenLine size={18} />
              <h3>New Entry</h3>
            </div>
            <p>Write freely — entries are stored privately to your account.</p>
          </div>
          <form onSubmit={handleSubmit} className="journal-form">
            <div className="form-group-modern">
              <label className="form-label" htmlFor="journal-title">
                Entry Title
              </label>
              <input
                id="journal-title"
                type="text"
                className="form-input-modern"
                placeholder="Summarize what is on your mind"
                value={newEntry.title}
                onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group-modern">
              <label className="form-label" htmlFor="journal-mood">
                Current Emotion
              </label>
              <select
                id="journal-mood"
                className="form-select-modern"
                value={newEntry.mood}
                onChange={(e) => setNewEntry({ ...newEntry, mood: e.target.value })}
              >
                {moods.map((mood) => (
                  <option key={mood.value} value={mood.value}>
                    {mood.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group-modern">
              <label className="form-label" htmlFor="journal-content">
                Your Reflections
              </label>
              <textarea
                id="journal-content"
                className="form-textarea-modern"
                placeholder="Write your reflections here..."
                value={newEntry.content}
                onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="save-entry-btn" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save Entry</span>
                </>
              )}
            </button>
          </form>
        </section>

        <section className="entries-section" aria-label="Saved journal reflections">
          <div className="entries-header">
            <h3>Saved Reflections</h3>
          </div>

          {loading ? (
            <div className="page-loading-state">
              <Loader2 size={24} className="app-loading-spinner" />
              <p>Loading your journal entries...</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <BookOpen size={24} />
              </div>
              <h4>No journal entries yet</h4>
              <p>Use the form on the left to record your first daily reflection.</p>
            </div>
          ) : (
            <div className="entries-list-modern">
              {entries.map((entry) => (
                <article key={entry.id} className="entry-card-modern">
                  <div className="entry-card-header">
                    <div className="entry-title-section">
                      <h4>{entry.title}</h4>
                      <span className="entry-date">
                        <Calendar size={13} />
                        <span>{formatDate(entry.date)}</span>
                      </span>
                    </div>
                    <span className={`entry-mood-badge ${entry.mood.toLowerCase()}`}>
                      {entry.mood}
                    </span>
                  </div>
                  <p className="entry-content-modern">{entry.content}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Journal;
