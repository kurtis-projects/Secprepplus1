import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  X,
  XCircle,
} from 'lucide-react';
import { DOMAIN_MAP, QUESTIONS } from '../data/domains';
import { formatTimerClock } from '../utils/storage';
import { ActiveQuizSession, Question, QuestionProgress } from '../types';

interface QuizRunnerProps {
  session: ActiveQuizSession;
  questionProgress: Record<string, QuestionProgress>;
  onUpdateSession: (updated: ActiveQuizSession) => void;
  onSaveAndExit: (updated: ActiveQuizSession) => void;
  onToggleFlag: (questionId: string) => void;
  onToggleUncertain: (questionId: string) => void;
  onCompleteQuiz: (completedSession: ActiveQuizSession) => void;
  onDiscardQuiz: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  session,
  questionProgress,
  onUpdateSession,
  onSaveAndExit,
  onToggleFlag,
  onToggleUncertain,
  onCompleteQuiz,
  onDiscardQuiz,
}) => {
  const [resultsView, setResultsView] = useState<boolean>(false);
  const [expandedReviewIds, setExpandedReviewIds] = useState<Record<string, boolean>>({});
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const sessionQuestions: Question[] = useMemo(() => {
    const map = new Map(QUESTIONS.map((q) => [q.id, q]));
    return session.questionIds.map((id) => map.get(id)).filter((q): q is Question => Boolean(q));
  }, [session.questionIds]);

  const currentQuestion = sessionQuestions[session.currentIndex];

  // Track time spent per question + countdown if timed
  useEffect(() => {
    if (resultsView || !currentQuestion) return;

    const timer = window.setInterval(() => {
      const cur = sessionRef.current;
      const qid = cur.questionIds[cur.currentIndex];
      const prevTime = cur.timeSpentPerQuestion[qid] || 0;

      if (cur.timedSecondsRemaining !== null) {
        const nextRemaining = Math.max(0, cur.timedSecondsRemaining - 1);
        const nextSession: ActiveQuizSession = {
          ...cur,
          timedSecondsRemaining: nextRemaining,
          timeSpentPerQuestion: {
            ...cur.timeSpentPerQuestion,
            [qid]: prevTime + 1,
          },
        };
        onUpdateSession(nextSession);

        if (nextRemaining === 0) {
          setResultsView(true);
          onCompleteQuiz(nextSession);
        }
      } else {
        onUpdateSession({
          ...cur,
          timeSpentPerQuestion: {
            ...cur.timeSpentPerQuestion,
            [qid]: prevTime + 1,
          },
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resultsView, currentQuestion?.id]);

  if (!currentQuestion) {
    return null;
  }

  const totalCount = sessionQuestions.length;
  const selectedOption = session.answers[currentQuestion.id];
  const isSubmittedInStudy =
    session.practiceMode === 'study' && Boolean(session.submitted[currentQuestion.id]);
  const qProgress = questionProgress[currentQuestion.id];

  const elapsedTotalSec = Object.values(session.timeSpentPerQuestion).reduce(
    (sum, s) => sum + s,
    0
  );

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmittedInStudy) return;

    const nextAnswers = {
      ...session.answers,
      [currentQuestion.id]: optionIndex,
    };

    if (session.practiceMode === 'study') {
      onUpdateSession({
        ...session,
        answers: nextAnswers,
        submitted: {
          ...session.submitted,
          [currentQuestion.id]: true,
        },
      });
    } else {
      onUpdateSession({
        ...session,
        answers: nextAnswers,
      });
    }
  };

  const handleGoToIndex = (index: number) => {
    if (index < 0 || index >= totalCount) return;
    onUpdateSession({
      ...session,
      currentIndex: index,
    });
  };

  const handleFinish = () => {
    setResultsView(true);
    onCompleteQuiz(session);
  };

  // Results & Full Rationale Review View
  if (resultsView) {
    const correctCount = sessionQuestions.reduce((acc, q) => {
      return acc + (session.answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
    const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const passed = scorePct >= 75;

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#FFF8F8] dark:bg-zinc-950">
        <header className="sticky top-0 z-20 border-b border-rose-200/70 bg-white/95 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95">
          <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
            <h1 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Quiz Results
            </h1>
            <button
              type="button"
              onClick={onDiscardQuiz}
              className="min-h-[40px] rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
            >
              Done
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 pb-16 sm:px-6">
          {/* Score Summary Card */}
          <section className="rounded-3xl border border-rose-200/70 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {session.title}
            </p>
            <div className="font-mono-nums mt-2 text-5xl font-extrabold text-[#DC2626]">
              {scorePct}%
            </div>
            <p className="mt-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {passed ? 'Passing Score Achieved (75%+ Benchmark)' : 'Below 75% Benchmark — Review Rationales Below'}
            </p>
            <div className="font-mono-nums mt-3 flex items-center justify-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <span>
                {correctCount} / {totalCount} Correct
              </span>
              <span aria-hidden="true">·</span>
              <span>Time: {formatTimerClock(elapsedTotalSec)}</span>
            </div>
          </section>

          {/* Question-by-Question Review with Rationales & Distractors */}
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
              Question &amp; Distractor Review
            </h2>

            {sessionQuestions.map((q, idx) => {
              const userAns = session.answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              const isExpanded = expandedReviewIds[q.id] ?? !isCorrect;
              const domain = DOMAIN_MAP[q.domainId];

              return (
                <article
                  key={q.id}
                  className="overflow-hidden rounded-3xl border border-rose-200/70 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedReviewIds((prev) => ({
                        ...prev,
                        [q.id]: !isExpanded,
                      }))
                    }
                    className="flex w-full items-start justify-between gap-3 p-4 text-left"
                  >
                    <div className="flex items-start gap-2.5">
                      {isCorrect ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
                      )}
                      <div>
                        <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          {q.id} · {domain.id} {domain.shortTitle} · Obj {q.objective}
                        </div>
                        <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {q.question}
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`mt-1 h-5 w-5 shrink-0 text-zinc-400 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="space-y-3 border-t border-rose-100 px-4 pt-3 pb-4 dark:border-zinc-800">
                      {q.reference && (
                        <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                          Reference: {q.reference}
                        </p>
                      )}
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isRight = optIdx === q.correctIndex;
                          const isPicked = optIdx === userAns;
                          return (
                            <div
                              key={optIdx}
                              className={`rounded-2xl border p-3 text-xs ${
                                isRight
                                  ? 'border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/35 dark:text-emerald-100'
                                  : isPicked
                                    ? 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800/60 dark:bg-rose-950/35 dark:text-rose-100'
                                    : 'border-zinc-200/80 bg-zinc-50/60 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300'
                              }`}
                            >
                              <div className="font-semibold">
                                {OPTION_LETTERS[optIdx]}. {opt}
                                {isRight && ' (Correct Answer)'}
                                {!isRight && isPicked && ' (Your Selection)'}
                              </div>
                              <p className="mt-1 leading-relaxed opacity-90">
                                {isRight
                                  ? q.rationale.correct
                                  : q.rationale.distractors[String(optIdx)]}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        </main>
      </div>
    );
  }

  const domain = DOMAIN_MAP[currentQuestion.domainId];
  const progressPct = Math.round(((session.currentIndex + 1) / totalCount) * 100);
  const answeredInQuiz = Object.keys(session.answers).length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FFF8F8] dark:bg-zinc-950">
      {/* Top Quiz Header */}
      <header className="shrink-0 border-b border-rose-200/70 bg-white/95 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onSaveAndExit(session)}
            aria-label="Save and exit quiz"
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-zinc-700 hover:bg-rose-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
            <span>Save &amp; Exit</span>
          </button>

          <div className="font-mono-nums flex items-center gap-3 text-xs font-bold text-zinc-800 dark:text-zinc-200">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
              {session.timedSecondsRemaining !== null
                ? formatTimerClock(session.timedSecondsRemaining)
                : formatTimerClock(elapsedTotalSec)}
            </span>
            <span>
              {session.currentIndex + 1} / {totalCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleFlag(currentQuestion.id)}
            aria-label={qProgress?.flagged ? 'Remove bookmark' : 'Collect question'}
            className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-colors ${
              qProgress?.flagged
                ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
                : 'text-zinc-500 hover:bg-rose-50 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${qProgress?.flagged ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Linear Quiz Progress Bar */}
        <div className="h-1.5 w-full bg-rose-100 dark:bg-zinc-800">
          <div
            className="h-full bg-[#DC2626] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Scrollable Question Body */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-5 px-4 py-5 pb-28 sm:px-6">
          {/* Unboxed Metadata Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              <strong className="font-mono-nums text-zinc-700 dark:text-zinc-300">{currentQuestion.id}</strong> · {domain.title} · {currentQuestion.objective}
            </span>
            <span className="font-semibold text-[#DC2626] shrink-0">
              {session.practiceMode === 'study' ? 'Study Mode' : 'Exam Mode'}
            </span>
          </div>

          {/* Scenario Prompt Card */}
          <section className="rounded-3xl border border-rose-200/70 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-base font-semibold leading-relaxed text-zinc-900 sm:text-lg dark:text-zinc-50">
              {currentQuestion.question}
            </h2>
          </section>

          {/* 4 Answer Options */}
          <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectChoice = idx === currentQuestion.correctIndex;

              let cardStyle =
                'border-rose-200/70 bg-white hover:bg-rose-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/80';
              let badgeStyle =
                'bg-rose-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200';

              if (isSubmittedInStudy) {
                if (isCorrectChoice) {
                  cardStyle =
                    'border-emerald-400 bg-emerald-50/90 dark:border-emerald-700 dark:bg-emerald-950/40';
                  badgeStyle = 'bg-emerald-600 text-white';
                } else if (isSelected) {
                  cardStyle =
                    'border-[#DC2626] bg-rose-50 dark:border-rose-700 dark:bg-rose-950/40';
                  badgeStyle = 'bg-[#DC2626] text-white';
                }
              } else if (isSelected) {
                cardStyle =
                  'border-[#DC2626] bg-rose-50/90 ring-1 ring-[#DC2626] dark:border-rose-500 dark:bg-rose-950/35';
                badgeStyle = 'bg-[#DC2626] text-white';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isSubmittedInStudy}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex min-h-[56px] w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${cardStyle}`}
                >
                  <span
                    className={`font-mono-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${badgeStyle}`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1 text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                    {opt}
                  </span>
                  {isSubmittedInStudy && isCorrectChoice && (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                  {isSubmittedInStudy && isSelected && !isCorrectChoice && (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Mark Uncertain Toggle */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => onToggleUncertain(currentQuestion.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                qProgress?.uncertain
                  ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-rose-200/80 bg-white text-zinc-600 hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>{qProgress?.uncertain ? 'Marked Uncertain' : 'Mark Uncertain'}</span>
            </button>

            <span className="font-mono-nums text-xs text-zinc-500 dark:text-zinc-400">
              {answeredInQuiz}/{totalCount} answered
            </span>
          </div>

          {/* Study Mode Immediate Rationale & Distractor Breakdown */}
          {isSubmittedInStudy && (
            <section className="space-y-3 rounded-3xl border border-rose-200/70 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-2">
                {selectedOption === currentQuestion.correctIndex ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="font-display text-sm font-bold text-emerald-800 dark:text-emerald-300">
                      Correct! Rationale
                    </h3>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-[#DC2626]" />
                    <h3 className="font-display text-sm font-bold text-[#DC2626] dark:text-rose-400">
                      Incorrect — Correct Answer is {OPTION_LETTERS[currentQuestion.correctIndex]}
                    </h3>
                  </>
                )}
              </div>

              <p className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                {currentQuestion.rationale.correct}
              </p>

              {currentQuestion.reference && (
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Standard / Reference: <span className="text-zinc-700 dark:text-zinc-300">{currentQuestion.reference}</span>
                </p>
              )}

              <div className="border-t border-rose-100 pt-3 dark:border-zinc-800">
                <h4 className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                  Why the other options are incorrect
                </h4>
                <div className="mt-2 space-y-2">
                  {currentQuestion.options.map((_, optIdx) => {
                    if (optIdx === currentQuestion.correctIndex) return null;
                    return (
                      <div
                        key={optIdx}
                        className="rounded-xl bg-[#FFF8F8] p-3 text-xs leading-relaxed text-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-300"
                      >
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          Option {OPTION_LETTERS[optIdx]}:{' '}
                        </span>
                        {currentQuestion.rationale.distractors[String(optIdx)]}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Bottom Quiz Action Footer */}
      <footer className="shrink-0 border-t border-rose-200/70 bg-white/95 px-4 py-3 backdrop-blur-md pb-safe dark:border-zinc-800 dark:bg-zinc-900/95">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <button
            type="button"
            disabled={session.currentIndex === 0}
            onClick={() => handleGoToIndex(session.currentIndex - 1)}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-rose-200/80 bg-white px-4 py-2 text-xs font-bold text-zinc-700 transition-colors hover:bg-rose-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {session.currentIndex < totalCount - 1 ? (
            <button
              type="button"
              onClick={() => handleGoToIndex(session.currentIndex + 1)}
              className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#DC2626] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-red-700"
            >
              <span>Next Question</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#DC2626] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-red-700"
            >
              <span>Finish &amp; Review</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
