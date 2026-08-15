import React, { useEffect, useState, useMemo } from 'react';
import { Search, Volume2, BookMarked, ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import WordIllustration from '../WordIllustration';
import WordDetailModal from './WordDetailModal';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';
import { runViewTransition } from '../../utils/uiTransitions';

export default function WordVault({
  userProgress = {},
  bookmarks = [],
  onToggleBookmark,
  studyMode = 'gre',
  vocabulary = []
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');
  const [activeModalWord, setActiveModalWord] = useState(null);
  const [page, setPage] = useState(0);
  const [viewMode, setViewMode] = useState('saved');

  useEffect(() => {
    if (studyMode === 'general') setViewMode('saved');
  }, [studyMode]);

  const filteredWords = useMemo(() => {
    return vocabulary.filter(w => {
      if (viewMode === 'saved' && !bookmarks.includes(w.id)) return false;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        w.word.toLowerCase().includes(q) ||
        w.definition.toLowerCase().includes(q) ||
        w.roots?.root?.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (viewMode === 'explore' && selectedTier !== 'all' && w.difficultyTier !== Number(selectedTier)) return false;

      return true;
    });
  }, [searchQuery, selectedTier, vocabulary, bookmarks, viewMode]);

  const pageSize = 4;
  const pageCount = Math.max(1, Math.ceil(filteredWords.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const displayedWords = filteredWords.slice(safePage * pageSize, safePage * pageSize + pageSize);

  return (
    <div className="compact-screen space-y-4 max-w-3xl mx-auto animate-pop-in">
      {/* Editorial Header */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-purple)] text-[var(--accent-purple-text)] text-xs font-bold font-mono">
          <BookMarked className="w-3.5 h-3.5" />
          <span>{bookmarks.length.toLocaleString()} saved {bookmarks.length === 1 ? 'word' : 'words'}</span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
          {viewMode === 'saved' ? 'My Dictionary' : 'Explore the Word Library'}
        </h2>
        <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
          {viewMode === 'saved'
            ? 'Your personal collection—ready for exploration, pronunciation, and memory review.'
            : studyMode === 'gre'
              ? 'Search the broader GRE collection when you want to discover something new.'
              : 'Search the broader vocabulary collection when curiosity strikes.'}
        </p>
      </div>

      {studyMode === 'gre' && <div className="mx-auto grid w-full max-w-md grid-cols-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1">
        <button
          type="button"
          onClick={() => { sound.playClick(); runViewTransition(() => { setViewMode('saved'); setPage(0); }); }}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'saved' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)]'}`}
        >
          <BookMarked className="h-4 w-4" /> My Dictionary
        </button>
        <button
          type="button"
          onClick={() => { sound.playClick(); runViewTransition(() => { setViewMode('explore'); setPage(0); }); }}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'explore' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)]'}`}
        >
          <Compass className="h-4 w-4" /> Explore Library
        </button>
      </div>}

      {/* Search & Filter Bar */}
      <div className="mx-auto w-full max-w-md space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            placeholder={viewMode === 'saved' ? 'Search My Dictionary…' : `Search ${vocabulary.length.toLocaleString()} words, definitions, or roots…`}
            className="min-h-12 w-full bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl pl-10 pr-4 text-[15px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-black/40 shadow-xs"
          />
        </div>

        {/* Difficulty filters */}
        {viewMode === 'explore' && <div className="space-y-2">
          {/* Tier Filter Pills */}
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { id: 'all', label: 'All' },
              { id: 1, label: 'Tier 1' },
              { id: 2, label: 'Tier 2' },
              { id: 3, label: 'Tier 3' },
              { id: 4, label: 'Tier 4' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => {
                  sound.playClick();
                  setSelectedTier(t.id);
                  setPage(0);
                }}
                className={`min-h-9 rounded-xl px-1 text-[10px] font-mono font-medium transition-all whitespace-nowrap ${
                  selectedTier === t.id
                    ? 'bg-[var(--text-primary)] text-[var(--bg-page)] font-bold shadow-xs'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-black/30'
                }`}
              >
                {t.label}
              </button>
            ))}

          </div>
          <p className="text-right text-[10px] font-mono text-[var(--text-muted)]">{filteredWords.length.toLocaleString()} matching words</p>
        </div>}
      </div>

      {viewMode === 'saved' && bookmarks.length === 0 && (
        <div className="notion-card mx-auto flex min-h-64 max-w-xl flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-yellow)] text-[var(--accent-yellow-text)]">
            <BookMarked className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-bold">Build a dictionary that feels like yours.</h3>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">{studyMode === 'gre' ? 'Save words from Today or explore the library. Saved words will return in memory reviews and practice.' : 'Save words introduced on Today. They will return here for memory review and practice.'}</p>
          </div>
          {studyMode === 'gre' && <button type="button" onClick={() => runViewTransition(() => setViewMode('explore'))} className="notion-pill-btn text-xs"><Compass className="h-4 w-4" /> Explore words</button>}
        </div>
      )}

      {/* Word Cards Grid */}
      {(viewMode === 'explore' || bookmarks.length > 0) && <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {displayedWords.map(word => {
          const prog = userProgress[word.id];
          const state = prog?.state || 'new';

          return (
            <div
              key={word.id}
              onClick={() => {
                sound.playClick();
                runViewTransition(() => setActiveModalWord(word));
              }}
              className="notion-card min-h-32 p-3 sm:p-4 flex flex-col justify-between cursor-pointer space-y-2 group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="max-w-24 truncate font-serif font-bold text-base sm:max-w-none sm:text-lg text-[var(--text-primary)] group-hover:text-amber-600 transition-colors">
                        {word.word}
                      </h4>
                      <span className="hidden text-[10px] font-mono text-[var(--text-muted)] sm:inline">
                        {word.phonetic}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="notion-sticker bg-[var(--accent-purple)] text-[var(--accent-purple-text)] text-[10px]">
                        Tier {word.difficultyTier}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.playClick();
                      speakWord(word.word);
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] text-[var(--text-secondary)]"
                    title="Pronounce word"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="font-serif text-[11px] text-[var(--text-secondary)] line-clamp-1 mt-2 leading-relaxed sm:line-clamp-2 sm:text-xs">
                  {word.definition}
                </p>
              </div>

              {/* Card Footer: learning state */}
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)] text-[10px] font-mono text-[var(--text-muted)]">
                <span className="truncate max-w-[170px]">
                  {state === 'mastered' ? 'Mastered' : state === 'review' ? 'Reviewing' : state === 'learning' ? 'Learning' : 'Not studied yet'}
                </span>
                <WordIllustration type={word.illustration || 'flower'} className="w-4 h-4 opacity-70" />
              </div>
            </div>
          );
        })}
      </div>}

      {/* Compact pagination keeps the library inside one screen. */}
      {filteredWords.length > pageSize && (
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => { sound.playClick(); setPage(current => Math.max(0, current - 1)); }}
            className="definition-arrow"
            aria-label="Previous word page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-20 text-center font-mono text-[10px] text-[var(--text-muted)]">{safePage + 1} / {pageCount}</span>
          <button
            type="button"
            disabled={safePage >= pageCount - 1}
            onClick={() => { sound.playClick(); setPage(current => Math.min(pageCount - 1, current + 1)); }}
            className="definition-arrow"
            aria-label="Next word page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Word Detail Modal */}
      {activeModalWord && (
        <WordDetailModal
          word={activeModalWord}
          onClose={() => runViewTransition(() => setActiveModalWord(null))}
          isBookmarked={bookmarks.includes(activeModalWord.id)}
          onToggleBookmark={onToggleBookmark}
        />
      )}
    </div>
  );
}
