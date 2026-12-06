import React from 'react';
import {
  Bookmark,
  Clock,
  FileCheck2,
  Flame,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
} from 'lucide-react';
import { DerivedStats } from '../utils/storage';
import { ExamTrack, UserSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeTabProps {
  settings: UserSettings;
  stats: DerivedStats;
  daysLeft: number;
  dailyAnsweredCount: number;
  notice: string | null;
  onChangeExamTrack: (track: ExamTrack) => void;
  onOpenExamDateSettings: () => void;
  onStartRandom10: () => void;
  onStartMissed: () => void;
  onStartMockExam: () => void;
  onStartCollected: () => void;
  onStartTimed: () => void;
  onOpenCustomQuiz: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  settings,
  stats,
  daysLeft,
  dailyAnsweredCount,
  notice,
  onChangeExamTrack,
  onOpenExamDateSettings,
  onStartRandom10,
  onStartMissed,
  onStartMockExam,
  onStartCollected,
  onStartTimed,
  onOpenCustomQuiz,
}) => {
  // Circular countdown arc: relative to a 60-day study runway
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const clampedRatio = Math.min(1, Math.max(0.06, daysLeft / 60));
  const strokeDashoffset = circumference * (1 - clampedRatio);

  const dailyPct =
    settings.dailyGoal > 0
      ? Math.min(100, Math.round((dailyAnsweredCount / settings.dailyGoal) * 100))
      : 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-5 pb-24 sm:px-6 lg:pt-8">
      {/* Header Row: Title + SY0-701 / SY0-801 Crimson Pill Toggle + Circular Days Left Countdown */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Security+ Prep
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            CompTIA exam readiness · {settings.examTrack} objectives
          </p>

          {/* SY0-701 / SY0-801 Crimson Pill Toggle + Optional In-App Install Prompt */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Select CompTIA Security+ exam version"
              className="inline-flex items-center rounded-full border border-rose-200/80 bg-rose-100/70 p-1 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {(['SY0-701', 'SY0-801'] as ExamTrack[]).map((track) => {
                const active = settings.examTrack === track;
                return (
                  <button
                    key={track}
                    type="button"
                    onClick={() => onChangeExamTrack(track)}
                    className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold tracking-tight whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
                      active
                        ? 'bg-[#DC2626] text-white shadow-sm'
                        : 'text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white'
                    }`}
                  >
                    {track}
                  </button>
                );
              })}
            </div>
            <PWAInstallButton variant="compact" />
          </div>
        </div>

        {/* Circular Days Left Countdown Badge */}
        <button
          type="button"
          onClick={onOpenExamDateSettings}
          title="Adjust Exam Date in Settings"
          className="group relative flex h-[88px] w-[88px] shrink-0 flex-col items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-rose-200/70 transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:bg-zinc-900 dark:ring-zinc-800"
        >
          <svg
            className="absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 88 88"
            aria-hidden="true"
          >
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              strokeWidth="5"
              className="stroke-rose-100 dark:stroke-zinc-800"
            />
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="stroke-[#DC2626] transition-all duration-300"
            />
          </svg>
          <span className="font-mono-nums relative text-xl font-bold leading-none text-zinc-900 dark:text-zinc-50">
            {daysLeft}
          </span>
          <span className="relative mt-1 text-[10px] font-semibold tracking-tight text-zinc-500 dark:text-zinc-400">
            {daysLeft === 1 ? 'Day Left' : 'Days Left'}
          </span>
        </button>
      </div>

      {/* Practice Progress Bar Card */}
      <section className="mt-5 rounded-3xl border border-rose-200/70 bg-white p-4 shadow-sm sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-zinc-900 sm:text-base dark:text-zinc-100">
              Practice Progress
            </h2>
          </div>
          <span className="font-mono-nums text-sm font-bold text-[#DC2626]">
            {stats.answeredCount} / {stats.totalQuestions} · {stats.overallPracticePct}%
          </span>
        </div>

        <div
          className="mt-3 h-3 w-full overflow-hidden rounded-full bg-rose-100 dark:bg-zinc-800"
          role="progressbar"
          aria-valuenow={stats.overallPracticePct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall practice progress"
        >
          <div
            className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
            style={{ width: `${stats.overallPracticePct}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <span className="tabular-nums">
            Daily Goal: {dailyAnsweredCount} / {settings.dailyGoal} ({dailyPct}%)
          </span>
          <span className="tabular-nums">
            Pass Rate: {stats.answeredCount > 0 ? `${stats.passRate}%` : '—'} · Mastered: {stats.masteredCount}
          </span>
        </div>
      </section>

      {/* Inline Feedback Notice (for empty Missed/Collected pools) */}
      {notice && (
        <div
          role="status"
          className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-100"
        >
          {notice}
        </div>
      )}

      {/* 2-Column Grid of 6 Rounded Pastel-Tinted Quiz Mode Cards */}
      <section className="mt-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-base font-bold text-zinc-900 sm:text-lg dark:text-zinc-100">
            Quiz Modes
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            All 6 modes unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
          {/* 1. Random 10 Questions Quiz (soft rose tint) */}
          <button
            type="button"
            onClick={onStartRandom10}
            className="flex min-h-[138px] flex-col justify-between rounded-3xl border border-rose-200/80 bg-rose-50 p-4 text-left transition-all duration-150 hover:bg-rose-100/75 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] sm:p-5 dark:border-rose-800/40 dark:bg-rose-950/35 dark:hover:bg-rose-950/55"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-[#DC2626] shadow-xs dark:bg-rose-900/50 dark:text-rose-300">
                <Shuffle className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono-nums text-xs font-semibold text-rose-700 dark:text-rose-300">
                10 Qs
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-display text-sm font-bold leading-snug text-zinc-900 sm:text-base dark:text-zinc-50">
                Random 10 Questions Quiz
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                Mixed scenarios across all 5 domains
              </p>
            </div>
          </button>

          {/* 2. Missed Questions Quiz (warm peach-coral tint, live missed count) */}
          <button
            type="button"
            onClick={onStartMissed}
            className="flex min-h-[138px] flex-col justify-between rounded-3xl border border-orange-200/80 bg-orange-50 p-4 text-left transition-all duration-150 hover:bg-orange-100/75 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] sm:p-5 dark:border-orange-800/40 dark:bg-orange-950/35 dark:hover:bg-orange-950/55"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-orange-600 shadow-xs dark:bg-orange-900/50 dark:text-orange-300">
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono-nums text-xs font-bold text-orange-700 dark:text-orange-300">
                {stats.missedCount} missed
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-display text-sm font-bold leading-snug text-zinc-900 sm:text-base dark:text-zinc-50">
                Missed Questions Quiz
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                Drill weak spots until mastered
              </p>
            </div>
          </button>

          {/* 3. Mock Exam Quiz (soft crimson tint) */}
          <button
            type="button"
            onClick={onStartMockExam}
            className="flex min-h-[138px] flex-col justify-between rounded-3xl border border-red-200/80 bg-red-50 p-4 text-left transition-all duration-150 hover:bg-red-100/75 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] sm:p-5 dark:border-red-800/40 dark:bg-red-950/35 dark:hover:bg-red-950/55"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-[#DC2626] shadow-xs dark:bg-red-900/50 dark:text-red-300">
                <FileCheck2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono-nums text-xs font-semibold text-red-700 dark:text-red-300">
                {stats.totalQuestions} Qs · {stats.totalQuestions}m
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-display text-sm font-bold leading-snug text-zinc-900 sm:text-base dark:text-zinc-50">
                Mock Exam Quiz
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                Full 75% pass benchmark simulation
              </p>
            </div>
          </button>

          {/* 4. Collected Questions Quiz (soft warm amber tint, live flagged count) */}
          <button
            type="button"
            onClick={onStartCollected}
            className="flex min-h-[138px] flex-col justify-between rounded-3xl border border-amber-200/80 bg-amber-50 p-4 text-left transition-all duration-150 hover:bg-amber-100/75 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] sm:p-5 dark:border-amber-800/40 dark:bg-amber-950/35 dark:hover:bg-amber-950/55"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-amber-600 shadow-xs dark:bg-amber-900/50 dark:text-amber-300">
                <Bookmark className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono-nums text-xs font-bold text-amber-800 dark:text-amber-300">
                {stats.flaggedCount} flagged
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-display text-sm font-bold leading-snug text-zinc-900 sm:text-base dark:text-zinc-50">
                Collected Questions Quiz
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                Review your bookmarked scenarios
              </p>
            </div>
          </button>

          {/* 5. Timed Quiz (soft blush-pink tint) */}
          <button
            type="button"
            onClick={onStartTimed}
            className="flex min-h-[138px] flex-col justify-between rounded-3xl border border-pink-200/80 bg-pink-50 p-4 text-left transition-all duration-150 hover:bg-pink-100/75 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] sm:p-5 dark:border-pink-800/40 dark:bg-pink-950/35 dark:hover:bg-pink-950/55"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-pink-600 shadow-xs dark:bg-pink-900/50 dark:text-pink-300">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono-nums text-xs font-semibold text-pink-700 dark:text-pink-300">
                10 Qs · 5m
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-display text-sm font-bold leading-snug text-zinc-900 sm:text-base dark:text-zinc-50">
                Timed Quiz
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                Build speed under exam clock pressure
              </p>
            </div>
          </button>

          {/* 6. Customized Quiz (soft warm stone tint) */}
          <button
            type="button"
            onClick={onOpenCustomQuiz}
            className="flex min-h-[138px] flex-col justify-between rounded-3xl border border-stone-200/90 bg-stone-100 p-4 text-left transition-all duration-150 hover:bg-stone-200/70 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] sm:p-5 dark:border-stone-700/60 dark:bg-stone-800/60 dark:hover:bg-stone-800/85"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-stone-700 shadow-xs dark:bg-stone-700 dark:text-stone-200">
                <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Builder
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-display text-sm font-bold leading-snug text-zinc-900 sm:text-base dark:text-zinc-50">
                Customized Quiz
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                Choose domains, count &amp; status
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
