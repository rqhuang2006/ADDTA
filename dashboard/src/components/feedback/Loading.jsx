export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: { width: '16px', height: '16px' },
    md: { width: '24px', height: '24px' },
    lg: { width: '40px', height: '40px' },
    xl: { width: '64px', height: '64px' },
  };

  const sizeStyle = sizes[size] || sizes.md;

  return (
    <div
      style={{
        ...sizeStyle,
        border: '2px solid rgba(0, 0, 0, 0.08)',
        borderTopColor: 'var(--color-accent)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
      className={className}
      role="status"
      aria-label="Loading"
    />
  );
}

export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      backdropFilter: 'blur(4px)',
    }}>
      <div style={{ textAlign: 'center' }}>
        <Spinner size="xl" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>{message}</p>
      </div>
    </div>
  );
}

export function LoadingOverlay({ visible, message = 'Loading...' }) {
  if (!visible) return null;

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 10,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.7)',
      backdropFilter: 'blur(2px)',
      borderRadius: 'inherit',
    }}>
      <div style={{ textAlign: 'center' }}>
        <Spinner size="lg" style={{ margin: '0 auto 12px' }} />
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>{message}</p>
      </div>
    </div>
  );
}

export function Skeleton({ className, style, variant = 'rect' }) {
  const variants = {
    rect: { borderRadius: '10px' },
    circle: { borderRadius: '50%' },
    text: { borderRadius: '4px', height: '16px' },
    headline: { borderRadius: '6px', height: '32px' },
  };

  const baseStyle = {
    background: 'linear-gradient(90deg, var(--color-bg-tertiary) 0%, #e5e5e5 50%, var(--color-bg-tertiary) 100%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
    ...variants[variant],
    ...style,
  };

  return <div className={className} style={baseStyle} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <div style={{
      backgroundColor: 'var(--color-bg-elevated)',
      borderRadius: '16px',
      padding: '20px',
      border: '1px solid rgba(0, 0, 0, 0.06)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
        <Skeleton style={{ width: '48px', height: '48px' }} variant="circle" />
        <Skeleton style={{ width: '64px', height: '24px' }} />
      </div>
      <Skeleton style={{ width: '96px', height: '16px', marginBottom: '8px' }} />
      <Skeleton style={{ width: '128px', height: '24px' }} />
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 16px' }}>
      <Skeleton style={{ width: '64px', height: '16px' }} />
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-bg-tertiary)' }} />
      <Skeleton style={{ flex: 1, height: '16px' }} />
      <Skeleton style={{ width: '80px', height: '16px' }} />
    </div>
  );
}

export default Spinner;
