import React, { useState, useEffect } from 'react';
import NotionCover from '../Notion/NotionCover';
import NotionCallout from '../Notion/NotionCallout';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import { GRE_QUIZ_POOL } from '../../data/greVocabulary';
import { sound } from '../../utils/soundEffects';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Timer, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function NotionQuizArena({ stats, onUpdateStats }) {
  const [activeMode, setActiveMode] = useState('menu');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSingle, setSelectedSingle] = useState(null);
  const [selectedPair, setSelectedPair] = useState([]);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [blitzTimeLeft, setBlitzTimeLeft] = useState(60);
  const [isTimerActive, setIsTimerActive] = useState(false);

  useEffect(() => {
    let timer = null;
    if (isTimerActive && blitzTimeLeft > 0) {
      timer = setInterval(() => {
        setBlitzTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsTimerActive(false);
            setIsFinished(true);
            sound.playTriumph();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTimerActive, blitzTimeLeft]);

  const startMode = (mode) => {
    sound.playClick();
    setActiveMode(mode);
    setCurrentIndex(0);
    setSelectedSingle(null);
    setSelectedPair([]);
    setIsAnswerSubmitted(false);
    setScore(0);
    setIsFinished(false);

    if (mode === 'blitz') {
      setBlitzTimeLeft(60);
      setIsTimerActive(true);
    } else {
      setIsTimerActive(false);
    }
  };

  const questions = GRE_QUIZ_POOL;
  const currentQ = questions[currentIndex % questions.length];
  const isMultiSelect = currentQ?.type === 'sentence-equivalence';

  const handleSelectOption = (opt) => {
    if (isAnswerSubmitted) return;
    sound.playClick();

    if (isMultiSelect) {
      if (selectedPair.includes(opt)) {
        setSelectedPair(selectedPair.filter(o => o !== opt));
      } else {
        if (selectedPair.length < 2) {
          setSelectedPair([...selectedPair, opt]);
        }
      }
    } else {
      setSelectedSingle(opt);
      if (activeMode === 'blitz') {
        const isCorrect = opt.toLowerCase() === currentQ.correctAnswer.toLowerCase();
        if (isCorrect) {
          sound.playCorrect();
          setScore(s => s + 1);
        } else {
          sound.playIncorrect();
        }
        setTimeout(() => {
          setSelectedSingle(null);
          setCurrentIndex(c => c + 1);
        }, 200);
      }
    }
  };

  const handleSubmit = () => {
    if (isAnswerSubmitted) return;

    let isCorrect = false;
    if (isMultiSelect) {
      if (selectedPair.length !== 2) return;
      const sortedSelected = [...selectedPair].sort();
      const sortedCorrect = [...(currentQ.correctAnswers || [])].sort();
      isCorrect = JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
    } else {
      if (!selectedSingle) return;
      isCorrect = selectedSingle.toLowerCase() === currentQ.correctAnswer?.toLowerCase();
    }

    if (isCorrect) {
      sound.playCorrect();
      setScore(s => s + 1);
    } else {
      sound.playIncorrect();
    }

    setIsAnswerSubmitted(true);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setSelectedSingle(null);
      setSelectedPair([]);
      setIsAnswerSubmitted(false);
    } else {
      setIsFinished(true);
      sound.playTriumph();
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (e) {}
    }
  };

  if (activeMode === 'menu') {
    return (
      <div className="w-full">
        <NotionCover 
          icon="⚔️" 
          title="GRE Quiz Arena" 
          description="Interactive testing laboratory for authentic GRE verbal question types: Sentence Equivalence, Text Completion, and Rapid Speed Blitz."
          coverUrl="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80"
        />

        <div className="px-5 md:px-12 pb-16 space-y-4 max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Mode 1: Sentence Equivalence */}
            <div 
              onClick={() => startMode('sentence-equivalence')}
              className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] hover:border-[var(--border-strong)] shadow-2xs hover:shadow-xs cursor-pointer transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xl">⚖️</span>
                  <NotionPropertyTag label="Select 2 of 6" color="purple" />
                </div>
                <h3 className="font-bold text-base text-[var(--text-main)]">
                  Sentence Equivalence
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-serif leading-relaxed">
                  Identify the exact TWO words that produce equivalent sentence meanings without changing grammatical tone.
                </p>
              </div>
              <button className="notion-btn w-full text-xs font-semibold py-2">
                Launch Trainer →
              </button>
            </div>

            {/* Mode 2: Text Completion */}
            <div 
              onClick={() => startMode('text-completion')}
              className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] hover:border-[var(--border-strong)] shadow-2xs hover:shadow-xs cursor-pointer transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xl">🧩</span>
                  <NotionPropertyTag label="Structural Logic" color="blue" />
                </div>
                <h3 className="font-bold text-base text-[var(--text-main)]">
                  Text Completion
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-serif leading-relaxed">
                  Deduce missing words using structural pivot clues (e.g. although, however, notwithstanding, despite).
                </p>
              </div>
              <button className="notion-btn w-full text-xs font-semibold py-2">
                Launch Challenge →
              </button>
            </div>

            {/* Mode 3: 60s Speed Blitz */}
            <div 
              onClick={() => startMode('blitz')}
              className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] hover:border-[var(--border-strong)] shadow-2xs hover:shadow-xs cursor-pointer transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xl">⚡</span>
                  <NotionPropertyTag label="60 Seconds" color="red" />
                </div>
                <h3 className="font-bold text-base text-[var(--text-main)]">
                  Rapid Recall Blitz
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-serif leading-relaxed">
                  Fast-paced rapid fire burst testing vocabulary automaticity and retrieval under authentic exam clock pressure.
                </p>
              </div>
              <button className="notion-btn w-full text-xs font-semibold py-2">
                Start 60s Blitz →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Quiz View
  return (
    <div className="w-full">
      <NotionCover 
        icon="⚔️" 
        title={activeMode === 'blitz' ? `60s Speed Blitz (${blitzTimeLeft}s left)` : `Question ${currentIndex + 1} of ${questions.length}`}
        showCover={false}
      />

      <div className="px-5 md:px-12 pb-16 space-y-4 max-w-3xl">
        <div className="flex items-center justify-between">
          <button
            onClick={() => { sound.playClick(); setActiveMode('menu'); }}
            className="notion-btn text-xs"
          >
            ← Back to Arena
          </button>
          <span className="text-xs font-mono font-semibold text-[var(--text-main)]">
            Score: {score} Points
          </span>
        </div>

        {/* Question Card */}
        <div className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] space-y-4 shadow-2xs">
          <div className="flex items-center gap-2">
            <NotionPropertyTag label={`Tier ${currentQ.tier} GRE Item`} color="purple" />
            <NotionPropertyTag label={isMultiSelect ? "Select 2 Options" : "Single Choice"} color="blue" />
          </div>

          <p className="font-serif text-sm leading-relaxed whitespace-pre-line text-[var(--text-main)]">
            {currentQ.prompt}
          </p>

          <div className="space-y-2 pt-1">
            {currentQ.options.map((opt, i) => {
              const isSelected = isMultiSelect ? selectedPair.includes(opt) : selectedSingle === opt;
              let isTargetCorrect = false;
              if (isMultiSelect) isTargetCorrect = currentQ.correctAnswers?.includes(opt);
              else isTargetCorrect = opt.toLowerCase() === currentQ.correctAnswer?.toLowerCase();

              let style = "bg-[var(--bg-subtle)] border-[var(--border-light)] text-[var(--text-main)]";
              if (isAnswerSubmitted) {
                if (isTargetCorrect) style = "bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold";
                else if (isSelected && !isTargetCorrect) style = "bg-rose-50 border-rose-500 text-rose-900 dark:bg-rose-950/40 dark:text-rose-300";
                else style = "opacity-50";
              } else if (isSelected) {
                style = "bg-[#2383E2]/10 border-[#2383E2] text-[#2383E2] font-semibold";
              }

              return (
                <button
                  key={i}
                  disabled={isAnswerSubmitted}
                  onClick={() => handleSelectOption(opt)}
                  className={`w-full p-3 rounded-md border text-left text-xs transition-all flex items-center justify-between ${style}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded bg-[var(--bg-card)] border border-[var(--border-light)] flex items-center justify-center font-mono font-bold text-[10px]">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="capitalize text-sm font-medium">{opt}</span>
                  </div>
                  {isAnswerSubmitted && isTargetCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  {isAnswerSubmitted && isSelected && !isTargetCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {isAnswerSubmitted && (
            <NotionCallout icon="💡" color="yellow" title="Strategy Rationale">
              <p className="font-serif text-xs leading-relaxed">
                {currentQ.explanation}
              </p>
            </NotionCallout>
          )}
        </div>

        {activeMode !== 'blitz' && (
          <div>
            {!isAnswerSubmitted ? (
              <button
                disabled={isMultiSelect ? selectedPair.length !== 2 : !selectedSingle}
                onClick={handleSubmit}
                className="notion-btn notion-btn-primary py-3 px-6 w-full text-sm font-semibold"
              >
                {isMultiSelect ? 'Submit Pair (2 Selected)' : 'Submit Answer'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="notion-btn notion-btn-primary py-3 px-6 w-full text-sm font-semibold flex items-center justify-center gap-2"
              >
                <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'View Arena Results'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
