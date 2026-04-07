function Empty({
  icon,
  title = 'No Data',
  description,
  action,
  size = 'md',
}) {
  const sizes = {
    sm: { icon: 40, iconInner: 20 },
    md: { icon: 64, iconInner: 32 },
    lg: { icon: 96, iconInner: 48 },
  };

  const sizeStyles = sizes[size] || sizes.md;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 16px',
      textAlign: 'center',
    }}>
      <div style={{
        width: sizeStyles.icon,
        height: sizeStyles.icon,
        borderRadius: '50%',
        backgroundColor: 'var(--color-bg-tertiary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
      }}>
        {icon || (
          <svg style={{ width: sizeStyles.iconInner, height: sizeStyles.iconInner, color: 'var(--color-text-tertiary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <h3 style={{ color: 'var(--color-text-primary)', fontWeight: '600', margin: '0 0 8px 0', fontSize: '16px' }}>
        {title}
      </h3>
      {description && (
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: '320px', marginBottom: '16px', fontSize: '14px' }}>
          {description}
        </p>
      )}
      {action && action}
    </div>
  );
}

export const EmptyStates = {
  noResults: (props) => (
    <Empty
      icon={
        <svg style={{ width: '32px', height: '32px', color: 'var(--color-text-tertiary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      }
      title="No Results Found"
      description="We couldn't find any results matching your search."
      {...props}
    />
  ),
  noLogs: (props) => (
    <Empty
      icon={
        <svg style={{ width: '32px', height: '32px', color: 'var(--color-text-tertiary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      }
      title="No Logs Yet"
      description="New logs will appear here when system activity occurs."
      {...props}
    />
  ),
  error: (props) => (
    <Empty
      icon={
        <svg style={{ width: '32px', height: '32px', color: 'var(--color-error)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      }
      title="Something Went Wrong"
      description="An error occurred while loading data. Please try again."
      {...props}
    />
  ),
  noConnection: (props) => (
    <Empty
      icon={
        <svg style={{ width: '32px', height: '32px', color: 'var(--color-warning)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
        </svg>
      }
      title="Connection Lost"
      description="Unable to connect to the server. Check your connection and try again."
      {...props}
    />
  ),
  unauthorized: (props) => (
    <Empty
      icon={
        <svg style={{ width: '32px', height: '32px', color: 'var(--color-error)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      }
      title="Access Denied"
      description="You don't have permission to view this content."
      {...props}
    />
  ),
};

export default Empty;
