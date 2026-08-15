import React from 'react';
import { BarChart3, Bolt, Flame, LibraryBig, Settings, Swords } from 'lucide-react';
import { sound } from '../utils/soundEffects';

export default function Header({
  activeTab,
  onSelectTab,
  stats,
  onOpenSettings,
  reviewCount = 0,
  studyMode = 'gre'
}) {
  const tabs = [
    { id: 'today', label: 'Today', icon: Bolt, badge: reviewCount > 0 ? reviewCount : null },
    { id: 'vault', label: 'Words', icon: LibraryBig },
    { id: 'arena', label: 'Practice', icon: Swords },
    { id: 'retention', label: 'Progress', icon: BarChart3 }
  ];

  return (
    <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-5 pb-2 space-y-4 select-none">
      {/* Top Brand Bar */}
      <div className="flex items-center justify-between">
        {/* Brand Logo: notion.com style */}
        <div 
          onClick={() => { sound.playClick(); onSelectTab('today'); }}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5cf47] shadow-xs transition-transform group-hover:rotate-3 group-hover:scale-105">
            <img src="/beeword.svg" alt="" className="h-7 w-7" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-serif font-black text-xl tracking-tight text-[var(--text-primary)]">
              beeword
            </span>
            <span className="mt-1 block text-[11px] font-medium leading-none text-[var(--text-muted)]">
              {studyMode === 'gre' ? 'GRE + vocabulary' : 'your personal vocabulary'}
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Study Streak Pill */}
          <div 
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-yellow)] text-[var(--accent-yellow-text)] font-mono text-xs font-bold border border-black/5"
            title={`${stats.streak || 0} day continuous study streak`}
          >
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>{stats.streak || 0}d</span>
          </div>

          {/* Settings Modal */}
          <button
            onClick={() => { sound.playClick(); onOpenSettings(); }}
            className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors border border-[var(--border-color)]"
            title="Settings & Diagnostic"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Reachable bottom navigation dock */}
      <nav className="bottom-app-nav fixed left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]/95 p-1.5 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-1 w-full justify-between">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  sound.playClick();
                  onSelectTab(tab.id);
                }}
                className={`relative flex min-h-12 flex-1 items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-[12px] font-semibold transition-all select-none whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs border border-[var(--border-color)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[11px] sm:text-[12px]">{tab.label}</span>
                {tab.badge && (
                  <span className="absolute right-1.5 top-1 w-4 h-4 rounded-full bg-[var(--border-dark)] text-[var(--bg-surface)] text-[9px] font-mono font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
