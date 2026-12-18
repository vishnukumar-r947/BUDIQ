import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  BadgeItem,
  CodeToolId,
  LearningPreferences,
  NotificationItem,
  ToolAnalysisReview,
  TopicProgressRecord,
} from '../types';

interface WeeklyPoint {
  day: string;
  minutes: number;
  xp: number;
}

interface ProgressState {
  xp: number;
  streakDays: number;
  weeklyStreakWeeks: number;
  dailyMinutesCompleted: number;
  topicProgress: Record<string, TopicProgressRecord>;
  recentReviews: ToolAnalysisReview[];
  weeklyActivity: WeeklyPoint[];
  preferences: LearningPreferences;
  notifications: NotificationItem[];
}

interface ProgressContextValue {
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  streakDays: number;
  weeklyStreakWeeks: number;
  dailyMinutesCompleted: number;
  topicProgress: Record<string, TopicProgressRecord>;
  recentReviews: ToolAnalysisReview[];
  weeklyActivity: WeeklyPoint[];
  preferences: LearningPreferences;
  notifications: NotificationItem[];
  badges: BadgeItem[];
  completedLessonsCount: number;
  completedChallengesCount: number;
  recordTopicActivity: (params: {
    topicKey: string;
    stage: 'learn' | 'explore' | 'practice' | 'question' | 'challenge' | 'assessment';
    itemId?: string;
    xpEarned: number;
    assessmentScore?: number;
    weakConcepts?: string[];
  }) => void;
  recordToolReview: (review: Omit<ToolAnalysisReview, 'id' | 'timestamp'>) => void;
  updatePreferences: (patch: Partial<LearningPreferences>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoProgress: () => void;
}

const STORAGE_KEY = 'budiq-progress-v1';

const INITIAL_STATE: ProgressState = {
  xp: 1480,
  streakDays: 9,
  weeklyStreakWeeks: 4,
  dailyMinutesCompleted: 32,
  topicProgress: {
    'python:py-basics': {
      topicKey: 'python:py-basics',
      learnCompleted: true,
      exploreCompleted: true,
      practiceCompletedIds: ['py-p1', 'py-p2'],
      questionsAnsweredIds: ['py-q1', 'py-q2'],
      challengesCompletedIds: ['py-c1'],
      assessmentScore: 90,
      attempts: 1,
      weakConcepts: [],
      masteryPercent: 95,
      lastUpdated: '2026-12-16',
    },
    'javascript:js-loops': {
      topicKey: 'javascript:js-loops',
      learnCompleted: true,
      exploreCompleted: true,
      practiceCompletedIds: ['js-p1'],
      questionsAnsweredIds: ['js-q1'],
      challengesCompletedIds: [],
      assessmentScore: null,
      attempts: 0,
      weakConcepts: ['Loop boundary conditions'],
      masteryPercent: 52,
      lastUpdated: '2026-12-17',
    },
    'java:java-loops': {
      topicKey: 'java:java-loops',
      learnCompleted: true,
      exploreCompleted: false,
      practiceCompletedIds: [],
      questionsAnsweredIds: [],
      challengesCompletedIds: [],
      assessmentScore: null,
      attempts: 0,
      weakConcepts: [],
      masteryPercent: 25,
      lastUpdated: '2026-12-15',
    },
  },
  recentReviews: [
    {
      id: 'rev-1',
      toolId: 'bug-detective',
      toolName: 'Smart Bug Detective',
      language: 'JavaScript',
      title: 'Off-by-one loop boundary in pagination helper',
      summary: 'Detected <= items.length risk on line 4; recommended < items.length.',
      severity: 'high',
      timestamp: '2 hours ago',
    },
    {
      id: 'rev-2',
      toolId: 'security-guardian',
      toolName: 'Security Guardian',
      language: 'SQL / Node',
      title: 'String interpolation in user lookup query',
      summary: 'Flagged CWE-89 SQL injection vector and generated parameterized replacement.',
      severity: 'critical',
      timestamp: 'Yesterday',
    },
    {
      id: 'rev-3',
      toolId: 'code-health',
      toolName: 'Code Health Score',
      language: 'Python',
      title: 'Data cleaning pipeline module',
      summary: 'Scored 88/100 overall with high readability and clean helper decomposition.',
      score: 88,
      timestamp: '2 days ago',
    },
  ],
  weeklyActivity: [
    { day: 'Mon', minutes: 25, xp: 140 },
    { day: 'Tue', minutes: 40, xp: 220 },
    { day: 'Wed', minutes: 30, xp: 165 },
    { day: 'Thu', minutes: 55, xp: 310 },
    { day: 'Fri', minutes: 35, xp: 195 },
    { day: 'Sat', minutes: 45, xp: 260 },
    { day: 'Sun', minutes: 32, xp: 190 },
  ],
  preferences: {
    preferredLanguages: ['python', 'javascript', 'java', 'sql'],
    level: 'Intermediate',
    dailyGoalMinutes: 45,
    reminderEnabled: true,
    achievementAlerts: true,
    progressAlerts: true,
  },
  notifications: [
    {
      id: 'notif-1',
      title: '9-Day Learning Streak Active',
      description: 'Complete 13 more minutes today to keep your daily goal streak.',
      timeAgo: '18m ago',
      read: false,
      category: 'achievement',
      href: '/rewards',
    },
    {
      id: 'notif-2',
      title: 'Recommended Next Topic: JavaScript Loops & Iteration',
      description: 'Pick up at the Practice stage to raise mastery from 52% to 80%+.',
      timeAgo: '3h ago',
      read: false,
      category: 'academy',
      href: '/academy/javascript/js-loops',
    },
    {
      id: 'notif-3',
      title: 'Code Health Report Saved',
      description: 'Your Python pipeline scored 88/100 in Code Health Score.',
      timeAgo: '2d ago',
      read: true,
      category: 'tool',
      href: '/tools/code-health',
    },
  ],
};

function loadState(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    return { ...INITIAL_STATE, ...(JSON.parse(raw) as Partial<ProgressState>) };
  } catch {
    return INITIAL_STATE;
  }
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(loadState);

