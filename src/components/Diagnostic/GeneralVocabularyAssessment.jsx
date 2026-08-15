import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, BookOpenText, CheckCircle2, Gauge, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GENERAL_DIAGNOSTIC_BANK } from '../../data/generalVocabulary';
import { getDictionaryDefinition } from '../../utils/dictionary';
import { calculateNextSRSState, SRS_GRADES } from '../../utils/srsEngine';
import { sound } from '../../utils/soundEffects';
import DefinitionPanel from '../DefinitionPanel';

const TOTAL_QUESTIONS = 40;
const LEVEL_NAMES = ['Foundation', 'Developing', 'Intermediate', 'Advanced', 'Expert'];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function chooseNextItem(askedIds, ability) {
  return GENERAL_DIAGNOSTIC_BANK
    .filter(item => !askedIds.has(item.id))
    .sort((a, b) => {
      const aDistance = Math.abs(a.difficulty - ability);
      const bDistance = Math.abs(b.difficulty - ability);
      return aDistance - bDistance || a.difficulty - b.difficulty || a.word.localeCompare(b.word);
    })[0];
}

function updateAbility(ability, itemDifficulty, isCorrect) {
  const probability = 1 / (1 + Math.exp(1.25 * (itemDifficulty - ability)));
  return clamp(ability + 0.82 * ((isCorrect ? 1 : 0) - probability), 1, 5);
}

function buildOptions(item) {
  const candidates = GENERAL_DIAGNOSTIC_BANK
    .filter(candidate => candidate.id !== item.id)
    .sort((a, b) => Math.abs(a.difficulty - item.difficulty) - Math.abs(b.difficulty - item.difficulty));
  const distractors = [0, 4, 9].map(offset => candidates[(offset + item.word.length) % candidates.length].word);
  const options = [...distractors];
  options.splice(item.word.length % 4, 0, item.word);
  return options;
}

