import React from 'react';
import { BarChart3, ClipboardList, Home, Settings } from 'lucide-react';
import { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tests', label: 'Tests', icon: ClipboardList },
  { id: 'analysis', label: 'Analysis', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-rose-200/80 bg-white/95 backdrop-blur-md pb-safe dark:border-zinc-800 dark:bg-zinc-900/95"
    >
      <div className="mx-auto grid h-16 max-w-5xl grid-cols-4 items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#DC2626] ${
                active
                  ? 'text-[#DC2626]'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className={`h-[22px] w-[22px] ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
