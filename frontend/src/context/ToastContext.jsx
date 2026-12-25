import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import '../styles/toast.css';

const ToastContext = createContext(null);

const TITLES = {
  success: 'Success',
  error: 'Error',
  warning: 'Notice',
  info: 'Cartivo'
};

const ToastIcon = ({ type }) => {
  if (type === 'success') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  if (type === 'error') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    );
  }
  if (type === 'warning') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="12" y1="8" x2="12" y2="13" />
        <circle cx="12" cy="17" r="0.8" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="11" x2="12" y2="16" />
      <circle cx="12" cy="8" r="0.8" fill="currentColor" />
    </svg>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 240);
  }, []);

  const showToast = useCallback((type, message, options = {}) => {
    if (!message) return;
    const id = ++idCounter.current;
    const duration = options.duration || (type === 'error' ? 4800 : 3600);
    const title = options.title || TITLES[type] || 'Cartivo';

    setToasts((prev) => [...prev.slice(-4), { id, type, title, message, duration, leaving: false }]);

    window.setTimeout(() => {
      dismiss(id);
    }, duration);
  }, [dismiss]);

  const toast = useMemo(() => ({
    success: (message, options) => showToast('success', message, options),
    error: (message, options) => showToast('error', message, options),
    warning: (message, options) => showToast('warning', message, options),
    info: (message, options) => showToast('info', message, options)
  }), [showToast]);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div className="cartivo-toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`cartivo-toast cartivo-toast--${item.type} ${item.leaving ? 'cartivo-toast--leaving' : ''}`}
            role={item.type === 'error' ? 'alert' : 'status'}
          >
            <span className="cartivo-toast-icon">
              <ToastIcon type={item.type} />
            </span>
            <div className="cartivo-toast-body">
              <div className="cartivo-toast-title">{item.title}</div>
              <div className="cartivo-toast-message">{item.message}</div>
            </div>
            <button
              type="button"
              className="cartivo-toast-close"
              onClick={() => dismiss(item.id)}
              aria-label="Close notification"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <div
              className="cartivo-toast-progress"
              style={{ animationDuration: `${item.duration}ms` }}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx.toast;
};
