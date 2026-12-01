import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Music2,
  Smile,
  Zap,
  Wind,
  Meh,
  Frown,
  AlertTriangle,
  Flame,
  Play,
  ExternalLink,
  BrainCircuit,
  Heart,
  Sparkles,
  Loader2,
  Headphones,
} from '../components/Icons';
import './Music.css';

const Music = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [currentMood, setCurrentMood] = useState('happy');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const moods = [
    { key: 'happy', icon: Smile, label: 'Happy' },
    { key: 'excited', icon: Zap, label: 'Excited' },
    { key: 'calm', icon: Wind, label: 'Calm' },
    { key: 'neutral', icon: Meh, label: 'Neutral' },
    { key: 'sad', icon: Frown, label: 'Sad' },
    { key: 'anxious', icon: AlertTriangle, label: 'Anxious' },
    { key: 'angry', icon: Flame, label: 'Angry' },
  ];

  useEffect(() => {
    loadRecommendations(currentMood);
  }, [currentMood]);

  const loadRecommendations = async (mood) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/music/recommend?mood=${mood}`);
      if (response.data.success) {
        setRecommendations(response.data.recommendations);
      } else {
        setError('Failed to load recommendations');
        setRecommendations([]);
      }
    } catch (err) {
      setError('Unable to connect to music service');
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMoodChange = (mood) => {
    setCurrentMood(mood);
  };

  const getCurrentMoodInfo = () => {
    return moods.find((m) => m.key === currentMood) || moods[0];
  };

  const ActiveMoodIcon = getCurrentMoodInfo().icon;

  return (
    <div className="music-page">
      <section className="saas-hero">
        <div className="saas-hero-left">
          <div className="saas-hero-icon">
            <Music2 size={22} />
          </div>
          <div className="saas-hero-text">
            <h2>Music Therapy</h2>
            <p>Discover curated playlists matched to your emotional state and support mental clarity.</p>
          </div>
        </div>
        <div className="mood-indicator">
          <ActiveMoodIcon size={15} />
          <span>{getCurrentMoodInfo().label} mood</span>
        </div>
      </section>

      <section className="mood-selector-modern" aria-label="Mood selection">
        <div className="mood-selector-header">
          <h3>Select your current mood</h3>
          <p>Choose an emotional state to update your recommended tracks</p>
        </div>
        <div className="mood-buttons-grid">
          {moods.map((mood) => {
            const Icon = mood.icon;
            const isActive = currentMood === mood.key;
            return (
              <button
                key={mood.key}
                type="button"
                className={`mood-btn-modern ${isActive ? 'active' : ''}`}
                onClick={() => handleMoodChange(mood.key)}
                aria-pressed={isActive}
              >
                <span className="mood-icon-wrap">
                  <Icon size={18} />
                </span>
                <span className="mood-label">{mood.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="recommendations-section">
        <div className="recommendations-header">
          <h3>Recommended for {getCurrentMoodInfo().label}</h3>
          <span className="recommendations-count">
            {recommendations.length} {recommendations.length === 1 ? 'track' : 'tracks'}
          </span>
        </div>

        {loading ? (
          <div className="page-loading-state">
            <Loader2 size={24} className="app-loading-spinner" />
            <p>Curating tracks for your mood...</p>
          </div>
        ) : error ? (
          <div className="music-error" role="alert">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="music-empty">
            <Headphones size={24} />
            <p>No tracks available for this mood right now.</p>
          </div>
        ) : (
          <div className="music-grid-modern">
            {recommendations.map((song) => (
              <div key={song.id} className="music-card-modern">
                <div className="music-image-container">
                  {song.album_image ? (
                    <img
                      src={song.album_image}
                      alt={`${song.name} album art`}
                      className="music-image-modern"
                    />
                  ) : (
                    <div className="no-image-modern">
                      <Music2 size={32} />
                    </div>
                  )}
                  <a
                    href={song.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="music-image-overlay"
                    aria-label={`Play ${song.name} on Spotify`}
                  >
                    <span className="play-button">
                      <Play size={18} />
                    </span>
                  </a>
                </div>
                <div className="music-info-modern">
                  <h4 className="music-title" title={song.name}>
                    {song.name}
                  </h4>
                  <p className="music-artist" title={song.artist}>
                    {song.artist}
                  </p>
                  <a
                    href={song.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spotify-btn"
                  >
                    <Headphones size={14} />
                    <span>Open in Spotify</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="benefits-section">
        <div className="benefits-header">
          <h3>How Music Supports Well-Being</h3>
          <p>Evidence-informed benefits of intentional listening</p>
        </div>
        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-icon">
              <Music2 size={18} />
            </div>
            <h4>Mood Regulation</h4>
            <p>Intentional listening can help ease tension and support calmer emotional transitions.</p>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">
              <BrainCircuit size={18} />
            </div>
            <h4>Cognitive Focus</h4>
            <p>Ambient and instrumental tracks help reduce distraction during reflection or work.</p>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">
              <Heart size={18} />
            </div>
            <h4>Emotional Grounding</h4>
            <p>Familiar melodies offer comfort and grounding during stressful moments.</p>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">
              <Sparkles size={18} />
            </div>
            <h4>Positive Momentum</h4>
            <p>Uplifting rhythms can gently reinforce energy and motivation throughout the day.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Music;
