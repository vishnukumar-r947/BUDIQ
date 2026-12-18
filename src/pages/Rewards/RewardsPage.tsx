import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Sparkles, Trophy } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { ALL_LANGUAGES_META } from '../../data/academyData';

export default function RewardsPage() {
  const {
    xp,
    level,
    xpIntoLevel,
    xpForNextLevel,
    streakDays,
    weeklyStreakWeeks,
    badges,
    weeklyActivity,
    topicProgress,
    completedLessonsCount,
    completedChallengesCount,
  } = useProgress();

  const [reportPeriod, setReportPeriod] = useState<'weekly' | 'monthly'>('weekly');

  useEffect(() => {
    document.title = 'Skill Growth & Rewards | BUDIQ';
  }, []);

  const monthlyActivity = [
    { label: 'Week 1', minutes: 180, xp: 840 },
    { label: 'Week 2', minutes: 215, xp: 1020 },
    { label: 'Week 3', minutes: 195, xp: 930 },
    {
      label: 'Week 4',
      minutes: weeklyActivity.reduce((s, d) => s + d.minutes, 0),
      xp: weeklyActivity.reduce((s, d) => s + d.xp, 0),
    },
  ];

  const activeSeries =
    reportPeriod === 'weekly'
      ? weeklyActivity.map((d) => ({ label: d.day, minutes: d.minutes, xp: d.xp }))
      : monthlyActivity;

  const maxXp = Math.max(250, ...activeSeries.map((s) => s.xp));

  const assessments = Object.values(topicProgress).filter((t) => t.assessmentScore !== null);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header className="budiq-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#EAAA00] uppercase">
              Skill Growth &amp; Rewards
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Earned through real coding practice &amp; verified assessments.
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              XP and badges unlock strictly when you complete lessons, solve challenges, run code
              diagnostics, or pass topic evaluations.
            </p>
          </div>
          <div className="rounded-2xl bg-[#3A0F34] px-5 py-4 text-[#DDE3E8]">
            <span className="text-xs text-[#EAAA00]">Current Standing</span>
            <p className="font-display text-2xl font-bold">
              Level {level} · {xp.toLocaleString()} XP
            </p>
            <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-[#DDE3E8]/20">
              <div
                className="h-full rounded-full bg-[#EAAA00]"
                style={{ width: `${Math.round((xpIntoLevel / xpForNextLevel) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Core Reward Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="budiq-card rounded-2xl p-5">
          <Flame className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <p className="mt-3 font-display text-2xl font-bold">{streakDays} Days</p>
          <p className="text-xs text-[var(--text-secondary)]">Daily Learning Streak</p>
        </article>
        <article className="budiq-card rounded-2xl p-5">
          <Trophy className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <p className="mt-3 font-display text-2xl font-bold">{weeklyStreakWeeks} Weeks</p>
          <p className="text-xs text-[var(--text-secondary)]">Weekly Consistency Streak</p>
        </article>
        <article className="budiq-card rounded-2xl p-5">
          <Sparkles className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <p className="mt-3 font-display text-2xl font-bold">{completedLessonsCount}</p>
          <p className="text-xs text-[var(--text-secondary)]">Completed Lessons</p>
        </article>
        <article className="budiq-card rounded-2xl p-5">
          <Award className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <p className="mt-3 font-display text-2xl font-bold">{completedChallengesCount}</p>
          <p className="text-xs text-[var(--text-secondary)]">Completed Challenges</p>
        </article>
      </section>

      {/* Weekly / Monthly Report Chart */}
      <section className="budiq-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Progress Report</h2>
            <p className="text-xs text-[var(--text-muted)]">XP &amp; study minutes breakdown</p>
          </div>
          <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-1">
            {(['weekly', 'monthly'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setReportPeriod(period)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                  reportPeriod === period ? 'bg-[#3A0F34] text-[#DDE3E8]' : ''
                }`}
              >
                {period} Report
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-4 sm:grid-cols-7 items-end gap-3 h-44">
          {activeSeries.map((item) => (
            <div key={item.label} className="flex h-full flex-col items-center justify-end gap-1.5">
              <span className="font-mono text-[11px] text-[#EAAA00]">{item.xp} XP</span>
              <div className="flex w-full max-w-[44px] flex-1 items-end rounded-t-xl bg-[var(--bg-elevated)] p-1">
                <div
                  className="w-full rounded-lg bg-gradient-to-t from-[#3A0F34] to-[#EAAA00]"
                  style={{ height: `${Math.max(12, Math.round((item.xp / maxXp) * 100))}%` }}
                />
              </div>
              <span className="text-xs font-semibold">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Badges & Milestones */}
      <section className="grid gap-6 lg:grid-cols-12">
        <article className="budiq-card rounded-2xl p-6 lg:col-span-7">
          <h2 className="text-lg font-bold">Badges &amp; Achievements</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-2xl border p-4 ${
                  b.unlocked
                    ? 'border-[#EAAA00]/45 bg-[var(--accent-gold-bg)]'
                    : 'border-[var(--border-subtle)] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-[#EAAA00]">{b.category}</span>
                  {b.unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-label="Unlocked" />
                  ) : (
                    <Lock className="h-4 w-4 text-[var(--text-muted)]" aria-label="Locked" />
                  )}
                </div>
                <h3 className="mt-2 text-sm font-bold">{b.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{b.description}</p>
                <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                  {b.unlocked ? `Unlocked ${b.unlockedAt || 'recently'}` : `Goal: ${b.requirement}`}
                </p>
              </div>
            ))}
          </div>
        </article>

        {/* Language Skills + Assessment Performance */}
        <div className="space-y-6 lg:col-span-5">
          <article className="budiq-card rounded-2xl p-6">
            <h2 className="text-lg font-bold">Language-Wise Skills</h2>
            <div className="mt-4 space-y-3">
              {ALL_LANGUAGES_META.map((lang) => {
                const items = Object.values(topicProgress).filter((t) =>
                  t.topicKey.startsWith(`${lang.id}:`)
                );
                const pct =
                  items.length > 0
                    ? Math.round(items.reduce((s, x) => s + x.masteryPercent, 0) / items.length)
                    : 0;
                return (
                  <div key={lang.id}>
                    <div className="flex justify-between text-xs font-medium">
                      <span>{lang.name}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.max(3, pct)}%`, backgroundColor: lang.accentColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="budiq-card rounded-2xl p-6">
            <h2 className="text-lg font-bold">Assessment Performance</h2>
            {assessments.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Complete an Academy topic assessment to view graded performance here.
              </p>
            ) : (
              <table className="mt-3 w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th scope="col" className="pb-2">Topic</th>
                    <th scope="col" className="pb-2">Score</th>
                    <th scope="col" className="pb-2">Attempts</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map((a) => (
                    <tr key={a.topicKey} className="border-b border-[var(--border-subtle)] last:border-0">
                      <td className="py-2 font-medium">{a.topicKey.replace(':', ' · ')}</td>
                      <td className="py-2 font-bold text-[#EAAA00]">{a.assessmentScore}%</td>
                      <td className="py-2">{a.attempts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}
