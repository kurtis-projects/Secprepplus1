import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Play,
  XCircle,
} from 'lucide-react';
import { DOMAINS, QUESTIONS } from '../data/domains';
import { DerivedStats } from '../utils/storage';
import {
  ActiveQuizSession,
  DomainId,
  ExamTrack,
  Question,
  QuestionFilter,
  QuestionProgress,
} from '../types';

interface TestsTabProps {
  examTrack: ExamTrack;
  stats: DerivedStats;
  questionProgress: Record<string, QuestionProgress>;
  activeQuiz: ActiveQuizSession | null;
  onContinueTest: () => void;
  onStartDomainPart: (domainId: DomainId, part: number, questions: Question[]) => void;
  onStartSingleQuestion: (question: Question) => void;
  onToggleFlag: (questionId: string) => void;
}

export const TestsTab: React.FC<TestsTabProps> = ({
  examTrack,
  stats,
  questionProgress,
  activeQuiz,
  onContinueTest,
  onStartDomainPart,
  onStartSingleQuestion,
  onToggleFlag,
}) => {
  const [filter, setFilter] = useState<QuestionFilter>('all');
  const [expandedDomains, setExpandedDomains] = useState<Record<DomainId, boolean>>({
    '1.0': true,
    '2.0': false,
    '3.0': false,
    '4.0': false,
    '5.0': false,
  });

  const toggleDomain = (id: DomainId) => {
    setExpandedDomains((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const matchesFilter = (q: Question): boolean => {
    const p = questionProgress[q.id];
    if (filter === 'all') return true;
    if (filter === 'mastered') {
      return Boolean(p?.answered && p.lastCorrect === true && !p.uncertain);
    }
    if (filter === 'uncertain') {
      return Boolean(p?.uncertain);
    }
    if (filter === 'flagged') {
      return Boolean(p?.flagged);
    }
    return true;
  };

  const passRate = stats.passRate;
  const clampedPin = Math.max(0, Math.min(100, passRate));
  const passStatusLabel =
    stats.answeredCount === 0
      ? 'No attempts yet'
      : passRate >= 75
        ? 'Passing pace'
        : 'Below 75 passing mark';

  const filterButtons: { key: QuestionFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: stats.totalQuestions },
    { key: 'mastered', label: 'Mastered', count: stats.masteredCount },
    { key: 'uncertain', label: 'Uncertain', count: stats.uncertainCount },
    { key: 'flagged', label: 'Flagged', count: stats.flaggedCount },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-5 pb-24 sm:px-6 lg:pt-8">
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
          Tests
        </h1>
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {examTrack} blueprint
        </span>
      </div>

      {/* Top Grid: Pass Rate Gauge + My Dashboard */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Current Pass Rate Horizontal Gauge */}
        <section className="rounded-3xl border border-rose-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
                Current Pass Rate
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {passStatusLabel}
              </p>
            </div>
            <span className="font-mono-nums text-2xl font-extrabold text-[#DC2626]">
              {passRate}%
            </span>
          </div>

          {/* Gauge Track (0 to 100 with red pin marker & 75 passing mark) */}
          <div className="relative mt-7 pb-6">
            {/* Red Pin Marker */}
            <div
              className="absolute -top-6 z-10 -translate-x-1/2 transition-all duration-300"
              style={{ left: `${clampedPin}%` }}
            >
              <div className="flex flex-col items-center">
                <span className="font-mono-nums rounded-md bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  {passRate}
                </span>
                <span className="mt-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#DC2626] shadow-xs dark:border-zinc-900" />
              </div>
            </div>

            {/* Track Bar */}
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-rose-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 to-[#DC2626] transition-all duration-300"
                style={{ width: `${clampedPin}%` }}
              />
            </div>

            {/* 75 Passing Mark Line */}
            <div
              className="absolute top-0 bottom-5 z-10 -translate-x-1/2"
              style={{ left: '75%' }}
              aria-hidden="true"
            >
              <div className="h-4 w-0.5 bg-zinc-900 dark:bg-zinc-100" />
            </div>

            {/* Scale Labels */}
            <div className="relative mt-2 flex justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <span className="font-mono-nums">0</span>
              <span
                className="font-mono-nums absolute -translate-x-1/2 font-bold text-zinc-800 dark:text-zinc-200"
                style={{ left: '75%' }}
              >
                75 Pass
              </span>
              <span className="font-mono-nums">100</span>
            </div>
          </div>
        </section>

        {/* My Dashboard Card */}
        <section className="flex flex-col justify-between rounded-3xl border border-rose-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
              My Dashboard
            </h2>
            <span className="font-mono-nums text-xs text-zinc-500 dark:text-zinc-400">
              {stats.totalQuestions} total questions
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 divide-x divide-rose-100 dark:divide-zinc-800">
            <div className="pr-3 text-center">
              <div className="font-mono-nums text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
                {stats.leftCount}
              </div>
              <div className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Left
              </div>
            </div>
            <div className="px-3 text-center">
              <div className="font-mono-nums text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {stats.answeredCount}
              </div>
              <div className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Answered
              </div>
            </div>
            <div className="pl-3 text-center">
              <div className="font-mono-nums text-2xl font-extrabold text-[#DC2626]">
                {stats.missedCount}
              </div>
              <div className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Missed
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueTest}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#DC2626] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:bg-red-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>
              {activeQuiz
                ? `Continue Test (${activeQuiz.currentIndex + 1}/${activeQuiz.questionIds.length})`
                : 'Continue Test'}
            </span>
          </button>
        </section>
      </div>

      {/* Filter Pills */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
        {filterButtons.map((btn) => {
          const isActive = filter === btn.key;
          return (
            <button
              key={btn.key}
              type="button"
              onClick={() => setFilter(btn.key)}
              className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
                isActive
                  ? 'bg-[#DC2626] text-white shadow-xs'
                  : 'border border-rose-200/80 bg-white text-zinc-700 hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              {btn.label} · <span className="font-mono-nums">{btn.count}</span>
            </button>
          );
        })}
      </div>

      {/* Expandable Domain Accordions */}
      <div className="mt-4 space-y-3">
        {DOMAINS.map((domain) => {
          const isOpen = expandedDomains[domain.id];
          const ds = stats.domainStats[domain.id];
          const domainWeight = examTrack === 'SY0-701' ? domain.weight701 : domain.weight801;
          const domainQuestions = QUESTIONS.filter((q) => q.domainId === domain.id);
          const filteredDomainQuestions = domainQuestions.filter(matchesFilter);

          return (
            <section
              key={domain.id}
              className="overflow-hidden rounded-3xl border border-rose-200/70 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              <button
                type="button"
                onClick={() => toggleDomain(domain.id)}
                aria-expanded={isOpen}
                className="flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-rose-50/50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#DC2626] sm:px-5 dark:hover:bg-zinc-800/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display truncate text-sm font-bold text-zinc-900 sm:text-base dark:text-zinc-50">
                      {domain.title}
                    </h3>
                    <span className="font-mono-nums shrink-0 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {ds.answered}/{ds.total} · {domainWeight} weight
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-rose-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
                      style={{ width: `${ds.completionPct}%` }}
                    />
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-zinc-500 transition-transform duration-200 dark:text-zinc-400 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="border-t border-rose-100 px-4 pt-3 pb-4 sm:px-5 dark:border-zinc-800">
                  {/* Quiz Parts with Red Completion Bars */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {Array.from(new Set(domainQuestions.map((q) => q.part)))
                      .sort((a, b) => a - b)
                      .map((partNum) => {
                      const partQuestions = domainQuestions.filter((q) => q.part === partNum);
                      const filteredPartQuestions = partQuestions.filter(matchesFilter);
                      const partAnswered = partQuestions.filter(
                        (q) => questionProgress[q.id]?.answered
                      ).length;
                      const partPct =
                        partQuestions.length > 0
                          ? Math.round((partAnswered / partQuestions.length) * 100)
                          : 0;

                      const launchQuestions =
                        filteredPartQuestions.length > 0 ? filteredPartQuestions : partQuestions;

                      return (
                        <div
                          key={partNum}
                          className="rounded-2xl border border-rose-100 bg-[#FFF8F8] p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                Part {partNum}
                              </div>
                              <div className="font-mono-nums text-xs text-zinc-500 dark:text-zinc-400">
                                {partAnswered}/{partQuestions.length} done
                                {filter !== 'all'
                                  ? ` · ${filteredPartQuestions.length} matching`
                                  : ''}
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={filter !== 'all' && filteredPartQuestions.length === 0}
                              onClick={() =>
                                onStartDomainPart(domain.id, partNum, launchQuestions)
                              }
                              className="min-h-[38px] rounded-xl bg-[#DC2626] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Practice
                            </button>
                          </div>

                          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-rose-100 dark:bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
                              style={{ width: `${partPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Filtered Question List inside Domain */}
                  <div className="mt-3 space-y-2">
                    {filteredDomainQuestions.length === 0 ? (
                      <p className="py-2 text-xs text-zinc-500 dark:text-zinc-400">
                        No questions in this domain match the &ldquo;{filter}&rdquo; filter yet.
                      </p>
                    ) : (
                      filteredDomainQuestions.map((q) => {
                        const p = questionProgress[q.id];
                        const statusText = !p?.answered
                          ? 'Unseen'
                          : p.uncertain
                            ? 'Uncertain'
                            : p.lastCorrect
                              ? 'Mastered'
                              : 'Missed';

                        return (
                          <div
                            key={q.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-rose-100/80 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900"
                          >
                            <button
                              type="button"
                              onClick={() => onStartSingleQuestion(q)}
                              className="flex min-h-[40px] min-w-0 flex-1 items-center gap-2.5 text-left"
                            >
                              {p?.answered && p.lastCorrect && !p.uncertain ? (
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                                  aria-hidden="true"
                                />
                              ) : p?.answered && p.lastCorrect === false ? (
                                <XCircle
                                  className="h-4 w-4 shrink-0 text-[#DC2626]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <CircleHelp
                                  className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                                  aria-hidden="true"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                                  <span className="font-mono-nums font-bold text-[#DC2626]">{q.id}</span> · {q.question}
                                </p>
                                <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                                  Part {q.part} · Obj {q.objective} · {statusText}
                                </p>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleFlag(q.id)}
                              aria-label={p?.flagged ? 'Unflag question' : 'Flag question'}
                              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-rose-50 hover:text-amber-600 dark:hover:bg-zinc-800"
                            >
                              <Bookmark
                                className={`h-4 w-4 ${
                                  p?.flagged
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'text-zinc-400 dark:text-zinc-500'
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
