import React from 'react';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import WordIllustration from '../WordIllustration';
import { Volume2 } from 'lucide-react';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';

export default function NotionBoardView({
  words = [],
  userProgress = {},
  onSelectWord
}) {
  const columns = [
    { id: 'new', title: 'Unseen / Backlog', tagColor: 'gray' },
    { id: 'learning', title: 'In Progress (Learning)', tagColor: 'yellow' },
    { id: 'review', title: 'Review Due', tagColor: 'orange' },
    { id: 'mastered', title: 'Mastered', tagColor: 'green' }
  ];

  const getWordsInColumn = (colId) => {
    return words.filter(w => {
      const prog = userProgress[w.id];
      const state = prog?.state || 'new';
      return state === colId;
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
      {columns.map(col => {
        const colWords = getWordsInColumn(col.id);

        return (
          <div 
            key={col.id}
            className="flex flex-col bg-[var(--bg-subtle)] rounded-lg p-2.5 min-w-[240px] max-h-[75vh]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-1 py-1 mb-2">
              <div className="flex items-center gap-1.5">
                <NotionPropertyTag label={col.title} color={col.tagColor} />
                <span className="text-xs font-mono text-[var(--text-muted)] font-medium">
                  {colWords.length}
                </span>
              </div>
            </div>

            {/* Cards List in Column */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
              {colWords.map(word => (
                <div
                  key={word.id}
                  onClick={() => {
                    sound.playClick();
                    if (onSelectWord) onSelectWord(word);
                  }}
                  className="bg-[var(--bg-card)] border border-[var(--border-light)] rounded-md p-3 shadow-2xs hover:shadow-xs hover:border-[var(--border-medium)] cursor-pointer transition-all space-y-2 group"
                >
                  {/* Top line: Word & Phonetic */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-[var(--text-main)] group-hover:text-[#2383E2] transition-colors leading-tight">
                        {word.word}
                      </h4>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {word.phonetic}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClick();
                        speakWord(word.word);
                      }}
                      className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)]"
                      title="Pronounce"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Definition */}
                  <p className="text-xs font-serif text-[var(--text-main)] line-clamp-2 leading-relaxed">
                    {word.definition}
                  </p>

                  {/* Tags footer */}
                  <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-[var(--border-light)]">
                    <NotionPropertyTag 
                      label={`Tier ${word.difficultyTier}`} 
                      color={word.difficultyTier >= 3 ? 'red' : 'purple'} 
                      className="text-[10px]"
                    />
                    <span className="text-[10px] font-mono text-[var(--text-muted)] truncate max-w-[120px]">
                      {word.roots?.root}
                    </span>
                  </div>
                </div>
              ))}

              {colWords.length === 0 && (
                <div className="py-6 text-center text-xs text-[var(--text-subtle)] border border-dashed border-[var(--border-light)] rounded-md">
                  No words
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
