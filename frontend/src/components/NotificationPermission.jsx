import React, { useState, useEffect } from 'react';
import {
  requestNotificationPermission,
  registerTokenWithBackend,
  isNotificationSupported,
  getNotificationPermission,
} from '../utils/firebaseMessaging';
import { Bell, CheckCircle2, AlertTriangle, Info } from './Icons';

const NotificationPermission = ({ username }) => {
  const [permissionStatus, setPermissionStatus] = useState('default');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isNotificationSupported()) {
      setPermissionStatus(getNotificationPermission());
    }
  }, []);

  const handleRequestPermission = async () => {
    if (!isNotificationSupported()) {
      setMessage('Notifications are not supported in this browser.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const token = await requestNotificationPermission();

      if (token) {
        setPermissionStatus('granted');

        if (username) {
          const registered = await registerTokenWithBackend(token, username);
          if (registered) {
            setMessage('Push notifications enabled successfully.');
          } else {
            setMessage('Notifications enabled, but server registration failed.');
          }
        } else {
          setMessage('Push notifications enabled.');
        }
      } else {
        setPermissionStatus('denied');
        setMessage('Notification permission was denied.');
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      setMessage('Failed to enable notifications.');
    } finally {
      setIsLoading(false);
    }
  };

  const getPermissionBadge = () => {
    switch (permissionStatus) {
      case 'granted':
        return (
          <span className="notification-status-badge granted">
            <CheckCircle2 size={12} />
            <span>Enabled</span>
          </span>
        );
      case 'denied':
        return (
          <span className="notification-status-badge denied">
            <AlertTriangle size={12} />
            <span>Denied</span>
          </span>
        );
      default:
        return (
          <span className="notification-status-badge default">
            <Info size={12} />
            <span>Not set</span>
          </span>
        );
    }
  };

  if (!isNotificationSupported()) {
    return (
      <div className="notification-card">
        <p className="notification-feedback" style={{ marginTop: 0 }}>
          Browser push notifications are not supported in this browser.
        </p>
      </div>
    );
  }

  return (
    <div className="notification-card">
      <div className="notification-card-row">
        <div className="notification-card-title">
          <Bell size={15} />
          <span>Push Notifications</span>
          {getPermissionBadge()}
        </div>
        {permissionStatus !== 'granted' && (
          <button
            type="button"
            className="btn-secondary"
            onClick={handleRequestPermission}
            disabled={isLoading}
          >
            {isLoading ? 'Enabling...' : 'Enable'}
          </button>
        )}
      </div>

      {message && <p className="notification-feedback">{message}</p>}

      {permissionStatus === 'denied' && (
        <p className="notification-feedback">
          Permission is blocked. Update your browser site settings to enable notifications.
        </p>
      )}
    </div>
  );
};

export default NotificationPermission;
