import React from 'react';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import WordIllustration from '../WordIllustration';
import { Volume2 } from 'lucide-react';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';

export default function NotionGalleryView({
  words = [],
  userProgress = {},
  onSelectWord
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {words.map(word => {
        const prog = userProgress[word.id];
        const state = prog?.state || 'new';

        return (
          <div
            key={word.id}
            onClick={() => {
              sound.playClick();
              if (onSelectWord) onSelectWord(word);
            }}
            className="bg-[var(--bg-card)] border border-[var(--border-light)] rounded-lg overflow-hidden shadow-2xs hover:shadow-sm hover:border-[var(--border-medium)] cursor-pointer transition-all flex flex-col justify-between group"
          >
            {/* Visual Header / Cover */}
            <div className="h-28 bg-[var(--bg-subtle)] flex items-center justify-center p-3 relative overflow-hidden border-b border-[var(--border-light)]">
              {word.visualAnchor?.imageUrl ? (
                <img 
                  src={word.visualAnchor.imageUrl} 
                  alt={word.word}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <WordIllustration 
                  type={word.illustration || 'flower'} 
                  className="w-12 h-12 text-[var(--text-muted)]" 
                />
              )}
            </div>

            {/* Card Content */}
            <div className="p-3.5 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-base text-[var(--text-main)] group-hover:text-[#2383E2] transition-colors leading-tight">
                    {word.word}
                  </h4>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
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
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs font-serif text-[var(--text-main)] line-clamp-2 leading-relaxed">
                {word.definition}
              </p>

              {/* Tags */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[var(--border-light)]">
                <NotionPropertyTag 
                  label={`Tier ${word.difficultyTier}`} 
                  color={word.difficultyTier >= 3 ? 'purple' : 'blue'}
                  className="text-[10px]"
                />
                <NotionPropertyTag 
                  label={state} 
                  color={state === 'mastered' ? 'green' : state === 'review' ? 'orange' : 'gray'}
                  className="text-[10px]"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
