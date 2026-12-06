import React, { useMemo, useState } from 'react';
import { DOMAINS } from '../data/domains';
import {
  DerivedStats,
  formatDurationShort,
  getRecentSevenTests,
} from '../utils/storage';
import { DomainId, ExamTrack, TestHistoryEntry } from '../types';

interface AnalysisTabProps {
  examTrack: ExamTrack;
  stats: DerivedStats;
  testHistory: TestHistoryEntry[];
  onPracticeDomain: (domainId: DomainId) => void;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export const AnalysisTab: React.FC<AnalysisTabProps> = ({
  examTrack,
  stats,
  testHistory,
  onPracticeDomain,
}) => {
  const recentSeven = useMemo(() => getRecentSevenTests(testHistory), [testHistory]);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  // Chart dimensions
  const chartW = 340;
  const chartH = 176;
  const padLeft = 32;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 26;
  const plotW = chartW - padLeft - padRight;
  const plotH = chartH - padTop - padBottom;

  const slotPoints = recentSeven.map((entry, idx) => {
    const x = padLeft + (idx / 6) * plotW;
    const y =
      entry !== null
        ? padTop + ((100 - Math.max(0, Math.min(100, entry.scorePct))) / 100) * plotH
        : null;
    return { idx, label: `test${idx + 1}`, x, y, entry };
  });

  const activePoints = slotPoints
    .filter((pt): pt is { idx: number; label: string; x: number; y: number; entry: TestHistoryEntry } => pt.y !== null && pt.entry !== null);

  const linePath = buildSmoothPath(activePoints.map((p) => ({ x: p.x, y: p.y })));
  const areaPath =
    activePoints.length >= 2
      ? `${linePath} L ${activePoints[activePoints.length - 1].x} ${padTop + plotH} L ${activePoints[0].x} ${padTop + plotH} Z`
      : '';

  const passingY = padTop + ((100 - 75) / 100) * plotH;

  const activeSelection =
    selectedSlot !== null && recentSeven[selectedSlot]
      ? { idx: selectedSlot, entry: recentSeven[selectedSlot]! }
      : activePoints.length > 0
        ? { idx: activePoints[activePoints.length - 1].idx, entry: activePoints[activePoints.length - 1].entry }
        : null;

  return (
    <div className="min-h-screen pb-24">
      {/* Sticky Non-Overlapping Header */}
      <header className="sticky top-0 z-30 border-b border-rose-200/70 bg-[#FFF8F8]/95 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex h-12 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
          <h1 className="font-display text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Analysis
          </h1>
          <span className="font-mono-nums text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {examTrack} · {testHistory.length} {testHistory.length === 1 ? 'test' : 'tests'} logged
          </span>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl space-y-5 px-4 pt-5 sm:px-6">
        {/* Learning Curve + Subject Stats */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Learning Curve Smooth Crimson Line Chart */}
          <section className="rounded-3xl border border-rose-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Learning Curve
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Score trajectory across recent tests (test1–test7)
                </p>
              </div>
              {activeSelection && (
                <div className="text-right">
                  <div className="font-mono-nums text-lg font-extrabold text-[#DC2626]">
                    {activeSelection.entry.scorePct}%
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    test{activeSelection.idx + 1} · {activeSelection.entry.modeName}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="h-48 w-full overflow-visible"
                role="img"
                aria-label="Learning curve chart across test1 to test7"
              >
                <defs>
                  <linearGradient id="crimsonCurveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DC2626" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#DC2626" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines */}
                {[0, 25, 50, 75, 100].map((val) => {
                  const y = padTop + ((100 - val) / 100) * plotH;
                  const isPass = val === 75;
                  return (
                    <g key={val}>
                      <line
                        x1={padLeft}
                        x2={chartW - padRight}
                        y1={y}
                        y2={y}
                        strokeWidth={isPass ? 1.25 : 1}
                        strokeDasharray={isPass ? '4 4' : undefined}
                        className={
                          isPass
                            ? 'stroke-rose-400 dark:stroke-rose-500/70'
                            : 'stroke-rose-100 dark:stroke-zinc-800'
                        }
                      />
                      <text
                        x={padLeft - 6}
                        y={y + 3}
                        textAnchor="end"
                        className={`fill-zinc-400 text-[9px] font-mono-nums dark:fill-zinc-500 ${
                          isPass ? 'fill-[#DC2626] font-bold dark:fill-rose-400' : ''
                        }`}
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Area Gradient under Smooth Curve */}
                {areaPath && <path d={areaPath} fill="url(#crimsonCurveFill)" />}

                {/* Smooth Crimson Line */}
                {activePoints.length >= 2 && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* X-axis Labels (test1 to test7) and Interactive Data Dots */}
                {slotPoints.map((pt) => {
                  const isSelected = activeSelection?.idx === pt.idx;
                  return (
                    <g key={pt.label}>
                      <text
                        x={pt.x}
                        y={chartH - 6}
                        textAnchor="middle"
                        className="fill-zinc-500 text-[9px] font-medium dark:fill-zinc-400"
                      >
                        {pt.label}
                      </text>

                      {pt.y !== null && pt.entry !== null ? (
                        <g
                          className="cursor-pointer"
                          onClick={() => setSelectedSlot(pt.idx)}
                        >
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={12}
                            fill="transparent"
                          />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isSelected ? 5.5 : 4}
                            className="fill-[#DC2626] stroke-white stroke-2 dark:stroke-zinc-900"
                          />
                        </g>
                      ) : (
                        <circle
                          cx={pt.x}
                          cy={passingY}
                          r={2}
                          className="fill-rose-200 dark:fill-zinc-800"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {activePoints.length === 0 && (
                <p className="mt-1 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  Complete your first quiz to plot scores across test1–test7.
                </p>
              )}
            </div>
          </section>

          {/* Subject Stats Card */}
          <section className="rounded-3xl border border-rose-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
                Subject Stats
              </h2>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Accuracy by domain
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              {/* All Questions Row */}
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    All Questions
                  </span>
                  <span className="font-mono-nums font-bold text-[#DC2626]">
                    {stats.answeredCount > 0 ? `${stats.passRate}%` : '0%'} ({stats.answeredCount}/{stats.totalQuestions} done)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-rose-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
                    style={{ width: `${stats.passRate}%` }}
                  />
                </div>
              </div>

              {/* 5 Domains Rows */}
              {DOMAINS.map((domain) => {
                const ds = stats.domainStats[domain.id];
                return (
                  <div key={domain.id}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">
                        {domain.title}
                      </span>
                      <span className="font-mono-nums shrink-0 font-semibold text-zinc-800 dark:text-zinc-200">
                        {ds.accuracyPct}% ({ds.correct}/{ds.answered || 0})
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-rose-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
                        style={{ width: `${ds.accuracyPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Individual Crimson-Header Cards for Each of the 5 Domains */}
        <section>
          <h2 className="font-display mb-3 text-base font-bold text-zinc-900 sm:text-lg dark:text-zinc-100">
            Domain Breakdown
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAINS.map((domain) => {
              const ds = stats.domainStats[domain.id];
              const weight = examTrack === 'SY0-701' ? domain.weight701 : domain.weight801;

              return (
                <article
                  key={domain.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-rose-200/70 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {/* Crimson Card Header */}
                  <div className="bg-[#DC2626] px-4 py-3.5 text-white">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-rose-100">
                      <span>Domain {domain.id}</span>
                      <span className="font-mono-nums">{weight} exam weight</span>
                    </div>
                    <h3 className="font-display mt-0.5 text-sm font-bold leading-snug text-white">
                      {domain.shortTitle}
                    </h3>
                  </div>

                  {/* 4 Metrics Grid */}
                  <div className="grid flex-1 grid-cols-2 gap-3.5 p-4">
                    <div>
                      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Quiz times
                      </div>
                      <div className="font-mono-nums mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                        {ds.quizTimes}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Answer progress
                      </div>
                      <div className="font-mono-nums mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                        {ds.answered}/{ds.total}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Practice time
                      </div>
                      <div className="font-mono-nums mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                        {formatDurationShort(ds.practiceTimeSec)}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Remaining mistakes
                      </div>
                      <div
                        className={`font-mono-nums mt-0.5 text-lg font-bold ${
                          ds.missed > 0
                            ? 'text-[#DC2626]'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {ds.missed}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-rose-100 px-4 py-3 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => onPracticeDomain(domain.id)}
                      className="min-h-[40px] w-full rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-[#DC2626] transition-colors hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                    >
                      Practice Domain {domain.id}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