export default function GeneralVocabularyAssessment({ onComplete, onDefer }) {
  const [ability, setAbility] = useState(3);
  const [askedItems, setAskedItems] = useState([]);
  const [currentItem, setCurrentItem] = useState(() => chooseNextItem(new Set(), 3));
  const [selectedWord, setSelectedWord] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [definition, setDefinition] = useState(currentItem.fallbackDefinition);
  const [sourceUrl, setSourceUrl] = useState('https://dictionaryapi.dev/');
  const [isFinished, setIsFinished] = useState(false);

  const options = useMemo(() => buildOptions(currentItem), [currentItem]);
  const isAnswered = selectedWord !== null;
  const currentNumber = answers.length + 1;
  const visibleLevel = clamp(Math.round(ability), 1, 5);

  useEffect(() => {
    const controller = new AbortController();
    setDefinition(currentItem.fallbackDefinition);
    setSourceUrl('https://dictionaryapi.dev/');

    getDictionaryDefinition(currentItem.word, currentItem.partOfSpeech, controller.signal)
      .then(result => {
        setDefinition(result.definition);
        setSourceUrl(result.sourceUrl);
      })
      .catch(error => {
        if (error.name !== 'AbortError') {
          setDefinition(currentItem.fallbackDefinition);
        }
      });

    return () => controller.abort();
  }, [currentItem]);

  const handleAnswer = (word) => {
    if (isAnswered) return;
    const isCorrect = word === currentItem.word;
    if (isCorrect) sound.playCorrect();
    else sound.playIncorrect();
    setSelectedWord(word);
  };

  const handleUnknown = () => {
    if (isAnswered) return;
    sound.playIncorrect();
    setSelectedWord('__unknown__');
  };

  const handleNext = () => {
    const isCorrect = selectedWord === currentItem.word;
    const nextAbility = updateAbility(ability, currentItem.difficulty, isCorrect);
    const answer = {
      wordId: currentItem.wordId,
      difficulty: currentItem.difficulty,
      isCorrect
    };
    const nextAnswers = [...answers, answer];
    const nextAsked = [...askedItems, currentItem.id];

    setAbility(nextAbility);
    setAnswers(nextAnswers);
    setAskedItems(nextAsked);
    setSelectedWord(null);

    if (nextAnswers.length >= TOTAL_QUESTIONS) {
      setIsFinished(true);
      sound.playTriumph();
      try {
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.62 } });
      } catch {}
      return;
    }

    setCurrentItem(chooseNextItem(new Set(nextAsked), nextAbility));
  };

  const handleApplyResult = () => {
    const calibratedProgressMap = {};
    answers.forEach(answer => {
      if (answer.isCorrect) {
        calibratedProgressMap[answer.wordId] = calculateNextSRSState(null, SRS_GRADES.GOOD);
      }
    });

    onComplete({
      level: clamp(Math.round(ability), 1, 5),
      ability,
      correctCount: answers.filter(answer => answer.isCorrect).length,
      total: answers.length,
      calibratedProgressMap
    });
  };

  if (isFinished) {
    const correctCount = answers.filter(answer => answer.isCorrect).length;
    const finalLevel = clamp(Math.round(ability), 1, 5);

    return (
      <div className="mx-auto max-w-2xl space-y-6 pt-4 text-center animate-pop-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-green)] text-[var(--accent-green-text)]">
          <Award className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">Your starting level</p>
          <h1 className="font-serif text-4xl font-bold sm:text-5xl">{LEVEL_NAMES[finalLevel - 1]}</h1>
          <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)]">
            You recognized {correctCount} of 40 words. Your daily sessions will begin near level {finalLevel} and keep adapting as you learn.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="notion-card p-5">
            <span className="block font-mono text-[11px] text-[var(--text-muted)]">Recognition</span>
            <strong className="font-mono text-3xl">{Math.round((correctCount / 40) * 100)}%</strong>
          </div>
          <div className="notion-card p-5">
            <span className="block font-mono text-[11px] text-[var(--text-muted)]">Calibrated level</span>
            <strong className="font-mono text-3xl">{finalLevel}/5</strong>
          </div>
        </div>
        <button onClick={handleApplyResult} className="notion-pill-btn w-full py-4 text-sm font-bold">
          Build my vocabulary path <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 animate-pop-in">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 text-xs font-mono text-[var(--text-secondary)]">
          <span className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
            <BookOpenText className="h-4 w-4" /> Vocabulary placement
          </span>
          <span>{currentNumber} of {TOTAL_QUESTIONS}</span>
        </div>
        {answers.length === 0 && !isAnswered && (
          <div className="text-center">
            <button onClick={onDefer} className="text-xs font-semibold text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]">
              Take the assessment later
            </button>
          </div>
        )}
        <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(currentNumber / TOTAL_QUESTIONS) * 100}%` }} />
        </div>
        <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <span>About 5–10 minutes</span>
          <span className="flex items-center gap-1"><Gauge className="h-3.5 w-3.5" /> Adaptive level: {visibleLevel}/5</span>
        </div>
      </div>

      <div className="notion-card space-y-5 p-5 sm:p-7">
        <div className="space-y-2 text-center">
          <span className="notion-sticker bg-[var(--accent-blue)] text-[var(--accent-blue-text)]">Dictionary definition</span>
          <p className="font-serif text-[18px] leading-relaxed sm:text-2xl">“{definition}”</p>
          <span className="font-mono text-[10px] text-[var(--text-muted)]">{currentItem.partOfSpeech}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {options.map(word => {
            const isCorrect = word === currentItem.word;
            const isSelected = word === selectedWord;
            let stateClass = 'bg-[var(--bg-subtle)] border-[var(--border-color)]';
            if (isAnswered && isCorrect) stateClass = 'bg-emerald-50 border-emerald-500 text-emerald-900';
            else if (isAnswered && isSelected) stateClass = 'bg-rose-50 border-rose-500 text-rose-900';
            else if (isAnswered) stateClass += ' opacity-50';

            return (
              <button
                key={word}
                disabled={isAnswered}
                onClick={() => handleAnswer(word)}
                className={`relative flex min-h-16 items-center justify-center rounded-xl border px-4 py-3 text-center text-[15px] font-semibold transition-all ${stateClass}`}
              >
                {word}
                {isAnswered && isCorrect && <CheckCircle2 className="absolute right-4 h-4 w-4 text-emerald-600" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="absolute right-4 h-4 w-4 text-rose-600" />}
              </button>
            );
          })}
        </div>

        {!isAnswered && (
          <button onClick={handleUnknown} className="min-h-11 w-full px-4 text-[15px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            I don’t know this one
          </button>
        )}

        {isAnswered && selectedWord !== currentItem.word && (
          <div className="rounded-2xl bg-[var(--accent-yellow)] p-4 text-left text-sm text-[var(--accent-yellow-text)] animate-pop-in">
            <span className="block font-mono text-[10px] font-bold uppercase tracking-wider">Meaning to remember</span>
            <p className="mt-1"><strong>{currentItem.word}</strong> means “{definition}”</p>
          </div>
        )}
        {isAnswered && (
          <DefinitionPanel
            compact
            word={{
              id: currentItem.wordId,
              word: currentItem.word,
              partOfSpeech: currentItem.partOfSpeech,
              definition
            }}
          />
        )}

        <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-[10px] text-[var(--text-muted)]">
          <a href={sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-[var(--text-primary)]">Dictionary source</a>
          <span>Difficulty adapts after every answer</span>
        </div>
      </div>

      {isAnswered && (
        <button onClick={handleNext} className="notion-pill-btn w-full py-3.5 text-sm font-bold animate-pop-in">
          {currentNumber === TOTAL_QUESTIONS ? 'See my result' : 'Next word'} <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
