import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { DOMAINS, QUESTIONS } from '../data/domains';
import { shuffleArray } from '../utils/storage';
import { DomainId, Question, QuestionProgress } from '../types';

interface CustomQuizModalProps {
  isOpen: boolean;
  questionProgress: Record<string, QuestionProgress>;
  onClose: () => void;
  onStartCustom: (questions: Question[], timedSeconds: number | null) => void;
}

type StatusScope = 'all' | 'unseen' | 'missed' | 'flagged';

export const CustomQuizModal: React.FC<CustomQuizModalProps> = ({
  isOpen,
  questionProgress,
  onClose,
  onStartCustom,
}) => {
  const [selectedDomains, setSelectedDomains] = useState<DomainId[]>([
    '1.0',
    '2.0',
    '3.0',
    '4.0',
    '5.0',
  ]);
  const [statusScope, setStatusScope] = useState<StatusScope>('all');
  const [count, setCount] = useState<number>(10);
  const [timerMinutes, setTimerMinutes] = useState<number>(0);

  const matchingPool = useMemo(() => {
    return QUESTIONS.filter((q) => {
      if (!selectedDomains.includes(q.domainId)) return false;
      const p = questionProgress[q.id];
      if (statusScope === 'unseen') return !p?.answered;
      if (statusScope === 'missed') return Boolean(p?.answered && p.lastCorrect === false);
      if (statusScope === 'flagged') return Boolean(p?.flagged);
      return true;
    });
  }, [selectedDomains, statusScope, questionProgress]);

  if (!isOpen) return null;

  const toggleDomain = (id: DomainId) => {
    setSelectedDomains((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((d) => d !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleLaunch = () => {
    if (matchingPool.length === 0) return;
    const chosen = shuffleArray(matchingPool).slice(0, Math.min(count, matchingPool.length));
    const timedSeconds = timerMinutes > 0 ? timerMinutes * 60 : null;
    onStartCustom(chosen, timedSeconds);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-quiz-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-t-3xl border border-rose-200/70 bg-white shadow-xl sm:rounded-3xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-zinc-300 sm:hidden dark:bg-zinc-700" />

        <div className="flex items-center justify-between border-b border-rose-100 px-5 py-4 dark:border-zinc-800">
          <h2
            id="custom-quiz-title"
            className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50"
          >
            Customized Quiz
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom quiz builder"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-zinc-500 hover:bg-rose-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-5 overflow-y-auto p-5">
          {/* Domains */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Select Domains
              </span>
              <button
                type="button"
                onClick={() => setSelectedDomains(['1.0', '2.0', '3.0', '4.0', '5.0'])}
                className="text-xs font-semibold text-[#DC2626] hover:underline"
              >
                Select All
              </button>
            </div>
            <div className="space-y-1.5">
              {DOMAINS.map((d) => {
                const checked = selectedDomains.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDomain(d.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-[#DC2626] bg-rose-50 text-zinc-900 dark:border-rose-500/70 dark:bg-rose-950/40 dark:text-zinc-100'
                        : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    <span className="truncate pr-2">{d.title}</span>
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                        checked
                          ? 'border-[#DC2626] bg-[#DC2626]'
                          : 'border-zinc-300 dark:border-zinc-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Status */}
          <div>
            <span className="mb-2 block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Question Filter
            </span>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'unseen', label: 'Unseen' },
                  { id: 'missed', label: 'Missed' },
                  { id: 'flagged', label: 'Flagged' },
                ] as { id: StatusScope; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusScope(item.id)}
                  className={`min-h-[40px] rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
                    statusScope === item.id
                      ? 'bg-[#DC2626] text-white'
                      : 'border border-zinc-200 bg-[#FFF8F8] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Count & Timer */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="mb-2 block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Questions
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[10, 20, 35, 50].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCount(n)}
                    className={`font-mono-nums min-h-[40px] rounded-xl text-xs font-bold transition-colors ${
                      count === n
                        ? 'bg-[#DC2626] text-white'
                        : 'border border-zinc-200 bg-[#FFF8F8] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Timer
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[0, 5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setTimerMinutes(mins)}
                    className={`font-mono-nums min-h-[40px] rounded-xl text-xs font-bold transition-colors ${
                      timerMinutes === mins
                        ? 'bg-[#DC2626] text-white'
                        : 'border border-zinc-200 bg-[#FFF8F8] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    {mins === 0 ? 'None' : `${mins}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-rose-100 px-5 py-4 dark:border-zinc-800">
          <button
            type="button"
            disabled={matchingPool.length === 0}
            onClick={handleLaunch}
            className="min-h-[48px] w-full rounded-2xl bg-[#DC2626] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {matchingPool.length === 0
              ? 'No matching questions available'
              : `Start Quiz (${Math.min(count, matchingPool.length)} Questions)`}
          </button>
        </div>
      </div>
    </div>
  );
};
