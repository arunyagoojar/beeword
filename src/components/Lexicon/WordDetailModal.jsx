import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Volume2, X } from 'lucide-react';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';
import DefinitionPanel from '../DefinitionPanel';

const OPTIONAL_SECTIONS = [
  { id: 'examples', label: 'Examples' },
  { id: 'roots', label: 'Word roots' },
  { id: 'mnemonic', label: 'Memory hook' }
];

export default function WordDetailModal({
  word,
  onClose,
  isBookmarked,
  onToggleBookmark
}) {
  const [activeSection, setActiveSection] = useState(null);

  useEffect(() => {
    setActiveSection(null);
  }, [word?.id]);

  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!word) return null;

  const toggleSection = section => {
    sound.playClick();
    setActiveSection(current => current === section ? null : section);
  };

  return createPortal(
    <div
      className="word-modal-backdrop animate-pop-in"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="word-detail-title"
        className="word-modal-sheet"
      >
        <header className="word-modal-header">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {word.difficultyTier && (
                <span className="notion-sticker bg-[var(--accent-purple)] text-[var(--accent-purple-text)]">
                  Tier {word.difficultyTier}
                </span>
              )}
              {word.partOfSpeech && (
                <span className="notion-sticker bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  {word.partOfSpeech}
                </span>
              )}
            </div>
            <h2 id="word-detail-title" className="truncate text-3xl font-extrabold tracking-tight sm:text-4xl">
              {word.word}
            </h2>
            {word.phonetic && <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">{word.phonetic}</p>}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => { sound.playClick(); speakWord(word.word); }}
              className="word-modal-icon-button"
              aria-label={`Hear ${word.word}`}
              title="Hear pronunciation"
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => { sound.playClick(); onClose(); }}
              className="word-modal-icon-button"
              aria-label="Close word details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        <DefinitionPanel
          word={word}
          isSaved={isBookmarked}
          onToggleSaved={onToggleBookmark}
        />

        <div className="word-section-grid" aria-label="Optional word details">
          {OPTIONAL_SECTIONS.map(section => (
            <button
              key={section.id}
              type="button"
              onClick={() => toggleSection(section.id)}
              aria-expanded={activeSection === section.id}
              className={`word-section-button ${activeSection === section.id ? 'word-section-button-active' : ''}`}
            >
              <span>{section.label}</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${activeSection === section.id ? 'rotate-180' : ''}`} />
            </button>
          ))}
        </div>

        {activeSection === 'examples' && (
          <div className="word-optional-panel animate-pop-in">
            {word.examples?.length ? word.examples.map((example, index) => (
              <div key={`${example.sentence}-${index}`} className="word-example-row">
                <span>{example.type || `Example ${index + 1}`}</span>
                <p>“{example.sentence}”</p>
              </div>
            )) : <p className="word-empty-detail">No example is available for this word yet.</p>}
          </div>
        )}

        {activeSection === 'roots' && (
          <div className="word-optional-panel animate-pop-in">
            {word.roots?.root ? (
              <div className="space-y-2 text-sm leading-relaxed">
                <p><strong>Root:</strong> {word.roots.root}{word.roots.meaning ? ` — ${word.roots.meaning}` : ''}</p>
                {word.roots.relatedWords?.length > 0 && <p className="text-[var(--text-secondary)]"><strong>Related words:</strong> {word.roots.relatedWords.join(', ')}</p>}
              </div>
            ) : <p className="word-empty-detail">No word-root note is available yet.</p>}
          </div>
        )}

        {activeSection === 'mnemonic' && (
          <div className="word-optional-panel animate-pop-in">
            {word.mnemonic ? (
              <div className="space-y-2 text-sm leading-relaxed">
                <p><strong>Remember it:</strong> {word.mnemonic}</p>
                {word.nuanceNote && <p className="text-[var(--text-secondary)]"><strong>Usage note:</strong> {word.nuanceNote}</p>}
              </div>
            ) : <p className="word-empty-detail">No memory hook is available yet.</p>}
          </div>
        )}
      </section>
    </div>,
    document.body
  );
}
