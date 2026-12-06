import { useEffect, useMemo, useState } from 'react';
import { AnalysisTab } from './components/AnalysisTab';
import { BottomNav } from './components/BottomNav';
import { CustomQuizModal } from './components/CustomQuizModal';
import { HomeTab } from './components/HomeTab';
import { OfflineIndicator } from './components/OfflineIndicator';
import { QuizRunner } from './components/QuizRunner';
import { SettingsTab } from './components/SettingsTab';
import { TestsTab } from './components/TestsTab';
import { DOMAIN_MAP, QUESTIONS } from './data/domains';
import {
  ActiveQuizSession,
  AppState,
  DomainId,
  ExamTrack,
  Question,
  TabId,
  TestHistoryEntry,
  UserSettings,
} from './types';
import {
  buildQuizSession,
  computeDaysLeft,
  computeDerivedStats,
  createDefaultState,
  getNextIncompleteDomainPart,
  getTodayIsoDate,
  loadAppState,
  saveAppState,
  shuffleArray,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [homeNotice, setHomeNotice] = useState<string | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);
  const [runningQuiz, setRunningQuiz] = useState<ActiveQuizSession | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.darkMode);
  }, [state.settings.darkMode]);

  // Persist every state change to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const stats = useMemo(() => computeDerivedStats(state), [state]);
  const daysLeft = useMemo(
    () => computeDaysLeft(state.settings.examDate),
    [state.settings.examDate]
  );

  const showHomeNotice = (msg: string) => {
    setHomeNotice(msg);
    window.setTimeout(() => {
      setHomeNotice((cur) => (cur === msg ? null : cur));
    }, 3500);
  };

  const launchQuiz = (session: ActiveQuizSession) => {
    setHomeNotice(null);
    setRunningQuiz(session);
    setState((prev) => ({
      ...prev,
      activeQuiz: session,
    }));
  };

  const handleChangeExamTrack = (examTrack: ExamTrack) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        examTrack,
      },
    }));
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleResetProgress = () => {
    setState((prev) => {
      const fresh = createDefaultState();
      return {
        ...fresh,
        settings: {
          ...fresh.settings,
          darkMode: prev.settings.darkMode,
          examTrack: prev.settings.examTrack,
        },
      };
    });
    setRunningQuiz(null);
  };

  const handleStartRandom10 = () => {
    const picked = shuffleArray(QUESTIONS).slice(0, 10);
    launchQuiz(
      buildQuizSession({
        title: 'Random 10 Questions Quiz',
        modeKey: 'random10',
        questions: picked,
        practiceMode: state.settings.practiceMode,
      })
    );
  };

  const handleStartMissed = () => {
    const missed = QUESTIONS.filter(
      (q) =>
        state.questionProgress[q.id]?.answered &&
        state.questionProgress[q.id]?.lastCorrect === false
    );
    if (missed.length === 0) {
      showHomeNotice('No missed questions right now. Great work — try Random 10 or Mock Exam!');
      return;
    }
    launchQuiz(
      buildQuizSession({
        title: 'Missed Questions Quiz',
        modeKey: 'missed',
        questions: shuffleArray(missed),
        practiceMode: state.settings.practiceMode,
      })
    );
  };

  const handleStartMockExam = () => {
    launchQuiz(
      buildQuizSession({
        title: `${state.settings.examTrack} Mock Exam`,
        modeKey: 'mock',
        questions: shuffleArray(QUESTIONS),
        practiceMode: 'exam',
        timedSeconds: QUESTIONS.length * 60,
      })
    );
  };

  const handleStartCollected = () => {
    const flagged = QUESTIONS.filter((q) => state.questionProgress[q.id]?.flagged);
    if (flagged.length === 0) {
      showHomeNotice('No collected questions yet. Tap the bookmark icon during any quiz to save questions.');
      return;
    }
    launchQuiz(
      buildQuizSession({
        title: 'Collected Questions Quiz',
        modeKey: 'collected',
        questions: shuffleArray(flagged),
        practiceMode: state.settings.practiceMode,
      })
    );
  };

  const handleStartTimed = () => {
    const picked = shuffleArray(QUESTIONS).slice(0, 10);
    launchQuiz(
      buildQuizSession({
        title: 'Timed 10-Question Sprint',
        modeKey: 'timed',
        questions: picked,
        practiceMode: state.settings.practiceMode,
        timedSeconds: 5 * 60,
      })
    );
  };

  const handleStartCustom = (questions: Question[], timedSeconds: number | null) => {
    setCustomModalOpen(false);
    launchQuiz(
      buildQuizSession({
        title: 'Customized Quiz',
        modeKey: 'custom',
        questions,
        practiceMode: state.settings.practiceMode,
        timedSeconds,
      })
    );
  };

  const handleContinueTest = () => {
    if (state.activeQuiz) {
      setRunningQuiz(state.activeQuiz);
      return;
    }
    const nextPart = getNextIncompleteDomainPart(state);
    launchQuiz(
      buildQuizSession({
        title: nextPart.title,
        modeKey: 'continue',
        questions: nextPart.questions,
        practiceMode: state.settings.practiceMode,
      })
    );
  };

  const handleStartDomainPart = (domainId: DomainId, part: number, questions: Question[]) => {
    const d = DOMAIN_MAP[domainId];
    launchQuiz(
      buildQuizSession({
        title: `${d.id} ${d.shortTitle} · Part ${part}`,
        modeKey: 'domain_part',
        questions,
        practiceMode: state.settings.practiceMode,
      })
    );
  };

  const handleStartSingleQuestion = (question: Question) => {
    const d = DOMAIN_MAP[question.domainId];
    launchQuiz(
      buildQuizSession({
        title: `${d.id} · Objective ${question.objective}`,
        modeKey: 'domain_part',
        questions: [question],
        practiceMode: state.settings.practiceMode,
      })
    );
  };

  const handlePracticeDomain = (domainId: DomainId) => {
    const d = DOMAIN_MAP[domainId];
    const domainQs = QUESTIONS.filter((q) => q.domainId === domainId);
    launchQuiz(
      buildQuizSession({
        title: `${d.id} ${d.shortTitle}`,
        modeKey: 'domain_part',
        questions: domainQs,
        practiceMode: state.settings.practiceMode,
      })
    );
  };

  const handleToggleFlag = (questionId: string) => {
    setState((prev) => {
      const existing = prev.questionProgress[questionId];
      if (!existing) return prev;
      return {
        ...prev,
        questionProgress: {
          ...prev.questionProgress,
          [questionId]: {
            ...existing,
            flagged: !existing.flagged,
          },
        },
      };
    });
  };

  const handleToggleUncertain = (questionId: string) => {
    setState((prev) => {
      const existing = prev.questionProgress[questionId];
      if (!existing) return prev;
      return {
        ...prev,
        questionProgress: {
          ...prev.questionProgress,
          [questionId]: {
            ...existing,
            uncertain: !existing.uncertain,
          },
        },
      };
    });
  };

  const handleUpdateQuizSession = (updated: ActiveQuizSession) => {
    setRunningQuiz(updated);
    setState((prev) => ({
      ...prev,
      activeQuiz: updated,
    }));
  };

  const handleSaveAndExitQuiz = (updated: ActiveQuizSession) => {
    setState((prev) => ({
      ...prev,
      activeQuiz: updated,
    }));
    setRunningQuiz(null);
  };

  const handleCompleteQuiz = (completedSession: ActiveQuizSession) => {
    const qMap = new Map(QUESTIONS.map((q) => [q.id, q]));
    const sessionQs = completedSession.questionIds
      .map((id) => qMap.get(id))
      .filter((q): q is Question => Boolean(q));

    let correctCount = 0;
    let newlyAnsweredCount = 0;
    let totalDuration = 0;
    const touchedDomains = new Set<DomainId>();

    setState((prev) => {
      const nextProgress = { ...prev.questionProgress };
      const nextDomainQuizTimes = { ...prev.domainQuizTimes };

      for (const q of sessionQs) {
        touchedDomains.add(q.domainId);
        const picked = completedSession.answers[q.id];
        const spentSec = completedSession.timeSpentPerQuestion[q.id] || 0;
        totalDuration += spentSec;

        const existing = nextProgress[q.id];
        const hasAnswered = picked !== undefined;
        const isCorrect = hasAnswered && picked === q.correctIndex;

        if (isCorrect) correctCount += 1;
        if (hasAnswered) newlyAnsweredCount += 1;

        nextProgress[q.id] = {
          ...existing,
          answered: existing.answered || hasAnswered,
          lastCorrect: hasAnswered ? isCorrect : existing.lastCorrect,
          lastSelectedIndex: hasAnswered ? picked : existing.lastSelectedIndex,
          attempts: existing.attempts + (hasAnswered ? 1 : 0),
          correctCount: existing.correctCount + (isCorrect ? 1 : 0),
          totalTimeSec: existing.totalTimeSec + spentSec,
        };
      }

      touchedDomains.forEach((dId) => {
        nextDomainQuizTimes[dId] = (nextDomainQuizTimes[dId] || 0) + 1;
      });

      const scorePct =
        sessionQs.length > 0 ? Math.round((correctCount / sessionQs.length) * 100) : 0;

      const modeNameMap: Record<ActiveQuizSession['modeKey'], string> = {
        random10: 'Random 10',
        missed: 'Missed Drill',
        mock: 'Mock Exam',
        collected: 'Collected',
        timed: 'Timed Sprint',
        custom: 'Custom',
        domain_part: 'Domain Part',
        continue: 'Continue',
      };

      const today = getTodayIsoDate();
      const prevDaily = prev.dailyAnsweredDate === today ? prev.dailyAnsweredCount : 0;

      const historyEntry: TestHistoryEntry = {
        id: completedSession.id,
        label: `test${prev.testHistory.length + 1}`,
        timestamp: new Date().toISOString(),
        examTrack: prev.settings.examTrack,
        modeName: modeNameMap[completedSession.modeKey],
        scorePct,
        correctCount,
        totalCount: sessionQs.length,
        durationSec: totalDuration,
        domainsTouched: Array.from(touchedDomains),
      };

      return {
        ...prev,
        questionProgress: nextProgress,
        domainQuizTimes: nextDomainQuizTimes,
        dailyAnsweredDate: today,
        dailyAnsweredCount: prevDaily + newlyAnsweredCount,
        testHistory: [...prev.testHistory, historyEntry],
        activeQuiz: null,
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#FFF8F8] text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      {activeTab === 'home' && (
        <HomeTab
          settings={state.settings}
          stats={stats}
          daysLeft={daysLeft}
          dailyAnsweredCount={state.dailyAnsweredCount}
          notice={homeNotice}
          onChangeExamTrack={handleChangeExamTrack}
          onOpenExamDateSettings={() => setActiveTab('settings')}
          onStartRandom10={handleStartRandom10}
          onStartMissed={handleStartMissed}
          onStartMockExam={handleStartMockExam}
          onStartCollected={handleStartCollected}
          onStartTimed={handleStartTimed}
          onOpenCustomQuiz={() => setCustomModalOpen(true)}
        />
      )}

      {activeTab === 'tests' && (
        <TestsTab
          examTrack={state.settings.examTrack}
          stats={stats}
          questionProgress={state.questionProgress}
          activeQuiz={state.activeQuiz}
          onContinueTest={handleContinueTest}
          onStartDomainPart={handleStartDomainPart}
          onStartSingleQuestion={handleStartSingleQuestion}
          onToggleFlag={handleToggleFlag}
        />
      )}

      {activeTab === 'analysis' && (
        <AnalysisTab
          examTrack={state.settings.examTrack}
          stats={stats}
          testHistory={state.testHistory}
          onPracticeDomain={handlePracticeDomain}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsTab
          settings={state.settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
        />
      )}

      <OfflineIndicator />

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <CustomQuizModal
        isOpen={customModalOpen}
        questionProgress={state.questionProgress}
        onClose={() => setCustomModalOpen(false)}
        onStartCustom={handleStartCustom}
      />

      {runningQuiz && (
        <QuizRunner
          session={runningQuiz}
          questionProgress={state.questionProgress}
          onUpdateSession={handleUpdateQuizSession}
          onSaveAndExit={handleSaveAndExitQuiz}
          onToggleFlag={handleToggleFlag}
          onToggleUncertain={handleToggleUncertain}
          onCompleteQuiz={handleCompleteQuiz}
          onDiscardQuiz={() => setRunningQuiz(null)}
        />
      )}
    </div>
  );
}
