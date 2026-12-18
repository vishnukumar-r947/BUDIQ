import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Bug,
  CheckCircle2,
  Clock,
  Flame,
  Gauge,
  Languages,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { Button, SeverityBadge } from '../../components/common/UIPrimitives';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../context/ProgressContext';
import { ALL_LANGUAGES_META } from '../../data/academyData';
import { CODE_TOOLS_META } from '../../data/toolsData';

const TOOL_ICONS = {
  'bug-detective': Bug,
  'security-guardian': ShieldCheck,
  'performance-doctor': Gauge,
  'code-translator': Languages,
  'code-repair': Wrench,
  'code-health': Activity,
};

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    xp,
    level,
    xpIntoLevel,
    xpForNextLevel,
    streakDays,
    dailyMinutesCompleted,
    preferences,
    topicProgress,
    recentReviews,
    weeklyActivity,
    badges,
  } = useProgress();

  const [viewMode, setViewMode] = useState<'ready' | 'loading' | 'empty' | 'error'>('ready');

  useEffect(() => {
    document.title = 'Dashboard | BUDIQ';
  }, []);

  const dailyPct = Math.min(100, Math.round((dailyMinutesCompleted / preferences.dailyGoalMinutes) * 100));
  const maxWeeklyMinutes = Math.max(60, ...weeklyActivity.map((d) => d.minutes));

  const languageOverview = ALL_LANGUAGES_META.slice(0, 5).map((lang) => {
    const entries = Object.values(topicProgress).filter((t) => t.topicKey.startsWith(`${lang.id}:`));
    const avg =
      entries.length > 0
        ? Math.round(entries.reduce((s, e) => s + e.masteryPercent, 0) / entries.length)
        : 0;
    return { ...lang, mastery: avg };
  });

  if (viewMode === 'loading') {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex justify-end">
          <Button size="sm" variant="outline" onClick={() => setViewMode('ready')}>
            Restore Live Dashboard
          </Button>
        </div>
        <StateNotice
          kind="loading"
          title="Synchronizing BUDIQ Telemetry"
          message="Loading your Academy topic mastery, streak counter, and recent code reviews…"
        />
      </div>
    );
  }

  if (viewMode === 'error') {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <StateNotice
          kind="error"
          title="Unable to Reach Remote Sync Service"
          message="Simulated network interruption state. Your local progress remains safely persisted."
          actionLabel="Retry Connection"
          onAction={() => setViewMode('ready')}
        />
      </div>
    );
  }

  if (viewMode === 'empty') {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <StateNotice
          kind="empty"
          title="No Learning Activity Recorded Yet"
          message="Simulated fresh-account state. Start an Academy topic or run a Code Intelligence scan to populate your workspace."
          actionLabel="Restore Demo Activity"
          onAction={() => setViewMode('ready')}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* 1. WELCOME SECTION */}
      <section className="budiq-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold-bg)] px-3 py-1 text-xs font-semibold text-[#EAAA00]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{user?.roleTitle || 'BUDIQ Workspace'}</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Welcome back, {user?.name || 'Developer'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
              Think Smarter. Code Better. You are {xpForNextLevel - xpIntoLevel} XP away from Level{' '}
              {level + 1}. Pick up your active JavaScript Loops drill or scan a new snippet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/academy/javascript/js-loops">
              <Button icon={<BookOpen className="h-4 w-4" />}>Continue Learning</Button>
            </Link>
            <Link to="/tools/bug-detective">
              <Button variant="outline" icon={<Bug className="h-4 w-4" />}>
                Analyze Code
              </Button>
            </Link>
          </div>
        </div>

        {/* Subtle State Tester Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
          <span>Dashboard state preview:</span>
          {(['ready', 'loading', 'empty', 'error'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`rounded-lg px-2.5 py-1 capitalize cursor-pointer ${
                viewMode === mode
                  ? 'bg-[#3A0F34] text-[#DDE3E8]'
                  : 'bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </section>

      {/* 2, 3, 4, 5. CORE KPI CARDS */}
      <section aria-label="Learning metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 2. Daily Learning Progress */}
        <article className="budiq-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">Daily Goal Progress</span>
            <Clock className="h-4 w-4 text-[#EAAA00]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold">
            {dailyMinutesCompleted} / {preferences.dailyGoalMinutes} min
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div className="h-full rounded-full bg-[#EAAA00]" style={{ width: `${dailyPct}%` }} />
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">{dailyPct}% of daily target</p>
        </article>

        {/* 3. Current Learning Streak */}
        <article className="budiq-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">Current Streak</span>
            <Flame className="h-4 w-4 text-[#EAAA00]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold">{streakDays} Days</p>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            Consistent practice keeps recall sharp across topics.
          </p>
        </article>

        {/* 4. Total XP */}
        <article className="budiq-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">Total Earned XP</span>
            <Sparkles className="h-4 w-4 text-[#EAAA00]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold">{xp.toLocaleString()} XP</p>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            Earned strictly via completed lessons, challenges, &amp; scans.
          </p>
        </article>

        {/* 5. Current Level */}
        <article className="budiq-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">Current Level</span>
            <Award className="h-4 w-4 text-[#EAAA00]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold">Level {level}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3A0F34] to-[#EAAA00]"
              style={{ width: `${Math.round((xpIntoLevel / xpForNextLevel) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {xpIntoLevel} / {xpForNextLevel} XP to Level {level + 1}
          </p>
        </article>
      </section>

      {/* 12. RECOMMENDED NEXT TOPIC + 13. AI ASSISTANT SHORTCUT */}
      <section className="grid gap-5 lg:grid-cols-12">
        <article className="budiq-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
          <div>
            <span className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">
              Recommended Next Learning Topic
            </span>
            <h2 className="mt-2 text-xl font-bold">JavaScript · Loops &amp; Array Iteration</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Current mastery: 52%. Detected weak concept: <strong>Loop boundary conditions</strong>.
              Complete the remaining Practice &amp; Assessment stages to unlock full topic mastery.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to="/academy/javascript/js-loops">
              <Button size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                Resume Topic
              </Button>
            </Link>
            <Link to="/academy/practice" className="text-xs font-semibold text-[#EAAA00] hover:underline">
              Or open Practice Hub →
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3E8]/15 bg-[#3A0F34] p-6 text-[#DDE3E8] lg:col-span-5">
          <div>
            <div className="flex items-center gap-2.5">
              <Bot className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">
                AI Personal Assistant
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold">Need a concept breakdown?</h2>
            <p className="mt-2 text-sm text-[#DDE3E8]/80">
              Ask Programming Mentor for line-by-line code help or switch to General Doubt Assistant
              for study guidance.
            </p>
          </div>
          <div className="mt-5 flex gap-2.5">
            <Link to="/assistant">
              <Button size="sm">Open AI Assistant</Button>
            </Link>
          </div>
        </article>
      </section>

      {/* 7. SIX AI CODE INTELLIGENCE SHORTCUTS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Six AI Code Intelligence Modules</h2>
          <span className="text-xs text-[var(--text-muted)]">Modular non-executing analyzers</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CODE_TOOLS_META.map((tool) => {
            const Icon = TOOL_ICONS[tool.id];
            return (
              <Link
                key={tool.id}
                to={tool.route}
                className="budiq-card group rounded-2xl p-5 transition-all hover:border-[#EAAA00]/60"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3A0F34] text-[#EAAA00]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[#EAAA00]" />
                </div>
                <h3 className="mt-3.5 text-base font-semibold">{tool.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {tool.shortDesc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. PROGRAMMING SKILL OVERVIEW + 11. WEEKLY PROGRESS CHART */}
      <section className="grid gap-6 lg:grid-cols-12">
        <article className="budiq-card rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Programming Skill Overview</h2>
            <Link to="/academy/languages" className="text-xs font-semibold text-[#EAAA00] hover:underline">
              All 8 Languages
            </Link>
          </div>
          <div className="mt-4 space-y-3.5">
            {languageOverview.map((lang) => (
              <div key={lang.id}>
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>{lang.name}</span>
                  <span>{lang.mastery}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(4, lang.mastery)}%`, backgroundColor: lang.accentColor }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="budiq-card rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Weekly Progress Chart</h2>
              <p className="text-xs text-[var(--text-muted)]">Focused study minutes &amp; XP across 7 days</p>
            </div>
            <Link to="/rewards" className="text-xs font-semibold text-[#EAAA00] hover:underline">
              Full Report →
            </Link>
          </div>

          <figure className="mt-6">
            <div className="grid grid-cols-7 items-end gap-2 sm:gap-4 h-44 pt-4">
              {weeklyActivity.map((point) => {
                const heightPct = Math.round((point.minutes / maxWeeklyMinutes) * 100);
                return (
                  <div key={point.day} className="flex h-full flex-col items-center justify-end gap-2">
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">{point.minutes}m</span>
                    <div className="relative flex w-full max-w-[38px] flex-1 items-end rounded-t-xl bg-[var(--bg-elevated)] p-1">
                      <div
                        className="w-full rounded-lg bg-gradient-to-t from-[#3A0F34] to-[#EAAA00]"
                        style={{ height: `${Math.max(12, heightPct)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium">{point.day}</span>
                  </div>
                );
              })}
            </div>
            <figcaption className="mt-3 text-xs text-[var(--text-muted)]">
              Total this week: {weeklyActivity.reduce((s, d) => s + d.minutes, 0)} minutes and{' '}
              {weeklyActivity.reduce((s, d) => s + d.xp, 0)} XP earned.
            </figcaption>
          </figure>
        </article>
      </section>

      {/* 8. ACADEMY SHORTCUTS + 9. RECENT CODE REVIEWS + 10. RECENT ACTIVITY + 14. ACHIEVEMENTS */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* 9. Recent Code Reviews */}
        <article className="budiq-card rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent Code Reviews</h2>
            <Link to="/tools/bug-detective" className="text-xs font-semibold text-[#EAAA00] hover:underline">
              New Scan
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {recentReviews.slice(0, 4).map((rev) => (
              <li
                key={rev.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#EAAA00]">
                    {rev.toolName} · {rev.language}
                  </span>
                  {rev.severity ? (
                    <SeverityBadge severity={rev.severity} />
                  ) : (
                    <span className="text-xs font-bold text-emerald-500">{rev.score}/100</span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold">{rev.title}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{rev.summary}</p>
              </li>
            ))}
          </ul>
        </article>

        {/* 10. Recent Learning Activity + 8. Academy Shortcuts + 14. Achievements */}
        <div className="space-y-6 lg:col-span-6">
          <article className="budiq-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Academy Shortcuts &amp; Recent Activity</h2>
              <Link to="/academy" className="text-xs font-semibold text-[#EAAA00] hover:underline">
                Open Academy
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {ALL_LANGUAGES_META.map((lang) => (
                <Link
                  key={lang.id}
                  to={`/academy/${lang.id}`}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold hover:border-[#EAAA00]"
                >
                  {lang.name}
                </Link>
              ))}
            </div>
            <ul className="mt-4 space-y-2 text-xs">
              {Object.values(topicProgress).map((tp) => (
                <li
                  key={tp.topicKey}
                  className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3.5 py-2.5"
                >
                  <span className="font-medium">{tp.topicKey.replace(':', ' · ')}</span>
                  <span className="font-semibold text-[#EAAA00]">{tp.masteryPercent}% mastery</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="budiq-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Achievements &amp; Badges</h2>
              <Link to="/rewards" className="text-xs font-semibold text-[#EAAA00] hover:underline">
                View All
              </Link>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {badges.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                    b.unlocked
                      ? 'border-[#EAAA00]/40 bg-[var(--accent-gold-bg)]'
                      : 'border-[var(--border-subtle)] opacity-60'
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      b.unlocked ? 'text-[#EAAA00]' : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">{b.title}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{b.requirement}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
