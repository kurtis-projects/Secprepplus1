import { DOMAINS, QUESTIONS } from '../data/domains';
import {
  ActiveQuizSession,
  AppState,
  DomainId,
  Question,
  QuestionProgress,
  TestHistoryEntry,
  UserSettings,
} from '../types';

export const STORAGE_KEY = 'secplus_prep_state_v1';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultExamDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialProgress(): Record<string, QuestionProgress> {
  const progress: Record<string, QuestionProgress> = {};
  for (const q of QUESTIONS) {
    progress[q.id] = {
      answered: false,
      lastCorrect: null,
      lastSelectedIndex: null,
      uncertain: false,
      flagged: false,
      attempts: 0,
      correctCount: 0,
      totalTimeSec: 0,
    };
  }
  return progress;
}

export function createDefaultState(): AppState {
  const defaultSettings: UserSettings = {
    examTrack: 'SY0-701',
    practiceMode: 'study',
    dailyGoal: 10,
    examDate: getDefaultExamDate(),
    darkMode: false,
  };

  return {
    settings: defaultSettings,
    questionProgress: createInitialProgress(),
    testHistory: [],
    domainQuizTimes: {
      '1.0': 0,
      '2.0': 0,
      '3.0': 0,
      '4.0': 0,
      '5.0': 0,
    },
    dailyAnsweredDate: getTodayIsoDate(),
    dailyAnsweredCount: 0,
    activeQuiz: null,
  };
}

