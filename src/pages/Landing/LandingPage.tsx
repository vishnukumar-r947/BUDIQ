import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Bug,
  CheckCircle2,
  Code2,
  Compass,
  Flame,
  Gauge,
  Languages,
  Layers,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { BudiqLogo } from '../../components/common/BudiqLogo';
import { Button, CodeBlock } from '../../components/common/UIPrimitives';
import { ConfirmDialog } from '../../components/common/DialogsAndStates';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { ALL_LANGUAGES_META } from '../../data/academyData';
import { CODE_TOOLS_META } from '../../data/toolsData';

gsap.registerPlugin(ScrollTrigger);

const HeroNeuralScene = lazy(() => import('../../three/HeroNeuralScene'));
const CURRENT_YEAR = new Date().getFullYear();

const PROBLEM_CARDS = [
  {
    title: 'Code That Feels Like a Maze',
    description:
      'Developers often inherit dense functions or unfamiliar repositories without clear line-by-line mental models.',
    icon: Code2,
  },
  {
    title: 'Hours Lost to Subtle Bugs',
    description:
      'Off-by-one boundaries, unguarded nulls, and silent security risks hide behind passing happy-path checks.',
    icon: Bug,
  },
  {
    title: 'Learning Without a Roadmap',
    description:
      'Jumping between disconnected tutorials creates syntax familiarity without structured mastery or real recall.',
    icon: Compass,
  },
  {
    title: 'Generic, Uncontextual Help',
    description:
      'Static search answers rarely connect what you are debugging right now with what you need to learn next.',
    icon: Bot,
  },
];

