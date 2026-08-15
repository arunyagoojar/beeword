import React from 'react';
import { 
  Zap, 
  Brain, 
  Database, 
  BarChart3, 
  Compass, 
  Target, 
  Search, 
  Settings, 
  ChevronDown, 
  Plus, 
  X,
  Bookmark,
  Sparkles,
  Flame
} from 'lucide-react';
import { sound } from '../../utils/soundEffects';

export default function NotionSidebar({
  activePage,
  onSelectPage,
  isOpen,
  onClose,
  onOpenCommandPalette,
  onOpenSettings,
  reviewCount = 0,
  stats
}) {
  const navSections = [
    {
      title: "LEARNING SESSIONS",
      items: [
        { id: "today", label: "Daily Capsule (10–20m)", icon: "⚡", badge: reviewCount > 0 ? reviewCount : null },
        { id: "arena", label: "Quiz Arena", icon: "⚔️" }
      ]
    },
    {
      title: "DATABASES",
      items: [
        { id: "database", label: "GRE Lexicon Database", icon: "🗂️" },
        { id: "roots", label: "Root Families Encyclopedia", icon: "🏛️" }
      ]
    },
    {
      title: "WORKSPACE & TELEMETRY",
      items: [
        { id: "analytics", label: "Retention Telemetry", icon: "📈" },
        { id: "diagnostic", label: "Diagnostic Baseline Test", icon: "🎯" }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[var(--bg-sidebar)] border-r border-[var(--border-light)] flex flex-col justify-between select-none transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${!isOpen ? 'md:hidden' : 'md:flex'}`}
      >
        {/* Top Workspace Header */}
        <div className="p-3 border-b border-[var(--border-light)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-[var(--bg-hover)] cursor-pointer flex-1 min-w-0 transition-colors">
              <div className="w-5 h-5 rounded bg-emerald-500/20 text-emerald-600 flex items-center justify-center text-xs font-bold">
                🌱
              </div>
              <span className="font-semibold text-xs text-[var(--text-main)] truncate">
                beeword · GRE Space
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--text-subtle)] flex-shrink-0" />
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="p-1 rounded md:hidden text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Search Bar Trigger */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenCommandPalette();
            }}
            className="w-full mt-2 flex items-center justify-between px-2.5 py-1.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-light)] text-xs text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] transition-colors shadow-2xs"
          >
            <div className="flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5" />
              <span>Quick Search</span>
            </div>
            <span className="font-mono text-[10px] text-[var(--text-subtle)]">⌘K</span>
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4 text-xs">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-0.5">
              <div className="px-2 py-1 text-[10px] font-bold text-[var(--text-subtle)] font-mono tracking-wider uppercase">
                {section.title}
              </div>

              {section.items.map(item => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      sound.playClick();
                      onSelectPage(item.id);
                      if (window.innerWidth < 768) onClose();
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-left transition-colors font-medium ${
                      isActive
                        ? 'bg-[var(--bg-active)] text-[var(--text-main)] font-semibold shadow-2xs'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm flex-shrink-0">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span className="px-1.5 py-0.2 rounded-full bg-[var(--callout-orange)] text-[var(--callout-orange-text)] font-bold text-[10px] font-mono">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom User / Stats Bar */}
        <div className="p-3 border-t border-[var(--border-light)] space-y-2 bg-[var(--bg-card)]/50">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] px-1 font-mono">
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <strong>{stats.streak || 3}d</strong> streak
            </span>
            <span>
              <strong>{stats.totalXp || 0}</strong> XP
            </span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onOpenSettings();
            }}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Workspace Settings</span>
          </button>
        </div>
      </aside>
    </>
  );
}
