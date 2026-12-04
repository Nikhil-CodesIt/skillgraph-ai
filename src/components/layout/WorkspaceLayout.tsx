import {
  Bell,
  Briefcase,
  Compass,
  FileText,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sliders,
  Stethoscope,
  Sun,
  User as UserIcon,
  WifiOff,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAppStore } from "../../app/store";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import { authService } from "../../services";
import { t } from "../../utils/i18n";

interface WorkspaceLayoutProps {
  title: string;
  subtitle?: string;
  breadcrumb: string;
  primaryAction?: ReactNode;
  children: ReactNode;
}

const SEARCH_SHORTCUTS = [
  { label: "Overview Dashboard", keywords: "overview home readiness dashboard", to: "/app/dashboard" },
  { label: "Skill Gap Analysis", keywords: "skill gap matrix heatmap radar proficiency", to: "/app/skill-gap" },
  { label: "AI Skill Prescription Engine", keywords: "prescription doctor practice projects weak skills", to: "/app/prescription" },
  { label: "Learning Roadmap", keywords: "roadmap milestones stages timeline", to: "/app/roadmap" },
  { label: "Career Analysis", keywords: "careers roles benchmark tracks", to: "/app/careers" },
  { label: "Resume Analyzer", keywords: "resume cv ats gemini", to: "/app/resume" },
  { label: "GitHub Analysis", keywords: "github leetcode codechef coding repos", to: "/app/dev-profiles" },
  { label: "Job Opportunities", keywords: "jobs internships fresher roles", to: "/app/opportunities" },
  { label: "Developer Profile", keywords: "profile bio hours graduation", to: "/app/profile" },
  { label: "Settings & Privacy", keywords: "settings export delete dpdp theme", to: "/app/settings" },
];