const TOOL_ICON_MAP = {
  'bug-detective': Bug,
  'security-guardian': ShieldCheck,
  'performance-doctor': Gauge,
  'code-translator': Languages,
  'code-repair': Wrench,
  'code-health': Activity,
};

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Sign Up & Set Your Baseline',
    detail: 'Create an account with email or Google OAuth and choose your active developer track.',
  },
  {
    step: '02',
    title: 'Choose Your Learning Goals',
    detail: 'Select from C, C++, Java, Python, JavaScript, HTML, CSS, and SQL across 3 skill tiers.',
  },
  {
    step: '03',
    title: 'Learn & Practice in Context',
    detail: 'Move through Learn, Explore, Practice, Topic-Locked Questions, Challenges, and Assessment.',
  },
  {
    step: '04',
    title: 'Analyze & Repair Real Code',
    detail: 'Run BUDIQ’s 6 AI Code Intelligence modules and approve or reject repairs safely.',
  },
  {
    step: '05',
    title: 'Track Mastery & Streaks',
    detail: 'Earn XP, maintain streaks, unlock badges, and close weak concepts detected in evaluations.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { resolvedTheme, setThemePreference, effectiveReducedMotion } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeToolIdx, setActiveToolIdx] = useState(0);
  const [infoModal, setInfoModal] = useState<{ title: string; body: string } | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'BUDIQ — Think Smarter. Code Better.';
  }, []);

  useEffect(() => {
    if (effectiveReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, [effectiveReducedMotion]);

  const activeTool = CODE_TOOLS_META[activeToolIdx];

  return (
    <div ref={pageRef} className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a
        href="#landing-main"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#EAAA00] focus:px-4 focus:py-2 focus:font-semibold focus:text-[#100D13]"
      >
        Skip to main content
      </a>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] budiq-glass">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" aria-label="BUDIQ Home" className="rounded-lg">
            <BudiqLogo variant="primary" size="md" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a href="#problem" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Why BUDIQ
            </a>
            <a href="#features" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              6 AI Tools
            </a>
            <a href="#academy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Academy
            </a>
            <a href="#assistant" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Mentor
            </a>
            <a href="#how-it-works" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              How It Works
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={() => setThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4 text-[#EAAA00]" /> : <Moon className="h-4 w-4 text-[#3A0F34]" />}
            </button>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Log In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] md:hidden cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:hidden">
            <nav aria-label="Mobile" className="flex flex-col gap-3 text-sm font-medium">
              <a href="#problem" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Why BUDIQ
              </a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                6 AI Code Tools
              </a>
              <a href="#academy" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Programming Academy
              </a>
              <a href="#assistant" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                AI Personal Assistant
              </a>
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  onClick={() => setThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="rounded-xl border border-[var(--border-strong)] px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  Theme: {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
                </button>
                <Link to={isAuthenticated ? '/dashboard' : '/signup'} onClick={() => setMobileMenuOpen(false)}>
                  <Button size="sm">{isAuthenticated ? 'Dashboard' : 'Get Started'}</Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="landing-main" tabIndex={-1}>
        {/* 1. CINEMATIC HERO */}
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                resolvedTheme === 'dark'
                  ? 'radial-gradient(circle at 72% 28%, rgba(58,15,52,0.75), transparent 52%), radial-gradient(circle at 20% 75%, rgba(234,170,0,0.12), transparent 45%)'
                  : 'radial-gradient(circle at 72% 28%, rgba(58,15,52,0.10), transparent 52%), radial-gradient(circle at 20% 75%, rgba(234,170,0,0.14), transparent 45%)',
            }}
            aria-hidden="true"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                <Sparkles className="h-3.5 w-3.5 text-[#EAAA00]" aria-hidden="true" />
                <span>AI-Powered Developer Intelligence &amp; Learning Platform</span>
              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Think Smarter.{' '}
                <span className="bg-gradient-to-r from-[#EAAA00] via-[#f5c747] to-[#DDE3E8] bg-clip-text text-transparent dark:to-[#DDE3E8]">
                  Code Better.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                BUDIQ unifies six specialized AI code diagnostics with an 8-language Programming
                Academy and an adaptive mentor — turning every bug you inspect and every lesson
                you practice into measurable engineering mastery.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to={isAuthenticated ? '/dashboard' : '/signup'}>
                  <Button size="lg" icon={<ArrowRight className="h-4 w-4" />}>
                    {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
                  </Button>
                </Link>
                <a href="#features">
                  <Button variant="outline" size="lg">
                    Explore Features
                  </Button>
                </a>
              </div>

              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-6">
                <div>
                  <dt className="text-xs font-medium text-[var(--text-muted)]">AI Modules</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">6 Tools</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--text-muted)]">Academy Tracks</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">8 Languages</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--text-muted)]">Topic Flow</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-[#EAAA00]">7 Stages</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <div className="budiq-card relative overflow-hidden rounded-3xl p-3 sm:p-5">
                <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-[var(--border-subtle)] budiq-glass px-3 py-1 text-xs font-medium">
                  <span className="h-2 w-2 rounded-full bg-[#EAAA00]" aria-hidden="true" />
                  <span>Neural Core · Interactive 3D</span>
                </div>
                <Suspense
                  fallback={
                    <div className="flex h-[360px] flex-col items-center justify-center gap-3">
                      <BudiqLogo variant="animated" size="lg" />
                      <p className="text-xs text-[var(--text-muted)]">Initializing 3D Neural Core…</p>
                    </div>
                  }
                >
                  <HeroNeuralScene
                    reducedMotion={effectiveReducedMotion}
                    theme={resolvedTheme}
                  />
                </Suspense>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                    <span className="text-[var(--text-muted)]">Bug Shield</span>
                    <p className="mt-0.5 font-semibold">Root-Cause Trace</p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                    <span className="text-[var(--text-muted)]">Topic Engine</span>
                    <p className="mt-0.5 font-semibold">Zero Off-Topic Drift</p>
                  </div>
                  <div className="col-span-2 rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-xs sm:col-span-1">
                    <span className="text-[var(--text-muted)]">Repair Policy</span>
                    <p className="mt-0.5 font-semibold text-[#EAAA00]">User-Approved Diffs</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. THE PROBLEM */}
        <section id="problem" className="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-[#EAAA00] uppercase">The Problem</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
              Writing code is easy to start — mastering it without guidance is hard.
            </h2>
            <p className="mt-3 text-[var(--text-secondary)]">
              Modern learners and engineers bounce between isolated editors, cryptic stack traces, and
              scattered tutorials that never connect diagnosis to long-term skill growth.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEM_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article key={card.title} className="budiq-card rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3A0F34] text-[#EAAA00]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {card.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. THE BUDIQ SOLUTION */}
        <section className="reveal-section border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.2em] text-[#EAAA00] uppercase">The BUDIQ Solution</p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                Code Intelligence meets Personalized Mastery in one workspace.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Instead of handing you opaque black-box answers, BUDIQ explains why a flaw happens,
                lets you approve or reject every proposed repair, and links your weak spots directly
                to structured Academy practice.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  'Explain unfamiliar code line by line before modifying anything',
                  'Catch security and O(n²) performance bottlenecks early',
                  'Practice inside topic-locked lessons with adaptive revision',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="budiq-card rounded-2xl p-5">
                <span className="text-xs font-mono text-[#EAAA00]">01 / DIAGNOSE</span>
                <h3 className="mt-2 text-base font-semibold">Inspect &amp; Score</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Scan snippets for bugs, CWE risks, complexity hotspots, and overall Code Health.
                </p>
              </div>
              <div className="budiq-card rounded-2xl p-5">
                <span className="text-xs font-mono text-[#EAAA00]">02 / UNDERSTAND</span>
                <h3 className="mt-2 text-base font-semibold">Translate &amp; Repair</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Read plain-English line explanations and inspect diff patches before applying.
                </p>
              </div>
              <div className="budiq-card rounded-2xl p-5">
                <span className="text-xs font-mono text-[#EAAA00]">03 / MASTER</span>
                <h3 className="mt-2 text-base font-semibold">Practice &amp; Assess</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Reinforce concepts with 7-stage Academy topics, XP milestones, and AI mentorship.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. SIX AI CODE INTELLIGENCE FEATURES */}
        <section id="features" className="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#EAAA00] uppercase">
                Six AI Code Intelligence Modules
              </p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                Every angle of code quality, engineered as a dedicated tool.
              </h2>
            </div>
            <Link to={isAuthenticated ? activeTool.route : '/signup'}>
              <Button variant="outline" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                Try {activeTool.name}
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              {CODE_TOOLS_META.map((tool, index) => {
                const Icon = TOOL_ICON_MAP[tool.id];
                const isSelected = index === activeToolIdx;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveToolIdx(index)}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#EAAA00] bg-[var(--accent-gold-bg)] shadow-md'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#3A0F34] text-[#EAAA00]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-display text-sm font-semibold">{tool.name}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {tool.shortDesc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="budiq-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#EAAA00]">
                    Interactive Preview · {activeTool.name}
                  </span>
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-xs">
                    {activeTool.defaultLanguage}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{activeTool.shortDesc}</p>
                <div className="mt-4">
                  <CodeBlock
                    code={activeTool.sampleCode}
                    language={activeTool.defaultLanguage}
                    title={activeTool.name}
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                <span>Modular AI service layer · Safe non-executing analysis</span>
                <Link
                  to={isAuthenticated ? activeTool.route : '/login'}
                  className="font-semibold text-[#EAAA00] hover:underline"
                >
                  Open Module →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. PROGRAMMING ACADEMY */}
        <section id="academy" className="reveal-section border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.2em] text-[#EAAA00] uppercase">
                Programming Academy
              </p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                Eight core languages. Seven-stage mastery per topic.
              </h2>
              <p className="mt-3 text-[var(--text-secondary)]">
                Every topic enforces strict topic alignment — if you are studying Java loops, every
                exercise, challenge, and assessment question tests Java loops.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {ALL_LANGUAGES_META.map((lang) => (
                <Link
                  key={lang.id}
                  to={isAuthenticated ? `/academy/${lang.id}` : '/signup'}
                  className="budiq-card group flex flex-col items-center justify-center rounded-2xl p-4 text-center transition-transform hover:-translate-y-1"
                >
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-bold text-[#100D13]"
                    style={{ backgroundColor: lang.accentColor }}
                  >
                    {lang.name.slice(0, 3).toUpperCase()}
                  </span>
                  <span className="mt-2.5 font-display text-sm font-semibold">{lang.name}</span>
                  <span className="mt-0.5 text-[11px] text-[var(--text-muted)]">{lang.category}</span>
                </Link>
              ))}
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {[
                '1. Learn',
                '2. Explore',
                '3. Practice',
                '4. Topic Questions',
                '5. Challenges',
                '6. Assessment',
                '7. Evaluation',
              ].map((stage) => (
                <div
                  key={stage}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-3 text-center text-xs font-semibold"
                >
                  {stage}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. AI PERSONAL ASSISTANT & 7. SKILL GROWTH */}
        <section id="assistant" className="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* AI Assistant Card */}
            <article className="budiq-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3A0F34] text-[#EAAA00]">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">
                    AI Personal Assistant
                  </p>
                  <h2 className="text-2xl font-bold">Two Focused Modes. Zero Fluff.</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Switch between <strong>Programming Mentor</strong> (code explanations, DSA guidance,
                and Academy-aware drills) and <strong>General Doubt Assistant</strong> (study plans,
                system concepts, and developer tooling).
              </p>
              <div className="mt-5 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 text-xs">
                <div className="flex justify-end">
                  <span className="rounded-xl bg-[#3A0F34] px-3 py-2 text-[#DDE3E8]">
                    Why does `for (let i = 0; i &lt;= arr.length; i++)` log undefined?
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[var(--text-secondary)]">
                  <span className="font-semibold text-[#EAAA00]">BUDIQ Mentor:</span> Arrays are
                  0-indexed, so the last valid index is <code>arr.length - 1</code>. Using{' '}
                  <code>&lt;</code> prevents reading past the boundary.
                </div>
              </div>
            </article>

            {/* Skill Growth & Rewards Card */}
            <article className="budiq-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAAA00]/15 text-[#EAAA00]">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">
                    Skill Growth &amp; Rewards
                  </p>
                  <h2 className="text-2xl font-bold">Progress Tied to Real Mastery</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                XP, levels, daily/weekly streaks, and achievement badges are earned exclusively
                from completed lessons, verified practice exercises, coding challenges, and
                assessments.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'XP System', val: 'Earned', icon: Sparkles },
                  { label: 'Streaks', val: 'Daily/Weekly', icon: Flame },
                  { label: 'Skill Tiers', val: '8 Tracks', icon: Layers },
                  { label: 'Assessments', val: 'Evaluated', icon: BookOpen },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5"
                    >
                      <Icon className="h-4 w-4 text-[#EAAA00]" aria-hidden="true" />
                      <p className="mt-2 font-display text-sm font-bold">{stat.val}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{stat.label}</p>
                    </div>
                  );
                })}
              </div>
            </article>
          </div>
        </section>

        {/* 8. HOW IT WORKS */}
        <section id="how-it-works" className="reveal-section border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="text-center">
              <p className="text-xs font-bold tracking-[0.2em] text-[#EAAA00] uppercase">How It Works</p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                Five clear steps from curiosity to confident engineering.
              </h2>
            </div>

            <ol className="mt-12 grid gap-4 md:grid-cols-5">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <li key={item.step} className="budiq-card rounded-2xl p-5">
                  <span className="font-mono text-xs font-bold text-[#EAAA00]">STEP {item.step}</span>
                  <h3 className="mt-2 text-base font-semibold">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 9. FINAL CTA */}
        <section className="reveal-section mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="relative overflow-hidden rounded-3xl border border-[#DDE3E8]/15 bg-[#3A0F34] p-8 text-center text-[#DDE3E8] shadow-2xl sm:p-14">
            <div className="mx-auto flex justify-center">
              <BudiqLogo variant="icon" surface="dark" size="lg" />
            </div>
            <h2 className="mt-5 text-3xl font-bold sm:text-4xl">
              Ready to write cleaner code and learn with clarity?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#DDE3E8]/80 sm:text-base">
              Launch your BUDIQ workspace in seconds. Explore all six Code Intelligence tools,
              8-language Academy tracks, and your AI mentor.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to={isAuthenticated ? '/dashboard' : '/signup'}>
                <Button size="lg" icon={<Terminal className="h-4 w-4" />}>
                  {isAuthenticated ? 'Enter Dashboard' : 'Get Started Free'}
                </Button>
              </Link>
              <Link to="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-[#DDE3E8]/30 text-[#DDE3E8] hover:bg-[#DDE3E8]/10"
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 10. FOOTER */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <BudiqLogo variant="primary" size="md" showTagline />
              <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
                AI-Powered Developer Intelligence &amp; Learning Platform. Built with accessible
                theming, modular AI service connectors, and interactive 3D architecture.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">Product</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href="#features" className="text-[var(--text-secondary)] hover:text-[#EAAA00]">
                    Six AI Features
                  </a>
                </li>
                <li>
                  <Link to="/academy" className="text-[var(--text-secondary)] hover:text-[#EAAA00]">
                    Programming Academy
                  </Link>
                </li>
                <li>
                  <Link to="/assistant" className="text-[var(--text-secondary)] hover:text-[#EAAA00]">
                    AI Mentor Assistant
                  </Link>
                </li>
                <li>
                  <Link to="/rewards" className="text-[var(--text-secondary)] hover:text-[#EAAA00]">
                    Skill Growth &amp; Rewards
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">Company &amp; Legal</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'About BUDIQ',
                        body: 'BUDIQ is an AI-Powered Developer Intelligence & Learning Platform uniting static & AI code diagnostics with structured multi-language mastery.',
                      })
                    }
                    className="text-[var(--text-secondary)] hover:text-[#EAAA00] cursor-pointer"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'Contact BUDIQ',
                        body: 'Support email placeholder: support@budiq.dev. Configure your live helpdesk endpoint in production deployment.',
                      })
                    }
                    className="text-[var(--text-secondary)] hover:text-[#EAAA00] cursor-pointer"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'Privacy Policy',
                        body: 'BUDIQ stores theme and demo learning state locally in your browser. Submitted snippets are never executed on the host server.',
                      })
                    }
                    className="text-[var(--text-secondary)] hover:text-[#EAAA00] cursor-pointer"
                  >
                    Privacy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'Terms of Service',
                        body: 'BUDIQ Code Repair proposals require explicit user approval before modifying your editor code.',
                      })
                    }
                    className="text-[var(--text-secondary)] hover:text-[#EAAA00] cursor-pointer"
                  >
                    Terms
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">Connect</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--text-secondary)] hover:text-[#EAAA00]"
                  >
                    GitHub (Configurable)
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--text-secondary)] hover:text-[#EAAA00]"
                  >
                    X / Twitter (Configurable)
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--text-secondary)] hover:text-[#EAAA00]"
                  >
                    LinkedIn (Configurable)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
            <p>© {CURRENT_YEAR} BUDIQ Platform. Think Smarter. Code Better.</p>
            <p>Ice Silver · Deep Aubergine · Marigold Design System</p>
          </div>
        </div>
      </footer>

      <ConfirmDialog
        open={Boolean(infoModal)}
        title={infoModal?.title || ''}
        description={infoModal?.body || ''}
        confirmLabel="Close"
        cancelLabel="Dismiss"
        variant="primary"
        onConfirm={() => setInfoModal(null)}
        onClose={() => setInfoModal(null)}
      />
    </div>
  );
}
