import React from 'react';
import { Volume2, ChevronRight, ExternalLink } from 'lucide-react';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';

export default function NotionTableView({ 
  words = [], 
  userProgress = {}, 
  onSelectWord 
}) {
  const getTierTagColor = (tier) => {
    switch (tier) {
      case 1: return 'blue';
      case 2: return 'purple';
      case 3: return 'pink';
      case 4: return 'red';
      default: return 'gray';
    }
  };

  const getToneTagColor = (tone) => {
    switch (tone) {
      case 'positive': return 'green';
      case 'negative': return 'red';
      default: return 'gray';
    }
  };

  const getStatusInfo = (prog) => {
    const state = prog?.state || 'new';
    switch (state) {
      case 'mastered': return { label: 'Mastered', color: 'green' };
      case 'review': return { label: 'Review Due', color: 'orange' };
      case 'learning': return { label: 'Learning', color: 'yellow' };
      default: return { label: 'Unseen', color: 'gray' };
    }
  };

  return (
    <div className="w-full overflow-x-auto border border-[var(--border-light)] rounded-lg bg-[var(--bg-card)] shadow-2xs">
      <table className="notion-table">
        <thead>
          <tr>
            <th className="w-48">Word</th>
            <th className="w-28">Phonetic</th>
            <th className="w-24">Tier</th>
            <th className="w-24">Tone</th>
            <th className="w-64">Definition</th>
            <th className="w-36">Root Origin</th>
            <th className="w-28">Status</th>
            <th className="w-12 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {words.map(word => {
            const prog = userProgress[word.id];
            const status = getStatusInfo(prog);

            return (
              <tr 
                key={word.id}
                onClick={() => {
                  sound.playClick();
                  if (onSelectWord) onSelectWord(word);
                }}
                className="cursor-pointer group"
              >
                {/* Word */}
                <td className="font-semibold flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.playClick();
                      speakWord(word.word);
                    }}
                    className="p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                    title="Pronounce"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[var(--text-main)] group-hover:text-[#2383E2] transition-colors">
                    {word.word}
                  </span>
                </td>

                {/* Phonetic */}
                <td className="font-mono text-xs text-[var(--text-muted)]">
                  {word.phonetic}
                </td>

                {/* Tier */}
                <td>
                  <NotionPropertyTag 
                    label={`Tier ${word.difficultyTier}`} 
                    color={getTierTagColor(word.difficultyTier)} 
                  />
                </td>

                {/* Tone */}
                <td>
                  <NotionPropertyTag 
                    label={word.tone} 
                    color={getToneTagColor(word.tone)} 
                  />
                </td>

                {/* Definition */}
                <td className="text-xs text-[var(--text-main)] font-serif truncate max-w-xs">
                  {word.definition}
                </td>

                {/* Roots */}
                <td className="font-mono text-xs text-[var(--text-muted)] truncate">
                  {word.roots?.root || '—'}
                </td>

                {/* Status */}
                <td>
                  <NotionPropertyTag 
                    label={status.label} 
                    color={status.color} 
                  />
                </td>

                {/* Open Action */}
                <td className="text-center text-[var(--text-subtle)] group-hover:text-[var(--text-main)]">
                  <ExternalLink className="w-3.5 h-3.5 mx-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
