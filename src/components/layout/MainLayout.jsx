import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Suspense, useEffect, useState } from 'react';
import styles from './MainLayout.module.css';

const navGroups = [
  {
    title: '监测中心',
    items: [
      { path: '/dashboard', label: '总览仪表盘' },
      { path: '/risk-monitor', label: '风险监测' },
      { path: '/logs', label: '日志审计' },
      { path: '/agents', label: 'Agent 状态' },
      { path: '/demo', label: '闭环演示' },
    ],
  },
  {
    title: '策略工作台',
    items: [
      { path: '/trust', label: '信任管理' },
      { path: '/samples', label: '样本库' },
      { path: '/keywords', label: '关键词策略' },
    ],
  },
  {
    title: '系统管理',
    items: [{ path: '/settings', label: '系统设置' }],
  },
];

function SidebarLink({ item, onClick }) {
  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      className={({ isActive }) => `${styles.sidebarLink} ${isActive ? styles.sidebarLinkActive : ''}`}
    >
      <span className={styles.sidebarLinkGlow} />
      <span className={styles.sidebarLinkLabel}>{item.label}</span>
    </NavLink>
  );
}

function SidebarContent({ pathname, onNavigate }) {
  const currentItem =
    navGroups.flatMap((group) => group.items).find((item) => pathname.startsWith(item.path)) ??
    navGroups[0].items[0];

  return (
    <>
      <div className={styles.brandBlock}>
        <div className={styles.brandMark}>
          <span className={styles.brandMarkGrid} />
          <span className={styles.brandMarkBeam} />
          <span className={styles.brandMarkGlyph}>
            <span className={styles.brandMarkGlyphBar} />
            <span className={styles.brandMarkGlyphStem} />
          </span>
        </div>
        <div>
          <div className={styles.brandTitle}>ADDTA</div>
          <div className={styles.brandSubtitle}>Adaptive Defense Digital Trust Architecture</div>
        </div>
      </div>

      <div className={styles.currentRouteCard}>
        <div className={styles.currentRouteLabel}>当前模块</div>
        <div className={styles.currentRouteValue}>{currentItem.label}</div>
        <div className={styles.currentRouteHint}>监测、策略与响应在同一个控制台内联动切换。</div>
      </div>

      <div className={styles.navGroupList}>
        {navGroups.map((group) => (
          <section key={group.title} className={styles.navGroup}>
            <div className={styles.navGroupTitle}>{group.title}</div>
            <div className={styles.navItems}>
              {group.items.map((item) => (
                <SidebarLink key={item.path} item={item} onClick={onNavigate} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className={styles.sidebarFooter}>
        <div className={styles.statusRow}>
          <span className={styles.statusDot} />
          <span>系统在线</span>
        </div>
        <div className={styles.sidebarFooterText}>同步状态正常，控制台正在接收实时防护事件。</div>
      </div>
    </>
  );
}

export default function MainLayout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const currentItem =
    navGroups.flatMap((group) => group.items).find((item) => location.pathname.startsWith(item.path)) ??
    navGroups[0].items[0];

  return (
    <div className={styles.shell}>
      <div className={`${styles.backdrop} ${menuOpen ? styles.backdropVisible : ''}`} onClick={() => setMenuOpen(false)} />

      <aside className={styles.sidebar}>
        <SidebarContent pathname={location.pathname} onNavigate={() => setMenuOpen(false)} />
      </aside>

      <aside className={`${styles.mobileSidebar} ${menuOpen ? styles.mobileSidebarOpen : ''}`}>
        <SidebarContent pathname={location.pathname} onNavigate={() => setMenuOpen(false)} />
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="打开导航菜单"
          >
            <span />
            <span />
            <span />
          </button>

          <div className={styles.topbarCopy}>
            <div className={styles.topbarEyebrow}>Security Console</div>
            <div className={styles.topbarTitle}>{currentItem.label}</div>
            <div className={styles.topbarSubtitle}>风险监测、信任策略与处置响应的一体化工作台</div>
          </div>

          <div className={styles.topbarMeta}>
            <div className={styles.metaBadge}>实时联动</div>
            <div className={styles.metaBadgeMuted}>SSE 已连接</div>
          </div>
        </header>

        <div className="page-container">
          <div className="page-grid-bg" />
          <div className="page-content-layer">
            <Suspense fallback={<div className={styles.loadingState}>页面加载中...</div>}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
