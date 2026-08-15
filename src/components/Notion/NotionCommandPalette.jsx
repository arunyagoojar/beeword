import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ChevronRight, BookOpen, Compass, Zap, Brain, BarChart3 } from 'lucide-react';
import { GRE_VOCABULARY } from '../../data/greVocabulary';
import { sound } from '../../utils/soundEffects';

export default function NotionCommandPalette({
  isOpen,
  onClose,
  onSelectWord,
  onNavigatePage
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredWords = GRE_VOCABULARY.filter(w => 
    w.word.toLowerCase().includes(query.toLowerCase()) ||
    w.definition.toLowerCase().includes(query.toLowerCase()) ||
    w.roots?.root?.toLowerCase().includes(query.toLowerCase()) ||
    w.synonyms?.some(s => s.toLowerCase().includes(query.toLowerCase()))
  ).slice(0, 8);

  const quickPages = [
    { id: "today", label: "Daily Capsule (10-20m)", icon: "⚡" },
    { id: "arena", label: "GRE Quiz Arena", icon: "⚔️" },
    { id: "database", label: "GRE Lexicon Database", icon: "🗂️" },
    { id: "roots", label: "Root Families Encyclopedia", icon: "🏛️" },
    { id: "analytics", label: "Retention Telemetry", icon: "📈" }
  ].filter(p => p.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 p-4 bg-black/50 backdrop-blur-xs animate-pop-in">
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[var(--bg-page)] border border-[var(--border-medium)] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
      >
        {/* Search Header */}
        <div className="flex items-center px-3.5 py-2.5 border-b border-[var(--border-light)] gap-2.5">
          <Search className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search words, roots, definitions, or pages..."
            className="w-full bg-transparent text-sm text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto p-2 space-y-3 text-xs">
          {/* Quick Pages */}
          {quickPages.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[10px] font-mono font-bold text-[var(--text-subtle)] uppercase">
                Pages & Workspaces
              </div>
              {quickPages.map(page => (
                <div
                  key={page.id}
                  onClick={() => {
                    sound.playClick();
                    onNavigatePage(page.id);
                    onClose();
                  }}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-[var(--bg-hover)] cursor-pointer text-[var(--text-main)] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{page.icon}</span>
                    <span className="font-medium">{page.label}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)]" />
                </div>
              ))}
            </div>
          )}

          {/* Words */}
          {filteredWords.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[10px] font-mono font-bold text-[var(--text-subtle)] uppercase">
                Vocabulary Entries ({filteredWords.length})
              </div>
              {filteredWords.map(word => (
                <div
                  key={word.id}
                  onClick={() => {
                    sound.playClick();
                    if (onSelectWord) onSelectWord(word);
                    onClose();
                  }}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-[var(--bg-hover)] cursor-pointer text-[var(--text-main)] transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-sm">{word.word}</span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">{word.phonetic}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                        Tier {word.difficultyTier}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] truncate font-serif">
                      {word.definition}
                    </p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)] flex-shrink-0" />
                </div>
              ))}
            </div>
          )}

          {quickPages.length === 0 && filteredWords.length === 0 && (
            <div className="py-8 text-center text-[var(--text-muted)] text-xs font-sans">
              No matching pages or vocabulary words found for "{query}".
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-3 py-2 border-t border-[var(--border-light)] bg-[var(--bg-subtle)] flex items-center justify-between text-[11px] text-[var(--text-subtle)] font-mono">
          <span>Navigate with click</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
