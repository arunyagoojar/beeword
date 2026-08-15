import React, { useState, useEffect, useMemo } from 'react';
import { sound } from '../../utils/soundEffects';
import { BookmarkCheck, CheckCircle2, ChevronRight, XCircle, ArrowRight, Scale, TextCursorInput, Timer } from 'lucide-react';
import confetti from 'canvas-confetti';
import DefinitionPanel from '../DefinitionPanel';
import { runViewTransition } from '../../utils/uiTransitions';

export default function QuizArena({ stats, onUpdateStats, studyMode = 'gre', quizPool = [], vocabulary = [], bookmarks = [], onToggleBookmark }) {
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
    runViewTransition(() => {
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
    });
  };

  const savedQuestions = useMemo(() => {
    const savedWords = vocabulary.filter(word => bookmarks.includes(word.id));
    return savedWords.map((word, index) => {
      const distractors = vocabulary
        .filter(candidate => candidate.id !== word.id)
        .slice(index * 3, index * 3 + 3)
        .map(candidate => candidate.word);
      const options = [word.word, ...distractors].sort((a, b) => a.localeCompare(b));
      return {
        id: `saved-${word.id}`,
        type: 'text-completion',
        tier: word.difficultyTier || 1,
        prompt: `Which saved word means: “${word.simpleDefinition || word.definition}”?`,
        options,
        correctAnswer: word.word,
        targetWordId: word.id,
        explanation: `${word.word} is the word in your personal dictionary that matches this meaning.`
      };
    });
  }, [bookmarks, vocabulary]);

  const questions = activeMode === 'saved' ? savedQuestions : quizPool;
  const currentQ = questions[currentIndex % questions.length];
  const currentTargetId = currentQ?.targetWordId || currentQ?.targetWordIds?.[0];
  const currentWord = vocabulary.find(word => word.id === currentTargetId)
    || vocabulary.find(word => word.word.toLowerCase() === currentQ?.correctAnswer?.toLowerCase());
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

  const handleUnknown = () => {
    if (isAnswerSubmitted) return;
    sound.playIncorrect();
    setSelectedSingle('__unknown__');
    setSelectedPair([]);
    setIsAnswerSubmitted(true);
    if (activeMode === 'blitz') setIsTimerActive(false);
  };

  const handleContinueAfterUnknown = () => {
    setCurrentIndex(index => index + 1);
    setSelectedSingle(null);
    setSelectedPair([]);
    setIsAnswerSubmitted(false);
    if (activeMode === 'blitz' && blitzTimeLeft > 0) setIsTimerActive(true);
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

  // Menu Mode
  if (activeMode === 'menu') {
    const practiceModes = [
      {
        id: 'sentence-equivalence',
        label: 'Pick two answers',
        title: 'Sentence Equivalence',
        description: 'Choose two words that preserve the same sentence meaning.',
        icon: Scale,
        accent: 'bg-[var(--accent-purple)] text-[var(--accent-purple-text)]'
      },
      {
        id: 'text-completion',
        label: 'Context reasoning',
        title: 'Text Completion',
        description: 'Use sentence structure and contrast clues to find the missing word.',
        icon: TextCursorInput,
        accent: 'bg-[var(--accent-blue)] text-[var(--accent-blue-text)]'
      },
      {
        id: 'blitz',
        label: '60-second round',
        title: 'Speed Blitz',
        description: 'Build faster recall with a focused timed round.',
        icon: Timer,
        accent: 'bg-[var(--accent-rose)] text-[var(--accent-rose-text)]'
      },
      {
        id: 'saved',
        label: 'Personal recall',
        title: 'My Dictionary Review',
        description: savedQuestions.length ? `Review ${savedQuestions.length} saved ${savedQuestions.length === 1 ? 'word' : 'words'}.` : 'Save a word first to unlock this practice.',
        icon: BookmarkCheck,
        accent: 'bg-[var(--accent-yellow)] text-[var(--accent-yellow-text)]',
        disabled: !savedQuestions.length
      }
    ];

    return (
      <div className="compact-screen space-y-6 max-w-4xl mx-auto animate-pop-in">
        <div className="text-center space-y-2">
          <h2 className="font-serif text-[32px] sm:text-[40px] font-bold text-[var(--text-primary)] tracking-[-0.025em]">
            {studyMode === 'gre' ? 'GRE Quiz Arena' : 'Vocabulary Practice Arena'}
          </h2>
          <p className="text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-xl mx-auto">
            {studyMode === 'gre'
              ? 'Practice the question formats and vocabulary reasoning used on the GRE.'
              : 'Strengthen context, recall, and word relationships through focused practice.'}
          </p>
        </div>

        <div className="stagger-list grid grid-cols-1 gap-3 lg:grid-cols-2">
          {practiceModes.map(mode => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                disabled={mode.disabled}
                onClick={() => startMode(mode.id)}
                className="practice-mode-button notion-card group"
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${mode.accent}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block text-[12px] font-semibold text-[var(--text-muted)]">{mode.label}</span>
                  <span className="mt-0.5 block text-[18px] font-bold text-[var(--text-primary)]">{mode.title}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-[var(--text-secondary)]">{mode.description}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Quiz
  return (
    <div className="space-y-6 w-full max-w-3xl mx-auto animate-pop-in">
      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)]">
        <button
          onClick={() => { sound.playClick(); runViewTransition(() => setActiveMode('menu')); }}
          className="hover:text-[var(--text-primary)] underline"
        >
          ← Exit Arena
        </button>

        {activeMode === 'blitz' ? (
          <span className="px-3 py-1 rounded-full bg-[var(--accent-rose)] text-[var(--accent-rose-text)] font-bold flex items-center gap-1">
            <Timer className="w-3.5 h-3.5" />
            <span>{blitzTimeLeft}s remaining</span>
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] font-bold text-[var(--text-primary)] border border-[var(--border-color)]">
            Q {currentIndex + 1} of {questions.length}
          </span>
        )}

        <span className="font-bold text-[var(--text-primary)]">
          Score: {score}
        </span>
      </div>

      <div className="notion-card p-5 sm:p-8 lg:p-10 space-y-5 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="notion-sticker bg-[var(--accent-purple)] text-[var(--accent-purple-text)] text-[10px]">
            Tier {currentQ.tier} Item
          </span>
          <span className="notion-sticker bg-[var(--bg-subtle)] text-[var(--text-secondary)] text-[10px]">
            {isMultiSelect ? "Select 2 Choices" : "Text Completion"}
          </span>
        </div>

        <p className="font-serif text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-line">
          {currentQ.prompt}
        </p>

        <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-2">
          {currentQ.options.map((opt, i) => {
            const isSelected = isMultiSelect ? selectedPair.includes(opt) : selectedSingle === opt;
            let isTargetCorrect = false;
            if (isMultiSelect) isTargetCorrect = currentQ.correctAnswers?.includes(opt);
            else isTargetCorrect = opt.toLowerCase() === currentQ.correctAnswer?.toLowerCase();

            let btnStyle = "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)]";
            if (isAnswerSubmitted) {
              if (isTargetCorrect) btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
              else if (isSelected && !isTargetCorrect) btnStyle = "bg-rose-50 border-rose-500 text-rose-900";
              else btnStyle = "opacity-50";
            } else if (isSelected) {
              btnStyle = "bg-[#111111] text-white border-black font-bold shadow-xs";
            }

            return (
              <button
                key={i}
                disabled={isAnswerSubmitted}
                onClick={() => handleSelectOption(opt)}
                className={`relative w-full min-h-14 p-3.5 rounded-xl border text-center text-xs transition-all flex items-center justify-center ${btnStyle}`}
              >
                <div className="flex items-center justify-center gap-3 px-7">
                  <span className={`absolute left-4 w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold ${
                    isSelected && !isAnswerSubmitted ? 'bg-white/20 text-white' : 'bg-black/5 text-[var(--text-secondary)]'
                  }`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                    <span className="capitalize text-[15px] font-medium leading-snug">{opt}</span>
                </div>
                {isAnswerSubmitted && isTargetCorrect && <CheckCircle2 className="absolute right-4 w-4 h-4 text-emerald-600" />}
                {isAnswerSubmitted && isSelected && !isTargetCorrect && <XCircle className="absolute right-4 w-4 h-4 text-rose-600" />}
              </button>
            );
          })}
        </div>

        {!isAnswerSubmitted && (
          <button onClick={handleUnknown} className="w-full py-2 text-xs font-semibold text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]">
            I don’t know this one
          </button>
        )}

        {isAnswerSubmitted && (
          <div className="p-3.5 rounded-xl bg-[var(--accent-yellow)] text-[var(--accent-yellow-text)] text-xs space-y-1 animate-pop-in">
            <span className="font-mono font-bold uppercase block text-[10px]">
              Strategy Rationale
            </span>
            <p className="font-serif leading-relaxed">
              {currentQ.explanation}
            </p>
          </div>
        )}
        {isAnswerSubmitted && currentWord && <DefinitionPanel word={currentWord} compact isSaved={bookmarks.includes(currentWord.id)} onToggleSaved={onToggleBookmark} />}
      </div>

      {activeMode !== 'blitz' && (
        <div>
          {!isAnswerSubmitted ? (
            <button
              disabled={isMultiSelect ? selectedPair.length !== 2 : !selectedSingle}
              onClick={handleSubmit}
              className={`notion-pill-btn w-full py-4 text-sm font-bold shadow-md ${
                (isMultiSelect ? selectedPair.length !== 2 : !selectedSingle) ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            >
              <span>{isMultiSelect ? 'Submit Pair (2 Selected)' : 'Submit Answer'}</span>
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="notion-pill-btn w-full py-4 text-sm font-bold shadow-md flex items-center justify-center gap-2"
            >
              <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'View Arena Results'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}


      {activeMode === 'blitz' && isAnswerSubmitted && (
        <button onClick={handleContinueAfterUnknown} className="notion-pill-btn w-full py-4 text-sm font-bold shadow-md">
          I understand — next word <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
