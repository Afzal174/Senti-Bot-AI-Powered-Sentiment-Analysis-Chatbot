import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import ChatHistory from '../components/ChatHistory';
import {
  Bot,
  History,
  Plus,
  Save,
  Trash2,
  AlertTriangle,
  X,
  Check,
  Sparkles,
} from '../components/Icons';
import './Chat.css';

const API_BASE_URL = '/api';

const Chat = ({ user }) => {
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState('');
  const [sessionName, setSessionName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveChatName, setSaveChatName] = useState('');
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [crisisAlert, setCrisisAlert] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const messagesEndRef = useRef(null);
  const isSubmittingRef = useRef(false);
  const scrollTimeoutRef = useRef(null);
  const isUserScrollingRef = useRef(false);

  const scrollToBottom = useCallback((smooth = true) => {
    if (isUserScrollingRef.current) return;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }, 0);
  }, []);

  useEffect(() => {
    let savedSessionId = localStorage.getItem('sentibot_session_id');
    let savedSessionName = localStorage.getItem('sentibot_session_name');
    if (!savedSessionId) {
      savedSessionId = 'session_' + Date.now();
      localStorage.setItem('sentibot_session_id', savedSessionId);
    }
    setSessionId(savedSessionId);
    if (savedSessionName) setSessionName(savedSessionName);
    loadPreviousMessages(savedSessionId);
  }, []);

  const loadPreviousMessages = async (targetSessionId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/messages/${targetSessionId}`);
      if (response.data.success && response.data.messages.length > 0) {
        const loadedMessages = response.data.messages
          .map((msg, index) => ({
            id: Date.now() + index,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            user: msg.role === 'user' ? msg.content : null,
            bot: msg.role === 'assistant' ? msg.content : null,
          }))
          .filter((msg) => msg.user || msg.bot);

        setMessages(loadedMessages);
      }
    } catch (error) {
      console.log('No previous messages found for this session');
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  useEffect(() => {
    if ('speechSynthesis' in window && messages.length > 0) {
      window.speechSynthesis.cancel();
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const handleScroll = useCallback(() => {
    const container = document.querySelector('.messages-modern');
    if (container) {
      const { scrollTop, scrollHeight, clientHeight } = container;
      isUserScrollingRef.current = scrollHeight - scrollTop - clientHeight > 50;
    }
  }, []);

  useEffect(() => {
    const container = document.querySelector('.messages-modern');
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  const sendMessage = async (message) => {
    if (!message.trim() || loading || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setErrorBanner('');

    const userMessageId = Date.now();
    const userMessage = {
      id: userMessageId,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      user: message,
      bot: null,
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    setIsAutoSaving(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze`, {
        message,
        session_id: sessionId,
        username: user?.username || 'anonymous',
      });

      if (response.data.success === false) {
        throw new Error(response.data.error || 'Assistant unavailable');
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === userMessageId ? { ...msg, bot: response.data.response } : msg
        )
      );

      if (response.data.crisis_detected) {
        setCrisisAlert({
          message:
            "It sounds like you may be going through a very difficult time. Your safety matters, and support is available right now.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          emergencyContacts: user?.emergencyEmail || user?.emergencyPhone,
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errMsg = error.response?.data?.error || error.message || 'Unable to reach AI assistant.';
      setErrorBanner(errMsg);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === userMessageId
            ? { ...msg, bot: 'Sorry, I encountered an error processing that request. Please try again.' }
            : msg
        )
      );
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
      setTimeout(() => setIsAutoSaving(false), 1800);
    }
  };

  const newChat = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setMessages([]);
    setErrorBanner('');
    setSessionName('');
    localStorage.removeItem('sentibot_session_id');
    localStorage.removeItem('sentibot_session_name');
    const newSessionId = 'session_' + Date.now();
    setSessionId(newSessionId);
    localStorage.setItem('sentibot_session_id', newSessionId);
  };

  const loadChatFromHistory = (loadedMessages, loadedSessionId, loadedSessionName) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setMessages(loadedMessages);
    setSessionId(loadedSessionId);
    setSessionName(loadedSessionName || '');
    setErrorBanner('');
    localStorage.setItem('sentibot_session_id', loadedSessionId);
    if (loadedSessionName) localStorage.setItem('sentibot_session_name', loadedSessionName);
  };

  const clearChat = async () => {
    try {
      await axios.post(`${API_BASE_URL}/clear`, {
        session_id: sessionId,
        username: user?.username || 'anonymous',
      });
      newChat();
    } catch (error) {
      console.error('Error clearing chat:', error);
      setErrorBanner('Failed to clear chat history on server.');
    }
  };

  const saveChat = async () => {
    if (!saveChatName.trim() || messages.length === 0) return;

    try {
      setIsAutoSaving(true);
      await axios.post(`${API_BASE_URL}/chat_sessions/${sessionId}`, {
        session_name: saveChatName,
        username: user?.username || 'anonymous',
      }, {
        method: 'PUT'
      });
      
      setSessionName(saveChatName);
      localStorage.setItem('sentibot_session_name', saveChatName);
      
      setShowSaveModal(false);
      setStatusMessage(`Saved "${saveChatName}"`);
      setSaveChatName('');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (error) {
      console.error('Error saving chat:', error);
      setErrorBanner('Failed to save chat. Please try again.');
    } finally {
      setTimeout(() => setIsAutoSaving(false), 1800);
    }
  };

  const suggestions = [
    'Hello, how are you today?',
    "I'm feeling anxious and could use a calming perspective",
    'Help me organize my priorities for today',
    "Let's reflect on how my day went",
  ];

  return (
    <div className="chat-page">
      <div className="chat-container-modern">
        <div className="chat-header-modern">
          <div className="chat-header-left">
            <div className="chat-bot-avatar">
              <Bot size={20} />
              <span className="bot-status-dot" aria-hidden="true"></span>
            </div>
            <div className="chat-header-info">
              <div className="chat-title-row">
                <h2 className="chat-title-modern">SentiBot AI Assistant</h2>
                {isAutoSaving && (
                  <span className="auto-save-indicator-modern">
                    <Save size={12} />
                    <span>Saving</span>
                  </span>
                )}
                {statusMessage && (
                  <span className="auto-save-indicator-modern success">
                    <Check size={12} />
                    <span>{statusMessage}</span>
                  </span>
                )}
              </div>
              <p className="chat-subtitle">Empathetic AI companion · Context preserved per session</p>
            </div>
          </div>

          <div className="chat-actions-modern">
            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="chat-action-btn"
              title="View Chat History"
            >
              <History size={15} />
              <span className="action-btn-text">History</span>
            </button>
            <button
              type="button"
              onClick={newChat}
              className="chat-action-btn chat-action-primary"
              title="Start New Chat"
            >
              <Plus size={15} />
              <span className="action-btn-text">New Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSaveModal(true)}
              className="chat-action-btn"
              title="Save Chat"
              disabled={messages.length === 0}
            >
              <Save size={15} />
              <span className="action-btn-text">Save</span>
            </button>
            <button
              type="button"
              onClick={clearChat}
              className="chat-action-btn chat-action-danger"
              title="Clear Chat"
            >
              <Trash2 size={15} />
              <span className="action-btn-text">Clear</span>
            </button>
          </div>
        </div>

        {crisisAlert && (
          <div className="crisis-alert-modern" role="alert">
            <div className="crisis-alert-content-modern">
              <div className="crisis-icon-modern">
                <AlertTriangle size={20} />
              </div>
              <div className="crisis-message-modern">
                <h4>Immediate Support Available</h4>
                <p>{crisisAlert.message}</p>
                <div className="crisis-actions-modern">
                  <button
                    type="button"
                    onClick={() => setCrisisAlert(null)}
                    className="dismiss-crisis-btn-modern"
                  >
                    Dismiss
                  </button>
                  {crisisAlert.emergencyContacts && (
                    <span className="emergency-info-modern">Emergency contacts notified</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {errorBanner && (
          <div className="chat-error-banner" role="alert">
            <AlertTriangle size={15} />
            <span>{errorBanner}</span>
            <button
              type="button"
              className="chat-error-dismiss"
              onClick={() => setErrorBanner('')}
              aria-label="Dismiss error"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <div className="messages-modern">
          <div className="messages-inner">
            {messages.length === 0 && (
              <div className="welcome-screen">
                <div className="welcome-icon">
                  <Sparkles size={24} />
                </div>
                <h3 className="welcome-title">How can I support you today?</h3>
                <p className="welcome-text">
                  Share what is on your mind. Conversations are private and tailored to help you reflect and feel grounded.
                </p>
                <div className="welcome-suggestions">
                  {suggestions.map((text) => (
                    <button
                      key={text}
                      type="button"
                      className="suggestion-chip"
                      onClick={() => sendMessage(text)}
                      disabled={loading}
                    >
                      {text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {loading && (
              <div className="message bot typing">
                <div className="message-avatar" aria-hidden="true">
                  <Bot size={17} />
                </div>
                <div className="message-content">
                  <div className="message-bubble bot-bubble typing-bubble">
                    <div className="typing-indicator-modern">
                      <div className="typing-dots-modern">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                      <span className="typing-text-modern">SentiBot is thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <ChatInput onSendMessage={sendMessage} loading={loading} />
      </div>

      {showSaveModal && (
        <div className="modal-overlay-modern" onClick={() => setShowSaveModal(false)}>
          <div className="modal-content-modern" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-row">
                <Save size={18} />
                <h3>Save Conversation</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowSaveModal(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                value={saveChatName}
                onChange={(e) => setSaveChatName(e.target.value)}
                placeholder="Enter a title for this conversation..."
                className="modal-input"
                autoFocus
              />
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="modal-btn modal-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveChat}
                className="modal-btn modal-btn-primary"
                disabled={!saveChatName.trim()}
              >
                Save Conversation
              </button>
            </div>
          </div>
        </div>
      )}

      <ChatHistory
        user={user}
        onLoadChat={loadChatFromHistory}
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
      />
    </div>
  );
};

export default Chat;