export function loadAppState(): AppState {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;

    const mergedProgress = createInitialProgress();
    if (parsed.questionProgress) {
      for (const q of QUESTIONS) {
        if (parsed.questionProgress[q.id]) {
          mergedProgress[q.id] = {
            ...mergedProgress[q.id],
            ...parsed.questionProgress[q.id],
          };
        }
      }
    }

    const today = getTodayIsoDate();
    const isSameDay = parsed.dailyAnsweredDate === today;

    return {
      settings: {
        ...fallback.settings,
        ...(parsed.settings || {}),
      },
      questionProgress: mergedProgress,
      testHistory: Array.isArray(parsed.testHistory) ? parsed.testHistory : [],
      domainQuizTimes: {
        ...fallback.domainQuizTimes,
        ...(parsed.domainQuizTimes || {}),
      },
      dailyAnsweredDate: today,
      dailyAnsweredCount: isSameDay ? Number(parsed.dailyAnsweredCount || 0) : 0,
      activeQuiz: parsed.activeQuiz || null,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function computeDaysLeft(examDateStr: string): number {
  if (!examDateStr) return 0;
  const [year, month, day] = examDateStr.split('-').map(Number);
  if (!year || !month || !day) return 0;
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - todayMidnight.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatDurationShort(totalSeconds: number): string {
  const secs = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  if (mins === 0) return `${rem}s`;
  return `${mins}m ${rem}s`;
}

export function formatTimerClock(totalSeconds: number): string {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export interface DerivedStats {
  totalQuestions: number;
  answeredCount: number;
  leftCount: number;
  missedCount: number;
  masteredCount: number;
  uncertainCount: number;
  flaggedCount: number;
  passRate: number;
  overallPracticePct: number;
  domainStats: Record<
    DomainId,
    {
      total: number;
      answered: number;
      correct: number;
      missed: number;
      mastered: number;
      accuracyPct: number;
      completionPct: number;
      quizTimes: number;
      practiceTimeSec: number;
    }
  >;
}

export function computeDerivedStats(state: AppState): DerivedStats {
  const totalQuestions = QUESTIONS.length;
  let answeredCount = 0;
  let missedCount = 0;
  let masteredCount = 0;
  let uncertainCount = 0;
  let flaggedCount = 0;
  let totalCorrectLast = 0;

  const domainMap = {} as DerivedStats['domainStats'];
  for (const d of DOMAINS) {
    domainMap[d.id] = {
      total: 0,
      answered: 0,
      correct: 0,
      missed: 0,
      mastered: 0,
      accuracyPct: 0,
      completionPct: 0,
      quizTimes: state.domainQuizTimes[d.id] || 0,
      practiceTimeSec: 0,
    };
  }

  for (const q of QUESTIONS) {
    const p = state.questionProgress[q.id];
    const ds = domainMap[q.domainId];
    ds.total += 1;

    if (!p) continue;
    ds.practiceTimeSec += p.totalTimeSec || 0;

    if (p.flagged) flaggedCount += 1;
    if (p.uncertain) uncertainCount += 1;

    if (p.answered) {
      answeredCount += 1;
      ds.answered += 1;
      if (p.lastCorrect === true) {
        totalCorrectLast += 1;
        ds.correct += 1;
        if (!p.uncertain) {
          masteredCount += 1;
          ds.mastered += 1;
        }
      } else if (p.lastCorrect === false) {
        missedCount += 1;
        ds.missed += 1;
      }
    }
  }

  for (const d of DOMAINS) {
    const ds = domainMap[d.id];
    ds.accuracyPct = ds.answered > 0 ? Math.round((ds.correct / ds.answered) * 100) : 0;
    ds.completionPct = ds.total > 0 ? Math.round((ds.answered / ds.total) * 100) : 0;
  }

  const leftCount = totalQuestions - answeredCount;
  const passRate = answeredCount > 0 ? Math.round((totalCorrectLast / answeredCount) * 100) : 0;
  const overallPracticePct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    answeredCount,
    leftCount,
    missedCount,
    masteredCount,
    uncertainCount,
    flaggedCount,
    passRate,
    overallPracticePct,
    domainStats: domainMap,
  };
}

export function buildQuizSession(params: {
  title: string;
  modeKey: ActiveQuizSession['modeKey'];
  questions: Question[];
  practiceMode: UserSettings['practiceMode'];
  timedSeconds?: number | null;
}): ActiveQuizSession {
  return {
    id: `quiz_${Date.now()}`,
    title: params.title,
    modeKey: params.modeKey,
    questionIds: params.questions.map((q) => q.id),
    currentIndex: 0,
    answers: {},
    submitted: {},
    timeSpentPerQuestion: {},
    timedSecondsRemaining: params.timedSeconds ?? null,
    totalTimedSeconds: params.timedSeconds ?? null,
    practiceMode: params.practiceMode,
    startedAt: new Date().toISOString(),
  };
}

export function getNextIncompleteDomainPart(state: AppState): {
  domainId: DomainId;
  part: number;
  questions: Question[];
  title: string;
} {
  for (const d of DOMAINS) {
    const domainQs = QUESTIONS.filter((q) => q.domainId === d.id);
    const partNumbers = Array.from(new Set(domainQs.map((q) => q.part))).sort((a, b) => a - b);
    for (const part of partNumbers) {
      const partQuestions = domainQs.filter((q) => q.part === part);
      const hasUnanswered = partQuestions.some((q) => !state.questionProgress[q.id]?.answered);
      if (hasUnanswered) {
        return {
          domainId: d.id,
          part,
          questions: partQuestions,
          title: `${d.id} ${d.shortTitle} · Part ${part}`,
        };
      }
    }
  }
  const fallbackQuestions = QUESTIONS.filter((q) => q.domainId === '1.0' && q.part === 1);
  return {
    domainId: '1.0',
    part: 1,
    questions: fallbackQuestions,
    title: `1.0 General Security Concepts · Part 1`,
  };
}

export function getRecentSevenTests(history: TestHistoryEntry[]): (TestHistoryEntry | null)[] {
  const recent = history.slice(-7);
  const slots: (TestHistoryEntry | null)[] = Array(7).fill(null);
  for (let i = 0; i < recent.length; i++) {
    slots[i] = recent[i];
  }
  return slots;
}
