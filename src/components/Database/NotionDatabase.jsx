import React, { useState } from 'react';
import { 
  Table as TableIcon, 
  Kanban as BoardIcon, 
  LayoutGrid as GalleryIcon, 
  Search, 
  Filter, 
  Plus, 
  SlidersHorizontal,
  Download,
  BookOpen
} from 'lucide-react';
import NotionTableView from './NotionTableView';
import NotionBoardView from './NotionBoardView';
import NotionGalleryView from './NotionGalleryView';
import WordDetailModal from '../Lexicon/WordDetailModal';
import NotionCover from '../Notion/NotionCover';
import { GRE_VOCABULARY } from '../../data/greVocabulary';
import { sound } from '../../utils/soundEffects';

export default function NotionDatabase({
  userProgress = {},
  bookmarks = [],
  onToggleBookmark
}) {
  const [activeView, setActiveView] = useState('table'); // 'table' | 'board' | 'gallery'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [activeModalWord, setActiveModalWord] = useState(null);

  const filteredWords = GRE_VOCABULARY.filter(w => {
    const matchesQuery = 
      w.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.roots?.root?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.synonyms?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesQuery) return false;

    if (selectedTier !== 'all' && w.difficultyTier !== Number(selectedTier)) {
      return false;
    }

    const prog = userProgress[w.id];
    const isBookmarked = bookmarks.includes(w.id);
    const state = prog?.state || 'new';

    if (selectedStatus === 'bookmarked') return isBookmarked;
    if (selectedStatus === 'mastered') return state === 'mastered';
    if (selectedStatus === 'review') return state === 'review';
    if (selectedStatus === 'learning') return state === 'learning';
    if (selectedStatus === 'new') return state === 'new';

    return true;
  });

  return (
    <div className="w-full">
      {/* Notion Page Cover & Title */}
      <NotionCover 
        icon="🗂️" 
        title="GRE Lexicon Database" 
        description="Comprehensive repository of high-frequency and advanced GRE vocabulary items with morphological roots, phonetics, and contextual sentences."
        coverUrl="https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80"
      />

      <div className="px-5 md:px-12 pb-16 space-y-4">
        {/* Database Views Bar & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-light)] pb-2.5">
          {/* View Switcher Tabs */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => { sound.playClick(); setActiveView('table'); }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                activeView === 'table'
                  ? 'bg-[var(--bg-hover)] text-[var(--text-main)] font-semibold shadow-2xs'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveView('board'); }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                activeView === 'board'
                  ? 'bg-[var(--bg-hover)] text-[var(--text-main)] font-semibold shadow-2xs'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]'
              }`}
            >
              <BoardIcon className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>

            <button
              onClick={() => { sound.playClick(); setActiveView('gallery'); }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                activeView === 'gallery'
                  ? 'bg-[var(--bg-hover)] text-[var(--text-main)] font-semibold shadow-2xs'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]'
              }`}
            >
              <GalleryIcon className="w-3.5 h-3.5" />
              <span>Gallery</span>
            </button>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter entries..."
                className="bg-[var(--bg-subtle)] border border-[var(--border-light)] rounded-md pl-8 pr-2.5 py-1 text-xs text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none focus:bg-[var(--bg-card)] focus:border-[var(--border-medium)] transition-colors w-36 sm:w-44"
              />
            </div>

            {/* Tier Select */}
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
              className="bg-[var(--bg-subtle)] border border-[var(--border-light)] rounded-md px-2 py-1 text-xs text-[var(--text-main)] focus:outline-none cursor-pointer"
            >
              <option value="all">All Tiers</option>
              <option value="1">Tier 1 (Foundation)</option>
              <option value="2">Tier 2 (Advanced)</option>
              <option value="3">Tier 3 (Elite)</option>
              <option value="4">Tier 4 (Master)</option>
            </select>

            {/* Count Tag */}
            <span className="text-xs font-mono text-[var(--text-muted)] pl-1">
              {filteredWords.length} entries
            </span>
          </div>
        </div>

        {/* Render Selected View */}
        <div className="pt-2">
          {activeView === 'table' && (
            <NotionTableView 
              words={filteredWords} 
              userProgress={userProgress} 
              onSelectWord={setActiveModalWord} 
            />
          )}

          {activeView === 'board' && (
            <NotionBoardView 
              words={filteredWords} 
              userProgress={userProgress} 
              onSelectWord={setActiveModalWord} 
            />
          )}

          {activeView === 'gallery' && (
            <NotionGalleryView 
              words={filteredWords} 
              userProgress={userProgress} 
              onSelectWord={setActiveModalWord} 
            />
          )}
        </div>
      </div>

      {/* Row / Word Detail Modal */}
      {activeModalWord && (
        <WordDetailModal
          word={activeModalWord}
          onClose={() => setActiveModalWord(null)}
          isBookmarked={bookmarks.includes(activeModalWord.id)}
          onToggleBookmark={onToggleBookmark}
        />
      )}
    </div>
  );
}
