import { useEffect, useState } from 'react';

const TOAST_TYPES = {
  success: {
    icon: (
      <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    background: 'var(--color-success-subtle)',
    borderColor: 'rgba(52, 199, 89, 0.3)',
    iconColor: 'var(--color-success)',
  },
  error: {
    icon: (
      <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    background: 'var(--color-error-subtle)',
    borderColor: 'rgba(255, 59, 48, 0.3)',
    iconColor: 'var(--color-error)',
  },
  warning: {
    icon: (
      <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    background: 'var(--color-warning-subtle)',
    borderColor: 'rgba(255, 149, 0, 0.3)',
    iconColor: 'var(--color-warning)',
  },
  info: {
    icon: (
      <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    background: 'var(--color-accent-subtle)',
    borderColor: 'rgba(0, 122, 255, 0.3)',
    iconColor: 'var(--color-accent)',
  },
};

function ToastItem({ toast, onRemove }) {
  const [isExiting, setIsExiting] = useState(false);
  const { type = 'info', title, message, duration = 4000 } = toast;
  const config = TOAST_TYPES[type] || TOAST_TYPES.info;

  useEffect(() => {
    const timer = setTimeout(() => {
      handleRemove();
    }, duration);

    return () => clearTimeout(timer);
  }, [toast, duration]);

  function handleRemove() {
    setIsExiting(true);
    setTimeout(() => onRemove(toast.id), 300);
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '16px',
        borderRadius: '12px',
        border: `1px solid ${config.borderColor}`,
        backgroundColor: config.background,
        boxShadow: 'var(--shadow-lg)',
        minWidth: '280px',
        maxWidth: '380px',
        animation: `${isExiting ? 'toastSlideOut' : 'toastSlideIn'} var(--transition-base) ease-${isExiting ? 'in' : 'out'}`,
      }}
    >
      <div style={{ color: config.iconColor, flexShrink: 0 }}>
        {config.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <p style={{ color: 'var(--color-text-primary)', fontWeight: '500', fontSize: '14px', margin: '0 0 4px 0' }}>
            {title}
          </p>
        )}
        {message && (
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', margin: 0 }}>
            {message}
          </p>
        )}
      </div>
      <button
        onClick={handleRemove}
        style={{
          color: 'var(--color-text-tertiary)',
          background: 'none',
          border: 'none',
          padding: '4px',
          cursor: 'pointer',
          borderRadius: '4px',
          transition: 'all var(--transition-fast)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
          e.currentTarget.style.color = 'var(--color-text-primary)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.color = 'var(--color-text-tertiary)';
        }}
      >
        <svg style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

let toastId = 0;
let toastListeners = new Set();

function addToast(toast) {
  const id = ++toastId;
  const newToast = { ...toast, id };
  toastListeners.forEach(listener => listener(newToast));
  return id;
}

function removeToast(id) {
  toastListeners.forEach(listener => listener({ type: 'remove', id }));
}

export function toast(options) {
  if (typeof options === 'string') {
    return addToast({ message: options });
  }
  return addToast(options);
}

toast.success = (message, options = {}) => addToast({ type: 'success', message, ...options });
toast.error = (message, options = {}) => addToast({ type: 'error', message, ...options });
toast.warning = (message, options = {}) => addToast({ type: 'warning', message, ...options });
toast.info = (message, options = {}) => addToast({ type: 'info', message, ...options });

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const listener = (toast) => {
      if (toast.type === 'remove') {
        setToasts(prev => prev.filter(t => t.id !== toast.id));
      } else {
        setToasts(prev => [...prev, toast]);
      }
    };

    toastListeners.add(listener);
    return () => toastListeners.delete(listener);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 50,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onRemove={removeToast} />
      ))}
    </div>
  );
}
