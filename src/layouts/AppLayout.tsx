import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  Bot,
  Bug,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Home,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { BudiqLogo } from '../components/common/BudiqLogo';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/academy', label: 'Academy', icon: BookOpen },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/rewards', label: 'Rewards & XP', icon: Award },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const TOOL_NAV = [
  { to: '/tools/bug-detective', label: 'Bug Detective', icon: Bug },
  { to: '/tools/security-guardian', label: 'Security Guardian', icon: ShieldCheck },
  { to: '/tools/performance-doctor', label: 'Performance Doctor', icon: Gauge },
  { to: '/tools/code-translator', label: 'Code Translator', icon: Languages },
  { to: '/tools/code-repair', label: 'Smart Repair', icon: Wrench },
  { to: '/tools/code-health', label: 'Code Health Score', icon: Activity },
];

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  academy: 'Programming Academy',
  languages: 'Languages',
  practice: 'Practice Hub',
  assessment: 'Assessment Hub',
  assistant: 'AI Assistant',
  rewards: 'Rewards & Growth',
  settings: 'Settings',
  tools: 'AI Code Tools',
  'bug-detective': 'Smart Bug Detective',
  'security-guardian': 'Security Guardian',
  'performance-doctor': 'Performance Doctor',
  'code-translator': 'Code Translator',
  'code-repair': 'Smart Code Repair',
  'code-health': 'Code Health Score',
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead, level, xp } = useProgress();
  const { resolvedTheme, setThemePreference } = useTheme();
  const { notify } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const isSubpage = location.pathname !== '/dashboard';

  const breadcrumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean);
    return parts.map((seg, i) => ({
      label: SEGMENT_LABELS[seg] || seg.toUpperCase(),
      to: '/' + parts.slice(0, i + 1).join('/'),
      isLast: i === parts.length - 1,
    }));
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    notify({ title: 'Signed out', message: 'You have safely exited your BUDIQ workspace.', kind: 'info' });
    navigate('/login');
  };

  const renderSidebarLinks = (isMobile = false) => (
    <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
      <div className="space-y-6">
        <div>
          {(!collapsed || isMobile) && (
            <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
              Workspace
            </p>
          )}
          <nav aria-label="Workspace navigation" className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => isMobile && setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#3A0F34] text-[#DDE3E8] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
                  {(!collapsed || isMobile) && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div>
          {(!collapsed || isMobile) && (
            <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
              AI Code Intelligence
            </p>
          )}
          <nav aria-label="Code intelligence tools" className="space-y-1">
            {TOOL_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => isMobile && setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-gold-bg)] text-[var(--text-primary)] border border-[#EAAA00]/45'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
                  {(!collapsed || isMobile) && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 space-y-2">
        <Link
          to="/"
          onClick={() => isMobile && setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Public Landing</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Log Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a
        href="#app-main"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#EAAA00] focus:px-4 focus:py-2 focus:font-semibold focus:text-[#100D13]"
      >
        Skip to main content
      </a>

      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Sidebar"
        className={`hidden border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:flex lg:flex-col transition-all duration-200 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-4">
          <Link to="/dashboard" aria-label="BUDIQ Dashboard" className="rounded-lg">
            <BudiqLogo variant={collapsed ? 'app' : 'primary'} size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {renderSidebarLinks(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-4">
              <BudiqLogo variant="primary" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] budiq-glass">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              {isSubpage && (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Back</span>
                </button>
              )}

              {/* Breadcrumbs */}
              <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-xs sm:flex">
                <Link to="/dashboard" className="font-medium text-[var(--text-muted)] hover:text-[#EAAA00]">
                  Dashboard
                </Link>
                {breadcrumbs
                  .filter((b) => b.to !== '/dashboard')
                  .map((crumb) => (
                    <span key={crumb.to} className="flex items-center gap-1.5 truncate">
                      <span className="text-[var(--text-muted)]">/</span>
                      {crumb.isLast || crumb.to === '/tools' ? (
                        <span className="truncate font-semibold text-[var(--text-primary)]">
                          {crumb.label}
                        </span>
                      ) : (
                        <Link
                          to={crumb.to}
                          className="truncate text-[var(--text-muted)] hover:text-[#EAAA00]"
                        >
                          {crumb.label}
                        </Link>
                      )}
                    </span>
                  ))}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {isSubpage && (
                <Link
                  to="/dashboard"
                  className="hidden rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-[#EAAA00] md:inline-flex"
                >
                  Dashboard
                </Link>
              )}

              <Link
                to="/rewards"
                className="hidden items-center gap-1.5 rounded-xl border border-[#EAAA00]/30 bg-[var(--accent-gold-bg)] px-2.5 py-1.5 text-xs font-semibold sm:inline-flex"
                title="Level & Total XP"
              >
                <span className="text-[#EAAA00]">Lv.{level}</span>
                <span>{xp} XP</span>
              </Link>

              <button
                type="button"
                onClick={() => setThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark')}
                aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4 text-[#EAAA00]" />
                ) : (
                  <Moon className="h-4 w-4 text-[#3A0F34]" />
                )}
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label={`Notifications (${unreadCount} unread)`}
                  aria-expanded={notifOpen}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EAAA00] px-1 text-[10px] font-bold text-[#100D13]">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="budiq-card absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl p-4 shadow-2xl z-40">
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                      <h2 className="text-sm font-semibold">Notifications</h2>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[#EAAA00] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <ul className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                      {notifications.map((n) => (
                        <li
                          key={n.id}
                          className={`rounded-xl p-2.5 text-xs ${
                            n.read ? 'opacity-70' : 'bg-[var(--bg-elevated)]'
                          }`}
                        >
                          <Link
                            to={n.href || '/dashboard'}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                            }}
                            className="block"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[var(--text-primary)]">{n.title}</span>
                              <span className="text-[10px] text-[var(--text-muted)]">{n.timeAgo}</span>
                            </div>
                            <p className="mt-1 text-[var(--text-secondary)]">{n.description}</p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* User Profile Link */}
              <Link
                to="/settings"
                className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 pr-2.5 pl-1.5 hover:border-[#EAAA00]"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={`${user.name} avatar`}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3A0F34] text-xs font-bold text-[#EAAA00]">
                    {(user?.name || 'B').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="hidden max-w-[110px] truncate text-xs font-semibold md:inline">
                  {user?.name || 'Developer'}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main id="app-main" tabIndex={-1} className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
