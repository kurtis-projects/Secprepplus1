export type ExamTrack = 'SY0-701' | 'SY0-801';

export type DomainId = '1.0' | '2.0' | '3.0' | '4.0' | '5.0';

export type TabId = 'home' | 'tests' | 'analysis' | 'settings';

export type PracticeMode = 'study' | 'exam';

export type QuestionFilter = 'all' | 'mastered' | 'uncertain' | 'flagged';

export interface QuestionRationale {
  correct: string;
  distractors: Record<string, string>;
}

export interface Question {
  id: string;
  domainId: DomainId;
  part: number;
  objective: string;
  reference?: string;
  exams: ExamTrack[];
  question: string;
  options: string[];
  correctIndex: number;
  rationale: QuestionRationale;
}

export interface DomainMeta {
  id: DomainId;
  shortTitle: string;
  title: string;
  weight701: string;
  weight801: string;
}

export interface QuestionProgress {
  answered: boolean;
  lastCorrect: boolean | null;
  lastSelectedIndex: number | null;
  uncertain: boolean;
  flagged: boolean;
  attempts: number;
  correctCount: number;
  totalTimeSec: number;
}

export interface TestHistoryEntry {
  id: string;
  label: string;
  timestamp: string;
  examTrack: ExamTrack;
  modeName: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  domainsTouched: DomainId[];
}

export interface ActiveQuizSession {
  id: string;
  title: string;
  modeKey: 'random10' | 'missed' | 'mock' | 'collected' | 'timed' | 'custom' | 'domain_part' | 'continue';
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, number>;
  submitted: Record<string, boolean>;
  timeSpentPerQuestion: Record<string, number>;
  timedSecondsRemaining: number | null;
  totalTimedSeconds: number | null;
  practiceMode: PracticeMode;
  startedAt: string;
}

export interface UserSettings {
  examTrack: ExamTrack;
  practiceMode: PracticeMode;
  dailyGoal: number;
  examDate: string; // YYYY-MM-DD
  darkMode: boolean;
}

export interface AppState {
  settings: UserSettings;
  questionProgress: Record<string, QuestionProgress>;
  testHistory: TestHistoryEntry[];
  domainQuizTimes: Record<DomainId, number>;
  dailyAnsweredDate: string; // YYYY-MM-DD
  dailyAnsweredCount: number;
  activeQuiz: ActiveQuizSession | null;
}