  const persist = useCallback((updater: (prev: ProgressState) => ProgressState) => {
    setState((prev) => {
      const next = updater(prev);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const level = Math.floor(state.xp / 250) + 1;
  const xpIntoLevel = state.xp % 250;
  const xpForNextLevel = 250;

  const recordTopicActivity = useCallback<ProgressContextValue['recordTopicActivity']>(
    ({ topicKey, stage, itemId, xpEarned, assessmentScore, weakConcepts }) => {
      persist((prev) => {
        const current: TopicProgressRecord = prev.topicProgress[topicKey] || {
          topicKey,
          learnCompleted: false,
          exploreCompleted: false,
          practiceCompletedIds: [],
          questionsAnsweredIds: [],
          challengesCompletedIds: [],
          assessmentScore: null,
          attempts: 0,
          weakConcepts: [],
          masteryPercent: 0,
          lastUpdated: new Date().toISOString().slice(0, 10),
        };

        let awarded = 0;
        const updated = { ...current, lastUpdated: new Date().toISOString().slice(0, 10) };

        if (stage === 'learn' && !current.learnCompleted) {
          updated.learnCompleted = true;
          awarded = xpEarned;
        } else if (stage === 'explore' && !current.exploreCompleted) {
          updated.exploreCompleted = true;
          awarded = xpEarned;
        } else if (stage === 'practice' && itemId && !current.practiceCompletedIds.includes(itemId)) {
          updated.practiceCompletedIds = [...current.practiceCompletedIds, itemId];
          awarded = xpEarned;
        } else if (stage === 'question' && itemId && !current.questionsAnsweredIds.includes(itemId)) {
          updated.questionsAnsweredIds = [...current.questionsAnsweredIds, itemId];
          awarded = xpEarned;
        } else if (stage === 'challenge' && itemId && !current.challengesCompletedIds.includes(itemId)) {
          updated.challengesCompletedIds = [...current.challengesCompletedIds, itemId];
          awarded = xpEarned;
        } else if (stage === 'assessment' && typeof assessmentScore === 'number') {
          updated.attempts = current.attempts + 1;
          const prevBest = current.assessmentScore ?? 0;
          updated.assessmentScore = Math.max(prevBest, assessmentScore);
          updated.weakConcepts = weakConcepts ?? [];
          if (assessmentScore > prevBest) {
            awarded = xpEarned;
          }
        }

        const scoreParts =
          (updated.learnCompleted ? 20 : 0) +
          (updated.exploreCompleted ? 15 : 0) +
          Math.min(20, updated.practiceCompletedIds.length * 10) +
          Math.min(15, updated.questionsAnsweredIds.length * 7) +
          Math.min(15, updated.challengesCompletedIds.length * 15) +
          Math.round(((updated.assessmentScore ?? 0) / 100) * 15);
        updated.masteryPercent = Math.min(100, scoreParts);

        const nextWeekly = prev.weeklyActivity.map((pt, i) =>
          i === prev.weeklyActivity.length - 1
            ? { ...pt, xp: pt.xp + awarded, minutes: pt.minutes + (awarded > 0 ? 5 : 0) }
            : pt
        );

        return {
          ...prev,
          xp: prev.xp + awarded,
          dailyMinutesCompleted: prev.dailyMinutesCompleted + (awarded > 0 ? 5 : 0),
          topicProgress: { ...prev.topicProgress, [topicKey]: updated },
          weeklyActivity: nextWeekly,
        };
      });
    },
    [persist]
  );

  const recordToolReview = useCallback(
    (review: Omit<ToolAnalysisReview, 'id' | 'timestamp'>) => {
      persist((prev) => ({
        ...prev,
        xp: prev.xp + 15,
        recentReviews: [
          {
            ...review,
            id: `rev-${Date.now()}`,
            timestamp: 'Just now',
          },
          ...prev.recentReviews,
        ].slice(0, 8),
      }));
    },
    [persist]
  );

  const updatePreferences = useCallback(
    (patch: Partial<LearningPreferences>) => {
      persist((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      }));
    },
    [persist]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [persist]
  );

  const markAllNotificationsRead = useCallback(() => {
    persist((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [persist]);

  const resetDemoProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  }, []);

  const completedLessonsCount = useMemo(
    () => Object.values(state.topicProgress).filter((t) => t.learnCompleted).length,
    [state.topicProgress]
  );

  const completedChallengesCount = useMemo(
    () =>
      Object.values(state.topicProgress).reduce(
        (sum, t) => sum + t.challengesCompletedIds.length,
        0
      ),
    [state.topicProgress]
  );

  const badges = useMemo<BadgeItem[]>(() => {
    const hasHighAssessment = Object.values(state.topicProgress).some(
      (t) => (t.assessmentScore ?? 0) >= 85
    );
    const toolTypes = new Set<CodeToolId>(state.recentReviews.map((r) => r.toolId));

    return [
      {
        id: 'badge-streak-7',
        title: '7-Day Synaptic Streak',
        description: 'Maintained focused learning and code practice for 7+ consecutive days.',
        category: 'Streak',
        unlocked: state.streakDays >= 7,
        unlockedAt: '2026-12-15',
        requirement: 'Reach a 7-day learning streak',
      },
      {
        id: 'badge-academy-first',
        title: 'Concept Architect',
        description: 'Completed your first Academy topic Learn + Practice flow.',
        category: 'Academy',
        unlocked: completedLessonsCount >= 1,
        unlockedAt: '2026-12-12',
        requirement: 'Complete 1 Academy lesson',
      },
      {
        id: 'badge-bug-hunter',
        title: 'Diagnostic Sentinel',
        description: 'Ran code diagnostics across 3+ BUDIQ AI Code Intelligence modules.',
        category: 'Intelligence',
        unlocked: toolTypes.size >= 3,
        unlockedAt: toolTypes.size >= 3 ? '2026-12-16' : undefined,
        requirement: 'Use 3 distinct Code Intelligence tools',
      },
      {
        id: 'badge-mastery-85',
        title: 'Precision Evaluator',
        description: 'Scored 85% or higher on an Academy topic assessment.',
        category: 'Mastery',
        unlocked: hasHighAssessment,
        unlockedAt: hasHighAssessment ? '2026-12-16' : undefined,
        requirement: 'Score >= 85% on any topic assessment',
      },
      {
        id: 'badge-xp-2000',
        title: 'Marigold Tier (2,000 XP)',
        description: 'Earned 2,000 XP through lessons, challenges, and code intelligence.',
        category: 'Mastery',
        unlocked: state.xp >= 2000,
        requirement: 'Accumulate 2,000 XP',
      },
    ];
  }, [completedLessonsCount, state.recentReviews, state.streakDays, state.topicProgress, state.xp]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      xp: state.xp,
      level,
      xpIntoLevel,
      xpForNextLevel,
      streakDays: state.streakDays,
      weeklyStreakWeeks: state.weeklyStreakWeeks,
      dailyMinutesCompleted: state.dailyMinutesCompleted,
      topicProgress: state.topicProgress,
      recentReviews: state.recentReviews,
      weeklyActivity: state.weeklyActivity,
      preferences: state.preferences,
      notifications: state.notifications,
      badges,
      completedLessonsCount,
      completedChallengesCount,
      recordTopicActivity,
      recordToolReview,
      updatePreferences,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoProgress,
    }),
    [
      state,
      level,
      xpIntoLevel,
      badges,
      completedLessonsCount,
      completedChallengesCount,
      recordTopicActivity,
      recordToolReview,
      updatePreferences,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoProgress,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
