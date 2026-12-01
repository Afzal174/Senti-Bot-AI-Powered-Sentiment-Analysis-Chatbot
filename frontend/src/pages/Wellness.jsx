import React, { useState } from 'react';
import {
  HeartPulse,
  Sparkles,
  Wind,
  Clock,
  Play,
  Check,
  ArrowRight,
  Info,
  Phone,
  MessageSquare,
  AlertTriangle,
  Droplets,
  Footprints,
  Moon,
  Sun,
  Shield,
  Heart,
  UserRound,
  X,
} from '../components/Icons';
import './Wellness.css';

const Wellness = () => {
  const [currentExercise, setCurrentExercise] = useState(null);
  const [breathingStep, setBreathingStep] = useState(0);
  const [currentAffirmation, setCurrentAffirmation] = useState(0);
  const [activeMeditation, setActiveMeditation] = useState(null);

  const affirmations = [
    'I am worthy of love and respect.',
    'I choose to be kind to myself today.',
    'I am capable of handling whatever comes my way.',
    'I deserve happiness and peace.',
    'I am growing stronger every day.',
    'I trust in my ability to make positive changes.',
    'I am grateful for the good things in my life.',
    'I choose to focus on what I can control.',
    'I am enough just as I am.',
    'I deserve to take care of myself.',
  ];

  const breathingExercises = [
    {
      name: '4-7-8 Breathing',
      description: 'A calming technique to ease tension and slow your breathing',
      steps: [
        'Find a comfortable seated position and relax your shoulders',
        'Place the tip of your tongue behind your upper front teeth',
        'Inhale quietly through your nose for 4 seconds',
        'Hold your breath for 7 seconds',
        'Exhale completely through your mouth for 8 seconds',
        'Repeat this cycle 4 times',
      ],
    },
    {
      name: 'Box Breathing',
      description: 'Structured equal-count breathing for focus and steadiness',
      steps: [
        'Inhale slowly through your nose for 4 seconds',
        'Hold your breath gently for 4 seconds',
        'Exhale evenly through your mouth for 4 seconds',
        'Pause comfortably for 4 seconds',
        'Repeat this square pattern 4 to 5 times',
      ],
    },
    {
      name: 'Simple Deep Breathing',
      description: 'Basic relaxation pattern for quick daily grounding',
      steps: [
        'Sit comfortably with your back supported and shoulders relaxed',
        'Place one hand on your chest and the other on your abdomen',
        'Breathe in slowly through your nose and feel your abdomen rise',
        'Exhale gently through your mouth and release tension',
        'Continue at a natural rhythm for 5 to 10 breaths',
      ],
    },
  ];

  const meditationScripts = [
    {
      title: 'Body Scan Meditation',
      duration: '10 min',
      description: 'Notice and release physical tension from head to toe',
      script: [
        'Sit or lie down comfortably and let your gaze soften or close your eyes.',
        'Take three slow, steady breaths and bring attention to the top of your head.',
        'Gradually move awareness down through your shoulders, arms, chest, and legs.',
        'Whenever you notice tightness, breathe out slowly and allow the area to soften.',
      ],
    },
    {
      title: 'Loving-Kindness Meditation',
      duration: '15 min',
      description: 'Practice calm self-compassion and goodwill toward others',
      script: [
        'Settle into a comfortable posture and notice the rhythm of your breathing.',
        'Silently offer yourself a steady phrase: "May I be safe, may I feel calm."',
        'Extend the same steady goodwill to someone you care about.',
        'Finish by taking one deep breath and noticing how you feel in this moment.',
      ],
    },
    {
      title: 'Mindful Breathing',
      duration: '8 min',
      description: 'Anchor attention on the sensation of each breath',
      script: [
        'Sit upright in a relaxed posture with both feet resting on the floor.',
        'Focus on the cool sensation of air entering and the warmth of each exhale.',
        'When thoughts drift, gently label them and guide attention back to your breath.',
        'Continue calmly until the session feels complete.',
      ],
    },
  ];

  const wellnessTips = [
    { icon: Wind, text: 'Practice slow breathing when feeling overwhelmed' },
    { icon: Footprints, text: 'Take a short 10-minute walk outdoors daily' },
    { icon: Heart, text: 'Write down three things you appreciate today' },
    { icon: UserRound, text: 'Check in with trusted friends or family regularly' },
    { icon: Moon, text: 'Protect 7 to 9 hours of consistent sleep each night' },
    { icon: Droplets, text: 'Stay hydrated steadily throughout the day' },
    { icon: Sun, text: 'Step away from screens for a few minutes every hour' },
  ];

  const startBreathingExercise = (exercise) => {
    setCurrentExercise(exercise);
    setBreathingStep(0);
  };

  const nextBreathingStep = () => {
    if (currentExercise && breathingStep < currentExercise.steps.length - 1) {
      setBreathingStep(breathingStep + 1);
    } else {
      setCurrentExercise(null);
      setBreathingStep(0);
    }
  };

  const getNewAffirmation = () => {
    setCurrentAffirmation((prev) => (prev + 1) % affirmations.length);
  };

  return (
    <div className="wellness-page">
      <section className="saas-hero">
        <div className="saas-hero-left">
          <div className="saas-hero-icon">
            <HeartPulse size={22} />
          </div>
          <div className="saas-hero-text">
            <h2>Wellness Sanctuary</h2>
            <p>Guided breathing, mindfulness practices, and immediate crisis support resources.</p>
          </div>
        </div>
        <span className="wellness-badge">
          <Shield size={14} />
          <span>Self-guided mindfulness tools</span>
        </span>
      </section>

      <div className="wellness-grid-modern">
        {/* Daily Affirmation */}
        <section className="wellness-card-modern" aria-label="Daily Affirmation">
          <div className="wellness-card-header">
            <div className="wellness-card-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <h3>Daily Affirmation</h3>
              <p className="wellness-card-subtitle">Ground your mindset with steady self-talk</p>
            </div>
          </div>
          <div className="affirmation-display">
            <p className="affirmation-text-modern">"{affirmations[currentAffirmation]}"</p>
          </div>
          <button type="button" className="affirmation-btn" onClick={getNewAffirmation}>
            <Sparkles size={15} />
            <span>Next Affirmation</span>
          </button>
        </section>

        {/* Breathing Exercises */}
        <section className="wellness-card-modern" aria-label="Breathing Exercises">
          <div className="wellness-card-header">
            <div className="wellness-card-icon">
              <Wind size={18} />
            </div>
            <div>
              <h3>Breathing Exercises</h3>
              <p className="wellness-card-subtitle">Follow step-by-step pacing to reset</p>
            </div>
          </div>

          {currentExercise ? (
            <div className="breathing-exercise-display">
              <div className="breathing-exercise-meta">
                <h4 className="breathing-exercise-name">{currentExercise.name}</h4>
                <button
                  type="button"
                  className="breathing-reset-link"
                  onClick={() => setCurrentExercise(null)}
                >
                  Change exercise
                </button>
              </div>
              <p className="breathing-exercise-desc">{currentExercise.description}</p>
              <div className="breathing-step-display">
                <span className="breathing-step-count">
                  Step {breathingStep + 1} of {currentExercise.steps.length}
                </span>
                <p className="breathing-step-text">{currentExercise.steps[breathingStep]}</p>
              </div>
              <div className="breathing-progress" aria-hidden="true">
                {currentExercise.steps.map((_, index) => (
                  <div
                    key={index}
                    className={`breathing-dot ${index <= breathingStep ? 'active' : ''}`}
                  ></div>
                ))}
              </div>
              <button type="button" className="breathing-btn" onClick={nextBreathingStep}>
                {breathingStep < currentExercise.steps.length - 1 ? (
                  <>
                    <span>Next Step</span>
                    <ArrowRight size={15} />
                  </>
                ) : (
                  <>
                    <Check size={15} />
                    <span>Complete Exercise</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="breathing-options">
              {breathingExercises.map((exercise) => (
                <button
                  key={exercise.name}
                  type="button"
                  className="breathing-option-btn"
                  onClick={() => startBreathingExercise(exercise)}
                >
                  <strong>{exercise.name}</strong>
                  <span>{exercise.description}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Guided Meditation */}
        <section className="wellness-card-modern" aria-label="Guided Meditation">
          <div className="wellness-card-header">
            <div className="wellness-card-icon">
              <Clock size={18} />
            </div>
            <div>
              <h3>Guided Meditation</h3>
              <p className="wellness-card-subtitle">Structured quiet sessions at your own pace</p>
            </div>
          </div>

          <div className="meditation-list-modern">
            {meditationScripts.map((meditation) => (
              <div key={meditation.title} className="meditation-item-modern">
                <div className="meditation-item-header">
                  <span className="meditation-item-title">{meditation.title}</span>
                  <span className="meditation-duration">
                    <Clock size={12} />
                    <span>{meditation.duration}</span>
                  </span>
                </div>
                <p className="meditation-item-desc">{meditation.description}</p>
                <button
                  type="button"
                  className="meditation-start-btn"
                  onClick={() => setActiveMeditation(meditation)}
                >
                  <Play size={14} />
                  <span>Start Session</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Wellness Tips */}
        <section className="wellness-card-modern" aria-label="Wellness Tips">
          <div className="wellness-card-header">
            <div className="wellness-card-icon">
              <Info size={18} />
            </div>
            <div>
              <h3>Daily Habits</h3>
              <p className="wellness-card-subtitle">Practical routines to support balance</p>
            </div>
          </div>
          <div className="tips-list-modern">
            {wellnessTips.map((tip) => {
              const Icon = tip.icon;
              return (
                <div key={tip.text} className="tip-item">
                  <span className="tip-icon">
                    <Icon size={15} />
                  </span>
                  <p className="tip-text">{tip.text}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Crisis Support */}
      <section className="crisis-section-modern" aria-label="Crisis Support Resources">
        <div className="crisis-header">
          <div className="crisis-header-icon">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3>Crisis Support</h3>
            <p className="crisis-description">
              If you are experiencing a mental health crisis or having thoughts of self-harm, please
              reach out for immediate professional assistance. Support is available right now.
            </p>
          </div>
        </div>
        <div className="crisis-contacts-grid">
          <div className="crisis-contact-card">
            <p className="crisis-contact-name">National Tele-MANAS / Lifeline (India)</p>
            <p className="crisis-contact-number">
              <Phone size={15} />
              <span>14416</span>
            </p>
          </div>
          <div className="crisis-contact-card">
            <p className="crisis-contact-name">Crisis Text Line</p>
            <p className="crisis-contact-number">
              <MessageSquare size={15} />
              <span>Text HOME to 741741</span>
            </p>
          </div>
          <div className="crisis-contact-card">
            <p className="crisis-contact-name">Emergency Services</p>
            <p className="crisis-contact-number">
              <Phone size={15} />
              <span>Call 108</span>
            </p>
          </div>
        </div>
      </section>

      {activeMeditation && (
        <div className="modal-overlay-modern" onClick={() => setActiveMeditation(null)}>
          <div className="modal-content-modern" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-row">
                <Clock size={18} />
                <h3>{activeMeditation.title}</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setActiveMeditation(null)}
                aria-label="Close session"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p className="meditation-modal-meta">
                Recommended duration: {activeMeditation.duration}
              </p>
              <ol className="meditation-script-list">
                {activeMeditation.script.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="modal-btn modal-btn-primary"
                onClick={() => setActiveMeditation(null)}
              >
                Finish Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wellness;
