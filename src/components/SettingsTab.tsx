import React, { useState } from 'react';
import { Calendar, Moon, RotateCcw, Sun } from 'lucide-react';
import { computeDaysLeft } from '../utils/storage';
import { PracticeMode, UserSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsTabProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetProgress: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDoneMsg, setResetDoneMsg] = useState(false);

  const daysLeft = computeDaysLeft(settings.examDate);
  const dailyGoalOptions = [5, 10, 15, 20, 30];

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
    setResetDoneMsg(true);
    setTimeout(() => setResetDoneMsg(false), 3000);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-5 pb-24 sm:px-6 lg:pt-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
        Settings
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Personalize your {settings.examTrack} study schedule and quiz behavior
      </p>

      {/* Study Settings Card */}
      <section className="mt-5 overflow-hidden rounded-3xl border border-rose-200/70 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b border-rose-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
            Study Settings
          </h2>
        </div>

        <div className="divide-y divide-rose-100 dark:divide-zinc-800">
          {/* 1. Adjust Practice Mode */}
          <div className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Adjust Practice Mode
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Study shows rationales immediately; Exam reviews at the end
                </p>
              </div>

              <div
                role="group"
                aria-label="Practice mode"
                className="inline-flex rounded-xl border border-rose-200/80 bg-[#FFF8F8] p-1 dark:border-zinc-700 dark:bg-zinc-950"
              >
                {(
                  [
                    { key: 'study', label: 'Study Mode' },
                    { key: 'exam', label: 'Exam Mode' },
                  ] as { key: PracticeMode; label: string }[]
                ).map((mode) => {
                  const active = settings.practiceMode === mode.key;
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => onUpdateSettings({ practiceMode: mode.key })}
                      className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-[#DC2626] text-white shadow-xs'
                          : 'text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Adjust Daily Practice */}
          <div className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Adjust Daily Practice
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Target questions answered per day
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {dailyGoalOptions.map((count) => {
                  const active = settings.dailyGoal === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onUpdateSettings({ dailyGoal: count })}
                      className={`font-mono-nums min-h-[40px] min-w-[44px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#DC2626] text-white shadow-xs'
                          : 'border border-rose-200/80 bg-[#FFF8F8] text-zinc-700 hover:bg-rose-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Exam Date Picker */}
          <div className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <label
                  htmlFor="exam-date-picker"
                  className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                >
                  Exam Date
                </label>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Synced with Home countdown ({daysLeft} {daysLeft === 1 ? 'day' : 'days'} left)
                </p>
              </div>

              <div className="relative flex items-center">
                <Calendar
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[#DC2626]"
                  aria-hidden="true"
                />
                <input
                  id="exam-date-picker"
                  type="date"
                  value={settings.examDate}
                  onChange={(e) => onUpdateSettings({ examDate: e.target.value })}
                  className="font-mono-nums min-h-[44px] rounded-xl border border-rose-200/80 bg-[#FFF8F8] py-2 pr-3 pl-9 text-sm font-semibold text-zinc-900 focus:border-[#DC2626] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:[color-scheme:dark]"
                />
              </div>
            </div>
          </div>

          {/* 4. Dark Mode Switch */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-[#DC2626] dark:bg-zinc-800 dark:text-rose-400">
                  {settings.darkMode ? (
                    <Moon className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Sun className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Dark Mode
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {settings.darkMode ? 'Dark surface theme active' : 'Warm off-white theme active'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.darkMode}
                aria-label="Toggle Dark Mode"
                onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
                className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
                  settings.darkMode ? 'bg-[#DC2626]' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    settings.darkMode ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      <PWAInstallButton variant="row" />

      {/* Reset Progress Card */}
      <section className="mt-5 rounded-3xl border border-rose-200/70 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
              Reset Progress
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Clear all answered questions, missed queue, flagged bookmarks, learning curve history, and practice timers.
            </p>
          </div>
        </div>

        {resetDoneMsg && (
          <p
            role="status"
            className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            All exam progress and stats have been reset.
          </p>
        )}

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-bold text-[#DC2626] transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/60"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Progress</span>
          </button>
        ) : (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900/50 dark:bg-rose-950/30">
            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Are you sure? This will permanently erase all quiz scores and stats stored on this device.
            </p>
            <div className="mt-3 flex gap-2.5">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[42px] flex-1 rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] flex-1 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
