import React, { useState, useRef, useEffect } from 'react';
import { Bot, Copy, Check, Volume2, VolumeX } from './Icons';

const ChatMessage = ({ message }) => {
  const [copiedId, setCopiedId] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechRef = useRef(null);

  const copyToClipboard = async (text, roleKey) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(roleKey);
      setTimeout(() => setCopiedId(null), 1500);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in your browser.');
      return;
    }

    if (speechRef.current) {
      window.speechSynthesis.cancel();
    }

    // Strip emojis from spoken TTS output while preserving visible message content
    const cleanedText = text.replace(
      /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}]/gu,
      ''
    );

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 0.85;

    const setVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (voice) =>
          voice.name.toLowerCase().includes('female') ||
          voice.name.toLowerCase().includes('samantha') ||
          voice.name.toLowerCase().includes('zira') ||
          voice.name.toLowerCase().includes('karen') ||
          voice.name.toLowerCase().includes('susan')
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      } else if (voices.length > 0) {
        utterance.voice = voices[0];
      }
    };

    setVoice();
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = setVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      speechRef.current = null;
    };
    utterance.onerror = (event) => {
      if (event.error !== 'interrupted') {
        console.error('Speech synthesis error:', event);
      }
      setIsSpeaking(false);
      speechRef.current = null;
    };

    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (speechRef.current) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      speechRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (speechRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <React.Fragment>
      {message.user && (
        <div className="message user">
          <div className="message-content">
            <div className="message-bubble user-bubble">
              <div className="message-text">{message.user}</div>
            </div>
            <div className="message-footer user-footer">
              <span className="message-time">{message.timestamp}</span>
              <button
                type="button"
                className="message-action-btn"
                onClick={() => copyToClipboard(message.user, 'user')}
                title="Copy message"
                aria-label="Copy your message"
              >
                {copiedId === 'user' ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>
          </div>
        </div>
      )}
      {message.bot && (
        <div className="message bot">
          <div className="message-avatar" aria-hidden="true">
            <Bot size={17} />
          </div>
          <div className="message-content">
            <div className="message-bubble bot-bubble">
              <div className="message-text">{message.bot}</div>
            </div>
            <div className="message-footer bot-footer">
              <span className="message-time">{message.timestamp}</span>
              <div className="message-actions-group">
                <button
                  type="button"
                  className="message-action-btn"
                  onClick={() => copyToClipboard(message.bot, 'bot')}
                  title="Copy response"
                  aria-label="Copy assistant response"
                >
                  {copiedId === 'bot' ? <Check size={13} /> : <Copy size={13} />}
                </button>
                <button
                  type="button"
                  className={`message-action-btn voice-action ${isSpeaking ? 'speaking' : ''}`}
                  onClick={isSpeaking ? stopSpeaking : () => speakText(message.bot)}
                  title={isSpeaking ? 'Stop speaking' : 'Read response aloud'}
                  aria-label={isSpeaking ? 'Stop speaking' : 'Read response aloud'}
                >
                  {isSpeaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </React.Fragment>
  );
};

export default ChatMessage;
