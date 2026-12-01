import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { History, X, Trash2, FolderOpen, Loader2, MessageSquare } from './Icons';

const ChatHistory = ({ user, onLoadChat, isOpen, onClose }) => {
  const [chatSessions, setChatSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_BASE_URL = '/api';

  useEffect(() => {
    if (isOpen && user) {
      loadChatSessions();
    }
  }, [isOpen, user]);

  const loadChatSessions = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/chat_sessions`, {
        params: { username: user?.username || 'anonymous' },
      });

      if (response.data.success) {
        setChatSessions(response.data.sessions);
      }
    } catch (error) {
      console.error('Error loading chat sessions:', error);
    } finally {
      setLoading(false);
    }
  };

const handleLoadChat = async (sessionId, sessionName) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/messages/${sessionId}`);
      if (response.data.success && response.data.messages.length > 0) {
        const loadedMessages = response.data.messages
          .map((msg, index) => ({
            id: Date.now() + index,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            user: msg.role === 'user' ? msg.content : null,
            bot: msg.role === 'assistant' ? msg.content : null,
          }))
          .filter((msg) => msg.user || msg.bot);

        onLoadChat(loadedMessages, sessionId, sessionName);
        onClose();
      }
    } catch (error) {
      console.error('Error loading chat:', error);
      alert('Failed to load chat. Please try again.');
    }
  };

  const handleDeleteChat = async (sessionId, event) => {
    event.stopPropagation();

    if (!confirm('Are you sure you want to delete this chat session?')) {
      return;
    }

    try {
      const response = await axios.delete(`${API_BASE_URL}/chat_sessions/${sessionId}`);
      if (response.data.success) {
        await loadChatSessions();
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
      alert('Failed to delete chat. Please try again.');
    }
  };

  const formatDate = (sessionId) => {
    const match = sessionId.match(/(\d{13})/);
    if (match) {
      const timestamp = parseInt(match[1], 10);
      return new Date(timestamp).toLocaleDateString();
    }
    return 'Saved session';
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="chat-history-modal" onClick={(e) => e.stopPropagation()}>
        <div className="chat-history-header">
          <div className="modal-title-row">
            <History size={18} />
            <h3>Chat History</h3>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close history">
            <X size={16} />
          </button>
        </div>

        <div className="chat-history-content">
          {loading ? (
            <div className="loading">
              <Loader2 size={20} className="app-loading-spinner" />
              <span>Loading chat history...</span>
            </div>
          ) : chatSessions.length === 0 ? (
            <div className="no-chats">
              <MessageSquare size={24} />
              <p>No saved conversations found</p>
            </div>
          ) : (
            <div className="chat-sessions-list">
              {chatSessions.map((session) => (
                <div
                  key={session.id}
                  className="chat-session-item"
                  onClick={() => handleLoadChat(session.id, session.name)}
                >
                  <div className="session-info">
                    <div className="session-name">{session.name}</div>
                    <div className="session-date">{formatDate(session.id)}</div>
                  </div>
                  <div className="session-actions">
                    <button
                      type="button"
                      className="delete-session-btn"
                      onClick={(e) => handleDeleteChat(session.id, e)}
                      title="Delete this chat"
                      aria-label="Delete this chat"
                    >
                      <Trash2 size={15} />
                    </button>
                    <span className="load-icon" title="Open session">
                      <FolderOpen size={15} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatHistory;