export function WorkspaceLayout({
  title,
  subtitle,
  breadcrumb,
  primaryAction,
  children,
}: WorkspaceLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const currentUser = useAppStore((s) => s.currentUser);
  const notifications = useAppStore((s) => s.notifications);
  const theme = useAppStore((s) => s.theme);
  const locale = useAppStore((s) => s.locale);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setLocale = useAppStore((s) => s.setLocale);
  const resetSessionState = useAppStore((s) => s.resetSessionState);

  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { to: "/app/dashboard", label: locale === "en" ? "Overview" : t(locale, "navDashboard"), icon: LayoutDashboard },
    { to: "/app/careers", label: locale === "en" ? "Career Analysis" : t(locale, "navCareers"), icon: Compass },
    { to: "/app/skill-gap", label: locale === "en" ? "Skill Gap Analysis" : t(locale, "navSkillGap"), icon: Sliders },
    { to: "/app/prescription", label: locale === "en" ? "AI Skill Prescription" : "AI प्रिस्क्रिप्शन", icon: Stethoscope },
    { to: "/app/roadmap", label: locale === "en" ? "Learning Roadmap" : t(locale, "navRoadmap"), icon: MapIcon },
    { to: "/app/resume", label: locale === "en" ? "Resume Analyzer" : t(locale, "navResume"), icon: FileText },
    { to: "/app/dev-profiles", label: locale === "en" ? "GitHub Analysis" : t(locale, "navDevProfiles"), icon: GitBranch },
    { to: "/app/opportunities", label: locale === "en" ? "Job Opportunities" : t(locale, "navOpportunities"), icon: Briefcase },
    { to: "/app/profile", label: locale === "en" ? "Developer Profile" : t(locale, "navProfile"), icon: UserIcon },
    { to: "/app/notifications", label: t(locale, "navNotifications"), icon: Bell, badge: unreadCount },
    { to: "/app/settings", label: t(locale, "navSettings"), icon: Settings },
  ];

  const matchingShortcuts = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_SHORTCUTS.filter(
      (s) => s.label.toLowerCase().includes(q) || s.keywords.includes(q)
    ).slice(0, 5);
  }, [quickSearch]);

  const handleLogout = async () => {
    await authService.logout();
    resetSessionState();
    navigate("/");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchingShortcuts[0]) {
      navigate(matchingShortcuts[0].to);
      setQuickSearch("");
      setSearchFocused(false);
      return;
    }
    const q = quickSearch.trim().toLowerCase();
    if (!q) return;
    if (q.includes("job") || q.includes("intern") || q.includes("opportun")) {
      navigate("/app/opportunities");
    } else if (q.includes("resume") || q.includes("cv")) {
      navigate("/app/resume");
    } else if (q.includes("git") || q.includes("leet") || q.includes("code")) {
      navigate("/app/dev-profiles");
    } else if (q.includes("prescrip") || q.includes("practice") || q.includes("project")) {
      navigate("/app/prescription");
    } else if (q.includes("road") || q.includes("learn")) {
      navigate("/app/roadmap");
    } else {
      navigate("/app/skill-gap");
    }
    setQuickSearch("");
    setSearchFocused(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#101D3A] text-slate-100">
      <div>
        {/* Brand Lockup */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3478F6]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="currentColor">
                <rect x="4" y="13" width="3.5" height="7" rx="1" />
                <rect x="10.25" y="8" width="3.5" height="12" rx="1" />
                <rect x="16.5" y="4" width="3.5" height="16" rx="1" />
              </svg>
            </span>
            <span className="font-display text-base font-bold tracking-tight text-white">
              SkillGraph AI
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Workspace navigation" className="space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-[#3478F6] text-white"
                      : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                  }`
                }
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 opacity-90" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-[#E05252] px-1.5 font-mono text-[11px] font-bold tabular-nums text-white">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}

          {currentUser && (currentUser.role === "mentor" || currentUser.role === "admin") ? (
            <NavLink
              to="/app/mentor"
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `mt-2 flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[#8657E8] text-white"
                    : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                }`
              }
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t(locale, "navMentor")}</span>
            </NavLink>
          ) : null}
        </nav>
      </div>

      {/* Bottom Controls & User Account */}
      <div className="space-y-3 border-t border-white/10 p-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "hi" : "en")}
            aria-label="Toggle English or Hindi language"
            className="flex-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
          >
            {locale === "en" ? "English · EN" : "हिन्दी · HI"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>
        </div>

        {currentUser ? (
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3478F6] text-xs font-bold text-white">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{currentUser.fullName}</p>
                <p className="truncate text-[11px] text-slate-400">
                  {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--sg-bg)] text-[var(--sg-text)]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop Navy Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#E3E8F0] dark:border-[#203258] lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen ? (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-50 w-72 max-w-[85vw]">{sidebarContent}</aside>
          </div>
        ) : null}

        {/* Main Workspace Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Navigation Bar */}
          <header className="sticky top-0 z-30 border-b border-[var(--sg-border)] bg-[var(--sg-surface)]/95 backdrop-blur-md">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation menu"
                  className="rounded-lg border border-[var(--sg-border)] p-2 text-[var(--sg-text-secondary)] lg:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>

                <form onSubmit={handleSearchSubmit} className="relative hidden w-full max-w-md sm:block">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sg-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={quickSearch}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="Search skill gap, prescription, roadmap, jobs..."
                    aria-label="Global workspace search"
                    className="w-full rounded-lg border border-[var(--sg-border)] bg-[var(--sg-bg)] py-2 pl-9 pr-3 text-xs text-[var(--sg-text)] placeholder:text-[var(--sg-text-muted)] focus:border-[var(--sg-primary)] focus:bg-[var(--sg-surface)] focus:outline-none"
                  />
                  {searchFocused && matchingShortcuts.length > 0 ? (
                    <div className="absolute left-0 right-0 top-full z-40 mt-1.5 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] p-1.5 shadow-lg">
                      {matchingShortcuts.map((shortcut) => (
                        <button
                          key={shortcut.to}
                          type="button"
                          onMouseDown={() => {
                            navigate(shortcut.to);
                            setQuickSearch("");
                          }}
                          className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-medium text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)]"
                        >
                          <span>{shortcut.label}</span>
                          <span className="text-[11px] text-[var(--sg-text-muted)]">Open →</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </form>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] text-[var(--sg-text-secondary)] hover:bg-[var(--sg-surface-muted)]"
                >
                  {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </button>

                <Link
                  to="/app/notifications"
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] text-[var(--sg-text-secondary)] hover:bg-[var(--sg-surface-muted)]"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded bg-[#E05252] px-1 font-mono text-[10px] font-bold tabular-nums text-white">
                      {unreadCount}
                    </span>
                  ) : null}
                </Link>

                {currentUser ? (
                  <Link
                    to="/app/profile"
                    className="hidden items-center gap-2.5 rounded-lg border border-[var(--sg-border)] bg-[var(--sg-surface)] py-1 pl-1.5 pr-3 hover:bg-[var(--sg-surface-muted)] sm:flex"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#101D3A] text-xs font-bold text-white dark:bg-[#3478F6]">
                      {currentUser.fullName.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-left leading-tight">
                      <span className="block text-xs font-semibold text-[var(--sg-text)]">
                        {currentUser.fullName.split(" ")[0]}
                      </span>
                      <span className="block text-[10px] capitalize text-[var(--sg-text-muted)]">
                        {currentUser.role}
                      </span>
                    </span>
                  </Link>
                ) : null}
              </div>
            </div>
          </header>

          {!isOnline ? (
            <div
              role="status"
              className="flex items-center justify-between gap-3 border-b border-[#E9A23B]/40 bg-[#E9A23B]/15 px-4 py-2 text-xs text-[var(--sg-text)] sm:px-6 lg:px-8"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <WifiOff className="h-3.5 w-3.5 text-[#E9A23B]" />
                You are currently offline. Local workspace calculations remain active; live AI &amp; GitHub checks require connectivity.
              </span>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="font-semibold underline whitespace-nowrap"
              >
                Retry
              </button>
            </div>
          ) : null}

          <motion.main
            id="main-content"
            key={location.pathname}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
          >
            {/* Contextual Page Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[var(--sg-border)] pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium text-[var(--sg-text-muted)]">{breadcrumb}</p>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--sg-text)] sm:text-[28px]">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="mt-1 text-sm text-[var(--sg-text-muted)]">{subtitle}</p>
                ) : null}
              </div>
              {primaryAction ? <div className="shrink-0">{primaryAction}</div> : null}
            </div>

            {children}
          </motion.main>
        </div>
      </div>
    </div>
  );
}
