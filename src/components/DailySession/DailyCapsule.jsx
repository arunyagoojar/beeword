import React, { useEffect, useState } from 'react';
import WordIllustration from '../WordIllustration';
import { buildDailySessionQueue, calculateNextSRSState, shuffleWithSeed, SRS_GRADES } from '../../utils/srsEngine';
import { updateStreakOnSessionComplete } from '../../utils/storage';
import { runViewTransition } from '../../utils/uiTransitions';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';
import { 
  Play, 
  Volume2, 
  Check, 
  ArrowRight, 
  Sparkles, 
  Flame, 
  CheckCircle2, 
  XCircle,
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';
import DefinitionPanel from '../DefinitionPanel';
import WordDetailModal from '../Lexicon/WordDetailModal';

export default function DailyCapsule({
  userProgress,
  onUpdateProgress,
  stats,
  onUpdateStats,
  settings,
  bookmarks,
  onToggleBookmark,
  onNavigateTab,
  studyMode = 'gre',
  vocabulary = [],
  quizPool = [],
  onSessionStateChange
}) {
  const [sessionPhase, setSessionPhase] = useState('idle'); // 'idle' | 'study' | 'quiz' | 'recap'
  const targetMinutes = settings.dailyGoalMinutes || 15;
  const [sessionQueue, setSessionQueue] = useState(null);
  const [sessionQuizPool, setSessionQuizPool] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [activeTab, setActiveTab] = useState(null); // Optional learning detail, hidden until requested
  const [previewWord, setPreviewWord] = useState(null);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedSingle, setSelectedSingle] = useState(null);
  const [selectedPair, setSelectedPair] = useState([]);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });
  const dailyQuizCount = targetMinutes === 10 ? 6 : targetMinutes === 20 ? 10 : 8;
  const todayKey = new Date().toISOString().slice(0, 10);
  const completedToday = stats.lastStudyDate?.slice(0, 10) === todayKey;
  const todaySession = [...(stats.studySessions || [])].reverse().find(session => session.date?.slice(0, 10) === todayKey);

  useEffect(() => {
    onSessionStateChange?.(sessionPhase);
    return () => onSessionStateChange?.('idle');
  }, [sessionPhase, onSessionStateChange]);

  const startSession = () => {
    sound.playClick();
    const seed = `${settings.learningSeed || 'beeword'}:${todayKey}`;
    const queue = buildDailySessionQueue(vocabulary, userProgress, targetMinutes, bookmarks, settings.learningSeed);
    runViewTransition(() => {
      setSessionQueue(queue);
      setSessionQuizPool(shuffleWithSeed(quizPool, `${seed}:quiz`));
      setCurrentWordIndex(0);
      setIsRevealed(false);
      setActiveTab(null);
      setQuizScore({ correct: 0, total: 0 });
      setSessionPhase('study');
    });
  };

  const allSessionWords = sessionQueue 
    ? [...sessionQueue.dueReviews, ...sessionQueue.newWords] 
    : [];
  const activeWord = allSessionWords[currentWordIndex];

  const handleGradeWord = (grade) => {
    if (grade === SRS_GRADES.AGAIN) {
      sound.playIncorrect();
    } else {
      sound.playCorrect();
    }

    const currentProg = userProgress[activeWord.id];
    const updated = calculateNextSRSState(currentProg, grade);
    onUpdateProgress(activeWord.id, updated);

    if (currentWordIndex + 1 < allSessionWords.length) {
      setCurrentWordIndex(currentWordIndex + 1);
      setIsRevealed(false);
      setActiveTab(null);
    } else {
      runViewTransition(() => {
        setSessionPhase('quiz');
        setQuizIndex(0);
        setSelectedSingle(null);
        setSelectedPair([]);
        setIsQuizSubmitted(false);
      });
    }
  };

  const activeSessionQuizPool = sessionQuizPool.length ? sessionQuizPool : quizPool;
  const currentQuiz = activeSessionQuizPool[quizIndex % activeSessionQuizPool.length];
  const isMultiSelect = currentQuiz?.type === 'sentence-equivalence';

  const handleSelectQuizOption = (opt) => {
    if (isQuizSubmitted) return;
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
    }
  };

  const handleSubmitQuizAnswer = () => {
    if (isQuizSubmitted) return;

    let isCorrect = false;
    if (isMultiSelect) {
      if (selectedPair.length !== 2) return;
      const sortedSelected = [...selectedPair].sort();
      const sortedCorrect = [...(currentQuiz.correctAnswers || [])].sort();
      isCorrect = JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
    } else {
      if (!selectedSingle) return;
      isCorrect = selectedSingle.toLowerCase() === currentQuiz.correctAnswer?.toLowerCase();
    }

    if (isCorrect) {
      sound.playCorrect();
    } else {
      sound.playIncorrect();
    }

    setIsQuizSubmitted(true);
    setQuizScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
  };

  const handleUnknownQuizAnswer = () => {
    if (isQuizSubmitted) return;
    sound.playIncorrect();
    setSelectedSingle('__unknown__');
    setSelectedPair([]);
    setIsQuizSubmitted(true);
    setQuizScore(prev => ({ ...prev, total: prev.total + 1 }));
  };

  const handleNextQuiz = () => {
    sound.playClick();
    if (quizIndex + 1 < dailyQuizCount) {
      setQuizIndex(quizIndex + 1);
      setSelectedSingle(null);
      setSelectedPair([]);
      setIsQuizSubmitted(false);
    } else {
      sound.playTriumph();
      try {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } catch (e) {}

      const xp = 50 + quizScore.correct * 15;
      const streakStats = updateStreakOnSessionComplete(stats);
      onUpdateStats({
        ...streakStats,
        totalXp: (stats.totalXp || 0) + xp,
        totalWordsLearned: (stats.totalWordsLearned || 0) + (sessionQueue?.newWords?.length || 0),
        quizAccuracy: {
          correct: (stats.quizAccuracy?.correct || 0) + quizScore.correct,
          total: (stats.quizAccuracy?.total || 0) + quizScore.total
        },
        studySessions: [
          ...(stats.studySessions || []),
          {
            date: new Date().toISOString(),
            durationMinutes: targetMinutes,
            wordsReviewed: sessionQueue?.dueReviews?.length || 0,
            wordsLearned: sessionQueue?.newWords?.length || 0,
            quizQuestions: dailyQuizCount,
            xpGained: xp
          }
        ]
      });
      runViewTransition(() => setSessionPhase('recap'));
    }
  };

  // 1. Idle Home Screen in notion.com Style
  if (sessionPhase === 'idle') {
    const preview = buildDailySessionQueue(vocabulary, userProgress, targetMinutes, bookmarks, settings.learningSeed);

    return (
      <div className="home-screen mx-auto max-w-3xl space-y-6 animate-pop-in">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-yellow)] px-3 py-1.5 text-[12px] font-semibold text-[var(--accent-yellow-text)]">
            <Sparkles className="h-3.5 w-3.5" /><span>Smart review schedule</span>
          </div>
          <h1 className="mx-auto max-w-2xl font-serif text-[34px] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[44px]">{completedToday ? 'Today’s learning is complete.' : 'Your words, remembered forever.'}</h1>
          <p className="mx-auto max-w-lg text-[15px] leading-relaxed text-[var(--text-secondary)]">{completedToday ? 'Your next reviews are scheduled. Come back tomorrow for a fresh set.' : 'Learn a focused set, revisit what memory is losing, and finish with active recall.'}</p>
        </div>

        <div className="text-center">
          {completedToday ? (
            <div className="mx-auto flex min-h-14 w-full max-w-md items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-[var(--accent-green)] px-6 text-[17px] font-semibold text-[var(--accent-green-text)]">
              <CheckCircle2 className="h-5 w-5" />
              <span>Completed for today</span>
            </div>
          ) : (
            <button onClick={startSession} className="notion-pill-btn min-h-14 w-full max-w-md px-6 text-[17px] font-semibold shadow-md">
              <Play className="h-5 w-5 fill-current" />
              <span>Start today’s learning session</span>
            </button>
          )}
        </div>

        {/* Capsule Plan Breakdown Cards */}
        <div className="stagger-list grid grid-cols-3 gap-2.5 max-w-2xl mx-auto">
          <div className="notion-card min-h-24 p-3 text-center flex flex-col justify-center gap-1">
            <span className="text-[12px] font-semibold text-[var(--text-secondary)] block">
              Review
            </span>
            <div className="text-[28px] font-bold leading-none tabular-nums text-[var(--text-primary)]">
              {completedToday ? (todaySession?.wordsReviewed || 0) : preview.dueReviews.length}
            </div>
          </div>

          <div className="notion-card min-h-24 p-3 text-center flex flex-col justify-center gap-1">
            <span className="text-[12px] font-semibold text-[var(--text-secondary)] block whitespace-nowrap">
              New words
            </span>
            <div className="text-[28px] font-bold leading-none tabular-nums text-[var(--text-primary)]">
              {completedToday ? (todaySession?.wordsLearned || 0) : preview.newWords.length}
            </div>
          </div>

          <div className="notion-card min-h-24 p-3 text-center flex flex-col justify-center gap-1">
            <span className="text-[12px] font-semibold text-[var(--text-secondary)] block">
              Quiz
            </span>
            <div className="text-[28px] font-bold leading-none tabular-nums text-[var(--text-primary)]">
              {completedToday ? (todaySession?.quizQuestions || dailyQuizCount) : dailyQuizCount}
            </div>
          </div>
        </div>

        {/* Preview of Curated Words */}
        <section className="notion-card p-4 sm:p-5 max-w-3xl mx-auto space-y-3" aria-labelledby="curated-title">
          <div className="flex items-center justify-between">
            <h2 id="curated-title" className="text-[17px] font-bold text-[var(--text-primary)]">
              Today’s Curated Vocabulary
            </h2>
            <span className="text-[13px] text-[var(--text-muted)]">Swipe to browse</span>
          </div>

          <div className="home-word-strip stagger-list flex gap-3 overflow-x-auto pb-1">
            {preview.newWords.concat(preview.dueReviews).slice(0, 4).map(word => (
              <button
                key={word.id} 
                type="button"
                onClick={() => {
                  sound.playClick();
                  runViewTransition(() => setPreviewWord(word));
                }}
                className="group min-h-40 w-[72%] min-w-[168px] max-w-[220px] shrink-0 snap-start rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4 text-left transition-all hover:border-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                  <h3 className="font-serif text-[18px] font-bold text-[var(--text-primary)]">
                    {word.word}
                  </h3>
                  <span className="mt-1 block font-mono text-[12px] text-[var(--text-muted)]">
                    {word.phonetic}
                  </span>
                  </div>
                  <p className="line-clamp-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">{word.definition}</p>
                  <span className="text-[14px] font-semibold text-[var(--text-primary)]">View word →</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {previewWord && (
          <WordDetailModal
            word={previewWord}
            onClose={() => runViewTransition(() => setPreviewWord(null))}
            isBookmarked={bookmarks.includes(previewWord.id)}
            onToggleBookmark={onToggleBookmark}
          />
        )}
      </div>
    );
  }

  // 2. Active Study Mode (Tactile Card Flow)
  if (sessionPhase === 'study') {
    const isDueReview = currentWordIndex < (sessionQueue?.dueReviews?.length || 0);

    return (
      <div className="space-y-6 w-full max-w-3xl mx-auto animate-pop-in">
        {/* Top Header & Counter */}
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{isDueReview ? 'Memory Reinforcement' : 'New Word Discovery'}</span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] font-bold text-[var(--text-primary)] border border-[var(--border-color)]">
            {currentWordIndex + 1} of {allSessionWords.length}
          </span>
        </div>

        {/* Main Tactile Flashcard */}
        <div className="notion-card p-6 sm:p-8 space-y-6">
          {/* Card Top: Word, Phonetic, Audio, Tags */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="notion-sticker bg-[var(--accent-purple)] text-[var(--accent-purple-text)]">
                  Tier {activeWord.difficultyTier}
                </span>
                <span className="notion-sticker bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  {activeWord.partOfSpeech}
                </span>
                <span className={`notion-sticker ${
                  activeWord.tone === 'positive' ? 'bg-[var(--accent-green)] text-[var(--accent-green-text)]' :
                  activeWord.tone === 'negative' ? 'bg-[var(--accent-rose)] text-[var(--accent-rose-text)]' :
                  'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}>
                  {activeWord.tone} tone
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight pt-1">
                {activeWord.word}
              </h2>
              <span className="font-mono text-xs text-[var(--text-muted)] block">
                {activeWord.phonetic}
              </span>
            </div>

            {/* Ink Illustration & Pronounce Button */}
            <div className="flex flex-col items-center gap-2">
              <WordIllustration 
                type={activeWord.illustration || 'flower'} 
                className="w-14 h-14" 
              />
              <button
                onClick={() => {
                  sound.playClick();
                  speakWord(activeWord.word);
                }}
                className="flex items-center gap-1 text-[11px] font-mono font-medium px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] border border-[var(--border-color)] transition-colors"
                title="Listen to pronunciation"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Speak</span>
              </button>
            </div>
          </div>

          {/* Reveal Active Recall Prompt or Full Details */}
          {!isRevealed ? (
            <div 
              onClick={() => {
                sound.playClick();
                setIsRevealed(true);
              }}
              className="py-10 text-center rounded-2xl bg-[var(--bg-subtle)] border border-dashed border-[var(--border-color)] cursor-pointer hover:border-black/40 transition-all space-y-2 group"
            >
              <p className="font-serif text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                Try retrieving the meaning from memory first.
              </p>
              <span className="inline-block text-xs font-bold font-mono text-[var(--text-primary)] underline underline-offset-4">
                Click to reveal definition & context →
              </span>
            </div>
          ) : (
            <div className="space-y-4 animate-pop-in">
              {/* Definition Box */}
              <DefinitionPanel word={activeWord} isSaved={bookmarks.includes(activeWord.id)} onToggleSaved={onToggleBookmark} />

              {/* Optional learning details stay hidden until requested. */}
              <div className="space-y-2">
                <div className="word-section-grid">
                  {[
                    ['examples', 'Examples'],
                    ['roots', 'Word roots'],
                    ['mnemonic', 'Memory hook']
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => { sound.playClick(); runViewTransition(() => setActiveTab(current => current === id ? null : id)); }}
                      className={`word-section-button justify-center ${activeTab === id ? 'word-section-button-active' : ''}`}
                      aria-expanded={activeTab === id}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {activeTab === 'examples' && (
                  <div className="word-optional-panel animate-pop-in">
                    {activeWord.examples?.length ? activeWord.examples.map((example, index) => (
                      <div key={`${example.sentence}-${index}`} className="word-example-row">
                        <span>{example.type || `Example ${index + 1}`}</span>
                        <p>“{example.sentence}”</p>
                      </div>
                    )) : <p className="word-empty-detail">No example is available yet.</p>}
                  </div>
                )}

                {activeTab === 'roots' && (
                  <div className="word-optional-panel text-xs font-mono animate-pop-in">
                    <p><strong>Root:</strong> {activeWord.roots?.root} ({activeWord.roots?.meaning})</p>
                    {activeWord.roots?.relatedWords && (
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        <strong>Family:</strong> {activeWord.roots.relatedWords.join(', ')}
                      </p>
                    )}
                  </div>
                )}

                {activeTab === 'mnemonic' && (
                  <div className="word-optional-panel text-xs animate-pop-in">
                    <p><strong>Memory hook:</strong> {activeWord.mnemonic}</p>
                    {activeWord.nuanceNote && (
                      <p className="font-serif pt-1 text-[11.5px]"><strong>{studyMode === 'gre' ? 'GRE nuance' : 'Usage nuance'}:</strong> {activeWord.nuanceNote}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4-Grade Spaced Repetition Reaction Buttons */}
        {isRevealed && (
          <div className="space-y-2 animate-pop-in">
            <span className="text-xs font-mono text-[var(--text-secondary)] block text-center">
              Select your recall confidence to schedule next review:
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => handleGradeWord(SRS_GRADES.AGAIN)}
                className="notion-card p-3 text-center hover:border-rose-400 hover:bg-rose-50/50 transition-all cursor-pointer"
              >
                <span className="text-xs font-bold text-rose-600 block">Again</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">1 day</span>
              </button>

              <button
                onClick={() => handleGradeWord(SRS_GRADES.HARD)}
                className="notion-card p-3 text-center hover:border-amber-400 hover:bg-amber-50/50 transition-all cursor-pointer"
              >
                <span className="text-xs font-bold text-amber-600 block">Hard</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">3 days</span>
              </button>

              <button
                onClick={() => handleGradeWord(SRS_GRADES.GOOD)}
                className="notion-card p-3 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer"
              >
                <span className="text-xs font-bold text-blue-600 block">Good</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">7 days</span>
              </button>

              <button
                onClick={() => handleGradeWord(SRS_GRADES.EASY)}
                className="notion-card p-3 text-center hover:border-emerald-400 hover:bg-emerald-50/50 transition-all cursor-pointer"
              >
                <span className="text-xs font-bold text-emerald-600 block">Easy</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">16+ days</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. Synthesis Quiz Phase
  if (sessionPhase === 'quiz') {
    return (
      <div className="space-y-6 max-w-xl mx-auto animate-pop-in">
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)]">
          <span className="font-bold text-[var(--text-primary)]">{studyMode === 'gre' ? 'GRE Synthesis Quiz' : 'Context Synthesis Quiz'}</span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] font-bold text-[var(--text-primary)] border border-[var(--border-color)]">
            Q {quizIndex + 1} of {dailyQuizCount}
          </span>
        </div>

        <div className="notion-card p-5 sm:p-8 lg:p-10 space-y-5 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="notion-sticker bg-[var(--accent-purple)] text-[var(--accent-purple-text)]">
              Tier {currentQuiz.tier} Item
            </span>
            <span className="notion-sticker bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              {isMultiSelect ? "Select 2 Choices" : "Text Completion"}
            </span>
          </div>

          <p className="font-serif text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-line">
            {currentQuiz.prompt}
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-2">
            {currentQuiz.options.map((opt, i) => {
              const isSelected = isMultiSelect ? selectedPair.includes(opt) : selectedSingle === opt;
              let isTargetCorrect = false;
              if (isMultiSelect) isTargetCorrect = currentQuiz.correctAnswers?.includes(opt);
              else isTargetCorrect = opt.toLowerCase() === currentQuiz.correctAnswer?.toLowerCase();

              let btnStyle = "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)]";
              if (isQuizSubmitted) {
                if (isTargetCorrect) btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
                else if (isSelected && !isTargetCorrect) btnStyle = "bg-rose-50 border-rose-500 text-rose-900";
                else btnStyle = "opacity-50";
              } else if (isSelected) {
                btnStyle = "bg-[#111111] text-white border-black font-bold shadow-xs";
              }

              return (
                <button
                  key={i}
                  disabled={isQuizSubmitted}
                  onClick={() => handleSelectQuizOption(opt)}
                  className={`relative w-full min-h-14 p-3.5 rounded-xl border text-center text-xs transition-all flex items-center justify-center ${btnStyle}`}
                >
                  <div className="flex items-center justify-center gap-3 px-7">
                    <span className={`absolute left-4 w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold ${
                      isSelected && !isQuizSubmitted ? 'bg-white/20 text-white' : 'bg-black/5 text-[var(--text-secondary)]'
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="capitalize text-[15px] font-medium leading-snug">{opt}</span>
                  </div>
                  {isQuizSubmitted && isTargetCorrect && <CheckCircle2 className="absolute right-4 w-4 h-4 text-emerald-600" />}
                  {isQuizSubmitted && isSelected && !isTargetCorrect && <XCircle className="absolute right-4 w-4 h-4 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {!isQuizSubmitted && (
            <button onClick={handleUnknownQuizAnswer} className="w-full py-2 text-xs font-semibold text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]">
              I don’t know this one
            </button>
          )}

          {isQuizSubmitted && (
            <div className="p-3.5 rounded-xl bg-[var(--accent-yellow)] text-[var(--accent-yellow-text)] text-xs space-y-1 animate-pop-in">
              <span className="font-mono font-bold uppercase block text-[10px]">
                Strategy Clue & Rationale
              </span>
              <p className="font-serif leading-relaxed">
                {currentQuiz.explanation}
              </p>
            </div>
          )}
          {isQuizSubmitted && (() => {
            const targetId = currentQuiz.targetWordId || currentQuiz.targetWordIds?.[0];
            const quizWord = vocabulary.find(word => word.id === targetId)
              || vocabulary.find(word => word.word.toLowerCase() === currentQuiz.correctAnswer?.toLowerCase());
            return quizWord ? <DefinitionPanel word={quizWord} compact isSaved={bookmarks.includes(quizWord.id)} onToggleSaved={onToggleBookmark} /> : null;
          })()}
        </div>

        <div>
          {!isQuizSubmitted ? (
            <button
              disabled={isMultiSelect ? selectedPair.length !== 2 : !selectedSingle}
              onClick={handleSubmitQuizAnswer}
              className={`notion-pill-btn w-full py-4 text-sm font-bold shadow-md ${
                (isMultiSelect ? selectedPair.length !== 2 : !selectedSingle) ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            >
              <span>{isMultiSelect ? 'Submit Pair (2 Selected)' : 'Submit Answer'}</span>
            </button>
          ) : (
            <button
              onClick={handleNextQuiz}
              className="notion-pill-btn w-full py-4 text-sm font-bold shadow-md flex items-center justify-center gap-2"
            >
              <span>{quizIndex + 1 < dailyQuizCount ? 'Next Quiz Question' : 'Complete Daily Capsule'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // 4. Milestone Recap
  if (sessionPhase === 'recap') {
    return (
      <div className="space-y-6 max-w-xl mx-auto text-center animate-pop-in pt-4">
        <div className="w-16 h-16 rounded-full bg-[var(--accent-green)] text-[var(--accent-green-text)] flex items-center justify-center mx-auto shadow-xs">
          <Check className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            Daily Capsule Complete!
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Spaced repetition intervals successfully calibrated for all {allSessionWords.length} words.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="notion-card p-4 text-center">
            <Flame className="w-4 h-4 text-amber-500 mx-auto mb-1" />
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)] block">
              {stats.streak}d
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">Active Streak</span>
          </div>

          <div className="notion-card p-4 text-center">
            <Sparkles className="w-4 h-4 text-indigo-500 mx-auto mb-1" />
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)] block">
              +65 XP
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">Earned</span>
          </div>

          <div className="notion-card p-4 text-center">
            <BookOpen className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)] block">
              {allSessionWords.length}
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">Words Mastered</span>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={() => onNavigateTab('vault')}
            className="notion-pill-btn flex-1 text-xs py-3"
          >
            Explore Word Vault
          </button>

          <button
            onClick={() => onNavigateTab('arena')}
            className="notion-pill-btn notion-pill-btn-outline flex-1 text-xs py-3"
          >
            Practice Quiz Arena
          </button>
        </div>
      </div>
    );
  }

  return null;
}
