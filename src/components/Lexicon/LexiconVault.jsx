import React, { useState } from 'react';
import { GRE_VOCABULARY } from '../../data/greVocabulary';
import WordDetailModal from './WordDetailModal';
import WordIllustration from '../WordIllustration';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';
import { Search, Volume2, Bookmark, BookmarkCheck, ChevronRight } from 'lucide-react';

export default function LexiconVault({ 
  userProgress = {}, 
  bookmarks = [], 
  onToggleBookmark 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [activeWordModal, setActiveWordModal] = useState(null);

  const filteredWords = GRE_VOCABULARY.filter(word => {
    const matchesSearch = 
      word.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      word.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      word.roots?.root?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      word.synonyms?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedTier !== 'all' && word.difficultyTier !== Number(selectedTier)) {
      return false;
    }

    const prog = userProgress[word.id];
    const isBookmarked = bookmarks.includes(word.id);

    if (selectedStatus === 'bookmarked') return isBookmarked;
    if (selectedStatus === 'mastered') return prog?.state === 'mastered';
    if (selectedStatus === 'learning') return prog?.state === 'learning' || prog?.state === 'review';
    if (selectedStatus === 'new') return !prog || prog.state === 'new';

    return true;
  });

  return (
    <div className="px-5 py-3 space-y-4 animate-pop-in text-[#191919]">
      <div>
        <h2 className="text-3xl font-black font-display tracking-tight">
          Word Vault
        </h2>
        <p className="text-xs text-[#736E67] mt-0.5">
          Explore all {GRE_VOCABULARY.length} curated high-yield GRE words.
        </p>
      </div>

      {/* Live Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#736E67] absolute left-3.5 top-3.5 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search word, meaning, or Latin root..."
          className="w-full bg-white border border-[var(--border-light)] rounded-2xl pl-10 pr-4 py-3 text-xs text-[#191919] placeholder-[#9C958C] focus:outline-none focus:ring-2 focus:ring-black/10 shadow-sm"
        />
      </div>

      {/* Filter Pills */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {['all', 1, 2, 3, 4].map(tier => (
            <button
              key={tier}
              onClick={() => { sound.playClick(); setSelectedTier(tier); }}
              className={`text-xs px-3 py-1.5 rounded-full font-mono transition-all ${
                selectedTier === tier
                  ? 'bg-[#1C1C1C] text-white font-bold'
                  : 'bg-white text-[#736E67] border border-[var(--border-light)] hover:text-[#191919]'
              }`}
            >
              {tier === 'all' ? 'All Tiers' : `Tier ${tier}`}
            </button>
          ))}
        </div>
      </div>

      {/* Word Grid */}
      <div className="space-y-2.5">
        {filteredWords.map(word => {
          const prog = userProgress[word.id];
          const isBookmarked = bookmarks.includes(word.id);
          const state = prog?.state || 'new';

          const themeClass = 
            word.cardTheme === 'pink' ? 'grew-card-pink' :
            word.cardTheme === 'blue' ? 'grew-card-blue' :
            word.cardTheme === 'orange' ? 'grew-card-orange' :
            word.cardTheme === 'yellow' ? 'grew-card-yellow' :
            word.cardTheme === 'purple' ? 'grew-card-purple' :
            'grew-card-olive';

          return (
            <div
              key={word.id}
              onClick={() => {
                sound.playClick();
                setActiveWordModal(word);
              }}
              className={`p-4 rounded-[28px] cursor-pointer transition-transform hover:scale-[1.01] shadow-sm flex items-center justify-between ${themeClass}`}
            >
              <div className="flex items-center gap-3.5">
                <WordIllustration 
                  type={word.illustration || 'flower'} 
                  className="w-10 h-10 flex-shrink-0" 
                />

                <div>
                  <div className="flex items-baseline gap-2">
                    <h4 className="text-base font-black font-display leading-tight">
                      {word.word}
                    </h4>
                    <span className="text-xs font-mono opacity-80">
                      {word.phonetic}
                    </span>
                  </div>
                  <p className="text-xs font-medium line-clamp-1 opacity-90 mt-0.5">
                    {word.definition}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    sound.playClick();
                    speakWord(word.word);
                  }}
                  className="p-2 rounded-full bg-white/80 text-[#191919] hover:scale-110 shadow-sm"
                  title="Pronounce"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeWordModal && (
        <WordDetailModal
          word={activeWordModal}
          onClose={() => setActiveWordModal(null)}
          isBookmarked={bookmarks.includes(activeWordModal.id)}
          onToggleBookmark={onToggleBookmark}
        />
      )}
    </div>
  );
}
