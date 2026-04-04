import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Suspense } from 'react';

const navGroups = [
  {
    title: '监测',
    items: [
      { path: '/dashboard', label: '总览' },
      { path: '/risk-monitor', label: '风险' },
      { path: '/logs', label: '日志' },
      { path: '/agents', label: 'Agent' },
      { path: '/demo', label: '闭环' },
    ],
  },
  {
    title: '策略',
    items: [
      { path: '/trust', label: '信任' },
      { path: '/samples', label: '样本' },
      { path: '/keywords', label: '关键词' },
    ],
  },
  {
    title: '系统',
    items: [{ path: '/settings', label: '设置' }],
  },
];

function SidebarLink({ item, pathname }) {
  const isActive = pathname === item.path;

  return (
    <NavLink
      to={item.path}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        minHeight: '42px',
        padding: '10px 14px',
        borderRadius: '14px',
        fontSize: '15px',
        fontWeight: isActive ? 700 : 600,
        color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
        background: isActive ? 'rgba(0,122,255,0.09)' : 'transparent',
        textDecoration: 'none',
        transition: 'all 0.2s ease',
        letterSpacing: '-0.01em',
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.background = 'var(--color-bg-hover)';
          e.currentTarget.style.color = 'var(--color-text-primary)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--color-text-secondary)';
        }
      }}
    >
      {isActive && (
        <span
          style={{
            position: 'absolute',
            left: 0,
            top: 8,
            bottom: 8,
            width: 4,
            borderRadius: 999,
            background: 'var(--color-accent)',
            boxShadow: '0 0 10px rgba(0,122,255,0.24)',
          }}
        />
      )}
      {item.label}
    </NavLink>
  );
}

export default function MainLayout() {
  const location = useLocation();

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background:
          'radial-gradient(circle at 15% 10%, rgba(0,122,255,0.06), transparent 30%), linear-gradient(180deg, var(--color-bg-primary), var(--color-bg-secondary))',
      }}
    >
      <aside
        style={{
          width: '264px',
          borderRight: '1px solid var(--color-border-default)',
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.4)',
        }}
      >
        <div
          style={{
            padding: '18px 18px 16px',
            borderBottom: '1px solid var(--color-border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, var(--color-accent), #5ac8fa)',
                boxShadow: '0 10px 22px rgba(0,122,255,0.20)',
                flexShrink: 0,
              }}
            />
            <div>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: '17px',
                  color: 'var(--color-text-primary)',
                  letterSpacing: '-0.03em',
                  lineHeight: 1.1,
                }}
              >
                ADDTA
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--color-text-tertiary)',
                  marginTop: 4,
                  lineHeight: 1.3,
                }}
              >
                Adaptive Defense Console
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: '14px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            overflowY: 'auto',
          }}
        >
          {navGroups.map((group) => (
            <div
              key={group.title}
              style={{
                background: 'rgba(255,255,255,0.74)',
                border: '1px solid var(--color-border-subtle)',
                borderRadius: '16px',
                padding: '12px 10px 10px',
                boxShadow: '0 4px 10px rgba(15,23,42,0.02)',
              }}
            >
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--color-text-tertiary)',
                  fontWeight: 800,
                  marginBottom: '8px',
                  padding: '0 8px',
                  letterSpacing: '0.04em',
                }}
              >
                {group.title}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {group.items.map((item) => (
                  <SidebarLink
                    key={item.path}
                    item={item}
                    pathname={location.pathname}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: '14px',
            borderTop: '1px solid var(--color-border-subtle)',
          }}
        >
          <div
            style={{
              borderRadius: '16px',
              padding: '14px',
              background: '#fff',
              border: '1px solid var(--color-border-subtle)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                marginBottom: '7px',
              }}
            >
              <div
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: 999,
                  background: 'var(--color-success)',
                  boxShadow: '0 0 10px rgba(52,199,89,0.35)',
                }}
              />
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: 'var(--color-text-primary)',
                }}
              >
                系统在线
              </span>
            </div>
            <div
              style={{
                fontSize: '11px',
                color: 'var(--color-text-tertiary)',
                lineHeight: 1.5,
              }}
            >
              Last sync · 实时监控中
            </div>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: 'auto' }}>
        <div className="page-container">
          <div className="page-grid-bg" />
          <div className="page-content-layer">
            <Suspense fallback={<div>加载中...</div>}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}