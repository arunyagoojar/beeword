import React from 'react';
import { 
  Menu, 
  ChevronRight, 
  Search, 
  Maximize2, 
  Minimize2, 
  Moon, 
  Sun, 
  Settings, 
  Star,
  Sparkles,
  Flame
} from 'lucide-react';
import { sound } from '../../utils/soundEffects';

export default function NotionHeader({
  activePageTitle = 'Dashboard',
  activePageIcon = '🌱',
  isSidebarOpen,
  onToggleSidebar,
  isFullWidth,
  onToggleFullWidth,
  theme = 'light',
  onToggleTheme,
  onOpenCommandPalette,
  onOpenSettings,
  stats
}) {
  return (
    <header className="sticky top-0 z-30 w-full h-12 bg-[var(--bg-page)]/85 backdrop-blur-md border-b border-[var(--border-light)] px-3 md:px-4 flex items-center justify-between transition-all">
      {/* Left: Sidebar Toggle + Breadcrumb */}
      <div className="flex items-center gap-1.5 min-w-0">
        <button
          onClick={() => {
            sound.playClick();
            onToggleSidebar();
          }}
          className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Breadcrumb Path */}
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] truncate select-none pl-1">
          <span className="font-semibold text-[var(--text-main)] flex items-center gap-1">
            beeword
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)]" />
          <span className="flex items-center gap-1 font-medium text-[var(--text-main)] truncate">
            <span>{activePageIcon}</span>
            <span className="truncate">{activePageTitle}</span>
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1 md:gap-1.5">
        {/* Streak Indicator */}
        <div 
          className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--callout-orange)] text-[var(--callout-orange-text)] text-xs font-bold font-mono"
          title={`${stats.streak || 3} day learning streak`}
        >
          <Flame className="w-3.5 h-3.5 fill-current" />
          <span>{stats.streak || 3}d</span>
        </div>

        {/* Quick Search Trigger (⌘K) */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenCommandPalette();
          }}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] transition-colors border border-transparent hover:border-[var(--border-light)]"
          title="Search words & pages (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline font-mono text-[11px]">⌘K</span>
        </button>

        {/* Full-width toggle (Desktop only) */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleFullWidth();
          }}
          className="hidden md:flex p-1.5 rounded-md hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          title={isFullWidth ? "Default width" : "Full width layout"}
        >
          {isFullWidth ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>

        {/* Theme Switcher */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleTheme();
          }}
          className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          title="Toggle light / dark mode"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {/* Settings */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenSettings();
          }}
          className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          title="Workspace preferences"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
