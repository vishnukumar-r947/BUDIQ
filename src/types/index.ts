export type ThemePreference = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';
export type ReducedMotionPreference = 'system' | 'on' | 'off';
export type TextSizePreference = 'sm' | 'base' | 'lg';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  avatarUrl?: string;
  provider: 'email' | 'google' | 'demo';
  roleTitle: string;
  joinedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  read: boolean;
  category: 'achievement' | 'academy' | 'tool' | 'system';
  href?: string;
}

export interface LearningPreferences {
  preferredLanguages: LanguageId[];
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  dailyGoalMinutes: number;
  reminderEnabled: boolean;
  achievementAlerts: boolean;
  progressAlerts: boolean;
}

export type LanguageId =
  | 'c'
  | 'cpp'
  | 'java'
  | 'python'
  | 'javascript'
  | 'html'
  | 'css'
  | 'sql';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type CodeToolId =
  | 'bug-detective'
  | 'security-guardian'
  | 'performance-doctor'
  | 'code-translator'
  | 'code-repair'
  | 'code-health';

export interface ToolAnalysisReview {
  id: string;
  toolId: CodeToolId;
  toolName: string;
  language: string;
  title: string;
  summary: string;
  severity?: Severity;
  score?: number;
  timestamp: string;
}

export interface BugFinding {
  id: string;
  title: string;
  line: number;
  severity: Severity;
  rootCause: string;
  suggestion: string;
  exampleInput: string;
  exampleOutput: string;
}

export interface SecurityFinding {
  id: string;
  title: string;
  cwe: string;
  line: number;
  severity: Severity;
  riskExplanation: string;
  securePractice: string;
}

export interface PerformanceReport {
  timeComplexity: string;
  spaceComplexity: string;
  estimatedSpeedup: string;
  bottlenecks: {
    id: string;
    line: number;
    issue: string;
    impact: Severity;
    recommendation: string;
  }[];
  beforeSnippet: string;
  afterSnippet: string;
}

export interface TranslationLine {
  lineNumber: number;
  code: string;
  category: 'variable' | 'function' | 'condition' | 'loop' | 'io' | 'structure' | 'comment';
  explanation: string;
}

export interface CodeRepairProposal {
  id: string;
  errorDescription: string;
  originalCode: string;
  proposedCode: string;
  changes: {
    line: number;
    reason: string;
    before: string;
    after: string;
  }[];
}

export interface CodeHealthReport {
  overallScore: number;
  readability: number;
  maintainability: number;
  security: number;
  performance: number;
  structureFeedback: string[];
  summary: string;
}

/* Academy Types */
export interface PracticeExercise {
  id: string;
  type: 'predict-output' | 'find-error' | 'complete-code' | 'write-program';
  prompt: string;
  code: string;
  options?: string[];
  expectedAnswer: string;
  hint: string;
  explanation: string;
}

export interface TopicQuestion {
  id: string;
  difficulty: DifficultyLevel;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface CodingChallenge {
  id: string;
  difficulty: DifficultyLevel;
  title: string;
  scenario: string;
  starterCode: string;
  expectedKeywords: string[];
  sampleSolution: string;
  xpReward: number;
  miniGamePrompt?: string;
}

export interface AssessmentItem {
  id: string;
  kind: 'mcq' | 'code-output' | 'debugging' | 'practical';
  prompt: string;
  code?: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  conceptTag: string;
}

export interface AcademyTopic {
  id: string;
  languageId: LanguageId;
  title: string;
  level: DifficultyLevel;
  durationMinutes: number;
  order: number;
  subtopics: string[];
  learn: {
    concept: string;
    syntax: string;
    examples: { title: string; code: string; note: string }[];
    importantNotes: string[];
  };
  explore: {
    useCases: { title: string; description: string }[];
    story: { title: string; narrative: string };
    practicalExample: { label: string; code: string };
  };
  practice: PracticeExercise[];
  questions: TopicQuestion[];
  challenges: CodingChallenge[];
  assessment: AssessmentItem[];
}

export interface LanguageCourse {
  id: LanguageId;
  name: string;
  tagline: string;
  accentColor: string;
  category: 'Systems' | 'Backend & General' | 'Web & UI' | 'Data & Query';
  topics: AcademyTopic[];
}

export interface TopicProgressRecord {
  topicKey: string; // `${languageId}:${topicId}`
  learnCompleted: boolean;
  exploreCompleted: boolean;
  practiceCompletedIds: string[];
  questionsAnsweredIds: string[];
  challengesCompletedIds: string[];
  assessmentScore: number | null;
  attempts: number;
  weakConcepts: string[];
  masteryPercent: number;
  lastUpdated: string;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  category: 'Streak' | 'Academy' | 'Intelligence' | 'Mastery';
  unlocked: boolean;
  unlockedAt?: string;
  requirement: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  codeBlock?: { language: string; code: string };
  timestamp: string;
  isDemo?: boolean;
}

export interface AssistantConversation {
  id: string;
  title: string;
  mode: 'mentor' | 'general';
  updatedAt: string;
  messages: AssistantMessage[];
}
