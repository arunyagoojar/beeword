import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDictionaryEntry } from '../hooks/useDictionaryEntry';
import { sound } from '../utils/soundEffects';

const normalize = value => value?.trim().toLowerCase().replace(/[.;]$/, '');

export default function DefinitionPanel({ word, compact = false, isSaved = false, onToggleSaved }) {
  const dictionaryEntry = useDictionaryEntry(word);
  const [meaningIndex, setMeaningIndex] = useState(0);
  const touchStart = useRef(null);

  const meanings = useMemo(() => {
    const result = [{ label: 'Primary meaning', text: word?.definition }];
    const seen = new Set([normalize(word?.definition)]);
    if (dictionaryEntry.simpleMeaning && !seen.has(normalize(dictionaryEntry.simpleMeaning))) {
      result.push({ label: 'Simpler meaning', text: dictionaryEntry.simpleMeaning });
      seen.add(normalize(dictionaryEntry.simpleMeaning));
    }
    (dictionaryEntry.meanings || []).flatMap(item => item.definitions || []).forEach(text => {
      if (text && !seen.has(normalize(text))) {
        result.push({ label: 'Dictionary meaning', text });
        seen.add(normalize(text));
      }
    });
    return result.slice(0, 10);
  }, [dictionaryEntry.meanings, dictionaryEntry.simpleMeaning, word?.definition]);

  useEffect(() => setMeaningIndex(0), [word?.id]);
  useEffect(() => {
    if (meaningIndex >= meanings.length) setMeaningIndex(Math.max(0, meanings.length - 1));
  }, [meaningIndex, meanings.length]);

  const move = direction => {
    if (meanings.length < 2) return;
    sound.playClick();
    setMeaningIndex(index => (index + direction + meanings.length) % meanings.length);
  };

  const activeMeaning = meanings[meaningIndex] || meanings[0];

  return (
    <div
      className={`definition-carousel ${compact ? 'definition-carousel-compact' : ''}`}
      onTouchStart={event => { touchStart.current = event.touches[0]?.clientX; }}
      onTouchEnd={event => {
        const end = event.changedTouches[0]?.clientX;
        if (touchStart.current != null && end != null && Math.abs(end - touchStart.current) > 42) move(end < touchStart.current ? 1 : -1);
        touchStart.current = null;
      }}
    >
      <div className="definition-carousel-heading">
        <span>{activeMeaning?.label}</span>
        <span>{meaningIndex + 1} / {meanings.length}</span>
      </div>
      <div className="definition-carousel-body">
        <button type="button" onClick={() => move(-1)} disabled={meanings.length < 2} aria-label="Previous meaning" className="definition-arrow"><ChevronLeft className="h-4 w-4" /></button>
        <p key={`${word?.id}-${meaningIndex}`} className={`meaning-change ${compact ? 'text-sm' : 'text-base'} text-center font-medium leading-relaxed text-[var(--text-primary)]`}>{activeMeaning?.text}</p>
        <button type="button" onClick={() => move(1)} disabled={meanings.length < 2} aria-label="Next meaning" className="definition-arrow"><ChevronRight className="h-4 w-4" /></button>
      </div>
      {meanings.length > 1 && <div className="definition-dots" aria-hidden="true">{meanings.map((_, index) => <span key={index} className={index === meaningIndex ? 'definition-dot-active' : ''} />)}</div>}
      {onToggleSaved && (
        <button type="button" onClick={() => { sound.playClick(); onToggleSaved(word.id); }} className={`definition-save-button ${isSaved ? 'definition-save-button-active' : ''}`}>
          {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          {isSaved ? 'Saved to My Dictionary' : 'Save to My Dictionary'}
        </button>
      )}
    </div>
  );
}
