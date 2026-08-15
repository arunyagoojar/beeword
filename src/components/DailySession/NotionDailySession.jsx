import React, { useState } from 'react';
import NotionCover from '../Notion/NotionCover';
import NotionCallout from '../Notion/NotionCallout';
import NotionToggle from '../Notion/NotionToggle';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import WordIllustration from '../WordIllustration';
import { GRE_VOCABULARY, GRE_QUIZ_POOL } from '../../data/greVocabulary';
import { buildDailySessionQueue, calculateNextSRSState, SRS_GRADES } from '../../utils/srsEngine';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';
import { 
  Play, 
  Volume2, 
  Check, 
  ArrowRight, 
  RotateCcw, 
  Brain, 
  Sparkles, 
  Flame, 
  CheckCircle2, 
  XCircle,
  Clock,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function NotionDailySession({
  userProgress,
  onUpdateProgress,
  stats,
  onUpdateStats,
  settings,
  bookmarks,
  onToggleBookmark,
  onNavigatePage
}) {
  const [sessionPhase, setSessionPhase] = useState('idle'); // 'idle' | 'study' | 'quiz' | 'recap'
  const [targetMinutes, setTargetMinutes] = useState(settings.dailyGoalMinutes || 15);
  const [sessionQueue, setSessionQueue] = useState(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedSingle, setSelectedSingle] = useState(null);
  const [selectedPair, setSelectedPair] = useState([]);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const startSession = () => {
    sound.playClick();
    const queue = buildDailySessionQueue(GRE_VOCABULARY, userProgress, targetMinutes);
    setSessionQueue(queue);
    setCurrentWordIndex(0);
    setIsRevealed(false);
    setSessionPhase('study');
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
    } else {
      // Proceed to Quiz Phase
      setSessionPhase('quiz');
      setQuizIndex(0);
      setSelectedSingle(null);
      setSelectedPair([]);
      setIsQuizSubmitted(false);
    }
  };

  const currentQuiz = GRE_QUIZ_POOL[quizIndex % GRE_QUIZ_POOL.length];
  const isMultiSelect = currentQuiz?.type === 'sentence-equivalence';

  const handleSelectOption = (opt) => {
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

  const handleNextQuiz = () => {
    sound.playClick();
    if (quizIndex + 1 < 3) {
      setQuizIndex(quizIndex + 1);
      setSelectedSingle(null);
      setSelectedPair([]);
      setIsQuizSubmitted(false);
    } else {
      // Session Complete!
      sound.playTriumph();
      try {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } catch (e) {}

      const xp = 50 + quizScore.correct * 15;
      onUpdateStats({
        ...stats,
        totalXp: (stats.totalXp || 0) + xp,
        totalWordsLearned: (stats.totalWordsLearned || 0) + (sessionQueue?.newWords?.length || 0),
        streak: Math.max(1, (stats.streak || 0) + 1)
      });
      setSessionPhase('recap');
    }
  };

  // 1. Idle Home Screen: Document Capsule Dashboard
  if (sessionPhase === 'idle') {
    const preview = buildDailySessionQueue(GRE_VOCABULARY, userProgress, targetMinutes);

    return (
      <div className="w-full">
        <NotionCover 
          icon="⚡" 
          title="Daily Study Capsule" 
          description="A calibrated 10–20 minute microlearning session combining Spaced Repetition (SM-2) memory defense, multi-sensory discovery, and interleaved GRE testing."
          coverUrl="https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=1200&q=80"
        />

        <div className="px-5 md:px-12 pb-16 space-y-6 max-w-4xl">
          {/* Target Pace Setting Property */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-light)] text-xs">
            <span className="text-[var(--text-muted)] font-medium flex items-center gap-1.5 font-mono">
              <Clock className="w-3.5 h-3.5" /> Session Duration:
            </span>
            <div className="flex items-center gap-1.5">
              {[10, 15, 20].map(mins => (
                <button
                  key={mins}
                  onClick={() => {
                    sound.playClick();
                    setTargetMinutes(mins);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-all ${
                    targetMinutes === mins
                      ? 'bg-[var(--text-main)] text-[var(--bg-page)] font-bold shadow-2xs'
                      : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-light)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          {/* Today's Queue Breakdown Callout */}
          <NotionCallout icon="📋" color="blue" title={`Today's Retention Plan (${targetMinutes} min capsule)`}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2 font-sans">
              <div className="p-2.5 bg-[var(--bg-card)] rounded-md border border-[var(--border-light)]">
                <span className="text-[11px] font-mono text-[var(--text-muted)] block">1. Spaced Review</span>
                <span className="text-xl font-bold text-[var(--text-main)]">{preview.dueReviews.length}</span>
                <span className="text-[11px] text-[var(--text-muted)] block">Due recall words</span>
              </div>

              <div className="p-2.5 bg-[var(--bg-card)] rounded-md border border-[var(--border-light)]">
                <span className="text-[11px] font-mono text-[var(--text-muted)] block">2. New Discovery</span>
                <span className="text-xl font-bold text-[var(--text-main)]">{preview.newWords.length}</span>
                <span className="text-[11px] text-[var(--text-muted)] block">High-yield words</span>
              </div>

              <div className="p-2.5 bg-[var(--bg-card)] rounded-md border border-[var(--border-light)]">
                <span className="text-[11px] font-mono text-[var(--text-muted)] block">3. Interleaved Quiz</span>
                <span className="text-xl font-bold text-[var(--text-main)]">3 Qs</span>
                <span className="text-[11px] text-[var(--text-muted)] block">Text Completion</span>
              </div>
            </div>
          </NotionCallout>

          {/* Action Button */}
          <button
            onClick={startSession}
            className="notion-btn notion-btn-primary py-3 px-6 text-sm font-semibold w-full sm:w-auto shadow-xs"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Begin Today's {targetMinutes}-Min Session</span>
          </button>

          {/* Tips Callout */}
          <NotionCallout icon="💡" color="yellow" title="How the Spaced Repetition Engine works">
            Words you review today are scheduled with dynamic memory stability ($S$). Recall grades (*Again, Hard, Good, Easy*) calculate the exact interval in days before memory decay occurs.
          </NotionCallout>
        </div>
      </div>
    );
  }

  // 2. Study Phase: Document Card Flow
  if (sessionPhase === 'study') {
    const isDueReview = currentWordIndex < (sessionQueue?.dueReviews?.length || 0);

    return (
      <div className="w-full">
        <NotionCover 
          icon={isDueReview ? "🔄" : "✨"} 
          title={isDueReview ? `Reviewing Word ${currentWordIndex + 1} of ${allSessionWords.length}` : `Discovering New Word ${currentWordIndex + 1} of ${allSessionWords.length}`}
          showCover={false}
        />

        <div className="px-5 md:px-12 pb-16 space-y-5 max-w-3xl">
          {/* Progress Bar & Counter */}
          <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] border-b border-[var(--border-light)] pb-2">
            <span>{isDueReview ? "Phase 1: Memory Re-Activation" : "Phase 2: Discovery & Dual Coding"}</span>
            <span>{currentWordIndex + 1} / {allSessionWords.length}</span>
          </div>

          {/* Word Header Block */}
          <div className="p-6 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] shadow-2xs space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-baseline gap-3">
                  <h2 className="text-3xl font-bold text-[var(--text-main)]">
                    {activeWord.word}
                  </h2>
                  <span className="font-mono text-sm text-[var(--text-muted)]">
                    {activeWord.phonetic}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <NotionPropertyTag label={`Tier ${activeWord.difficultyTier}`} color="purple" />
                  <NotionPropertyTag label={activeWord.partOfSpeech} color="gray" />
                  <NotionPropertyTag label={`${activeWord.tone} tone`} color={activeWord.tone === 'positive' ? 'green' : activeWord.tone === 'negative' ? 'red' : 'gray'} />
                </div>
              </div>

              {/* Audio Pronunciation Button */}
              <button
                onClick={() => {
                  sound.playClick();
                  speakWord(activeWord.word);
                }}
                className="notion-btn py-2 px-3 hover:text-[#2383E2]"
                title="Audio pronunciation"
              >
                <Volume2 className="w-4 h-4" />
                <span className="text-xs font-mono">Speak</span>
              </button>
            </div>

            {/* Reveal Definition or Full Context */}
            {!isRevealed ? (
              <div className="py-8 text-center bg-[var(--bg-subtle)] rounded-md border border-dashed border-[var(--border-light)] space-y-3">
                <p className="text-xs text-[var(--text-muted)] font-serif">
                  Test your active memory recall before checking the definition and roots.
                </p>
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsRevealed(true);
                  }}
                  className="notion-btn notion-btn-primary py-2 px-4 text-xs font-medium"
                >
                  Reveal Definition & Context
                </button>
              </div>
            ) : (
              <div className="space-y-4 animate-fadeIn">
                {/* Definition Callout */}
                <NotionCallout icon="📖" color="gray" title="Definition">
                  <p className="font-serif text-[14.5px] leading-relaxed">
                    {activeWord.definition}
                  </p>
                </NotionCallout>

                {/* Toggle: Contextual Examples */}
                <NotionToggle title={`Contextual Examples (${activeWord.examples?.length || 0})`} defaultOpen={true}>
                  <div className="space-y-2 pt-1">
                    {activeWord.examples?.map((ex, i) => (
                      <div key={i} className="p-2.5 rounded bg-[var(--bg-subtle)] text-xs space-y-0.5">
                        <span className="text-[10px] font-mono uppercase font-bold text-[var(--text-muted)]">
                          {ex.type === 'academic' ? '🎓 Academic GRE' : ex.type === 'editorial' ? '📰 Editorial Prose' : '📖 Literary'}
                        </span>
                        <p className="font-serif leading-relaxed text-[13px]">
                          "{ex.sentence}"
                        </p>
                      </div>
                    ))}
                  </div>
                </NotionToggle>

                {/* Toggle: Roots & Morphological Breakdown */}
                {activeWord.roots && (
                  <NotionToggle title={`Etymology & Roots: ${activeWord.roots.root}`} defaultOpen={false}>
                    <div className="p-3 rounded bg-[var(--bg-subtle)] text-xs space-y-1 font-mono">
                      <p><strong>Root Origin:</strong> {activeWord.roots.root}</p>
                      <p><strong>Literal Meaning:</strong> {activeWord.roots.meaning}</p>
                      {activeWord.roots.relatedWords && (
                        <p><strong>Related Cognates:</strong> {activeWord.roots.relatedWords.join(', ')}</p>
                      )}
                    </div>
                  </NotionToggle>
                )}

                {/* Toggle: Mnemonic & Nuance */}
                {activeWord.mnemonic && (
                  <NotionToggle title="Memory Hook & Nuance Distinction" defaultOpen={false}>
                    <div className="p-3 rounded bg-[var(--callout-yellow)] text-[var(--callout-yellow-text)] text-xs space-y-1">
                      <p>💡 <strong>Mnemonic:</strong> {activeWord.mnemonic}</p>
                      {activeWord.nuanceNote && (
                        <p className="font-serif pt-1"><strong>GRE Nuance:</strong> {activeWord.nuanceNote}</p>
                      )}
                    </div>
                  </NotionToggle>
                )}
              </div>
            )}
          </div>

          {/* SRS Confidence Rating Buttons */}
          {isRevealed && (
            <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-light)] space-y-2 animate-fadeIn">
              <span className="text-xs font-mono font-medium text-[var(--text-muted)] block text-center">
                How easily did you retrieve this word?
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => handleGradeWord(SRS_GRADES.AGAIN)}
                  className="notion-btn py-2.5 text-xs font-medium text-rose-600 bg-[var(--bg-card)] hover:bg-rose-50 dark:hover:bg-rose-950/30 flex flex-col items-center"
                >
                  <span className="font-bold">Again</span>
                  <span className="text-[10px] font-mono opacity-70">1 day</span>
                </button>

                <button
                  onClick={() => handleGradeWord(SRS_GRADES.HARD)}
                  className="notion-btn py-2.5 text-xs font-medium text-amber-600 bg-[var(--bg-card)] hover:bg-amber-50 dark:hover:bg-amber-950/30 flex flex-col items-center"
                >
                  <span className="font-bold">Hard</span>
                  <span className="text-[10px] font-mono opacity-70">3 days</span>
                </button>

                <button
                  onClick={() => handleGradeWord(SRS_GRADES.GOOD)}
                  className="notion-btn py-2.5 text-xs font-medium text-blue-600 bg-[var(--bg-card)] hover:bg-blue-50 dark:hover:bg-blue-950/30 flex flex-col items-center"
                >
                  <span className="font-bold">Good</span>
                  <span className="text-[10px] font-mono opacity-70">7 days</span>
                </button>

                <button
                  onClick={() => handleGradeWord(SRS_GRADES.EASY)}
                  className="notion-btn py-2.5 text-xs font-medium text-emerald-600 bg-[var(--bg-card)] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 flex flex-col items-center"
                >
                  <span className="font-bold">Easy</span>
                  <span className="text-[10px] font-mono opacity-70">16+ days</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. Quiz Phase
  if (sessionPhase === 'quiz') {
    return (
      <div className="w-full">
        <NotionCover 
          icon="⚔️" 
          title={`Interleaved GRE Quiz (${quizIndex + 1} / 3)`}
          showCover={false}
        />

        <div className="px-5 md:px-12 pb-16 space-y-4 max-w-3xl">
          <div className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] space-y-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <NotionPropertyTag label={`Tier ${currentQuiz.tier} Item`} color="purple" />
              <NotionPropertyTag label={isMultiSelect ? "Select 2 Options" : "Single Choice"} color="blue" />
            </div>

            <p className="font-serif text-sm leading-relaxed whitespace-pre-line text-[var(--text-main)]">
              {currentQuiz.prompt}
            </p>

            {/* Options List */}
            <div className="space-y-2 pt-1">
              {currentQuiz.options.map((opt, i) => {
                const isSelected = isMultiSelect ? selectedPair.includes(opt) : selectedSingle === opt;
                let isTargetCorrect = false;
                if (isMultiSelect) isTargetCorrect = currentQuiz.correctAnswers?.includes(opt);
                else isTargetCorrect = opt.toLowerCase() === currentQuiz.correctAnswer?.toLowerCase();

                let style = "bg-[var(--bg-subtle)] border-[var(--border-light)] text-[var(--text-main)]";
                if (isQuizSubmitted) {
                  if (isTargetCorrect) style = "bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold";
                  else if (isSelected && !isTargetCorrect) style = "bg-rose-50 border-rose-500 text-rose-900 dark:bg-rose-950/40 dark:text-rose-300";
                  else style = "opacity-50";
                } else if (isSelected) {
                  style = "bg-[#2383E2]/10 border-[#2383E2] text-[#2383E2] font-semibold";
                }

                return (
                  <button
                    key={i}
                    disabled={isQuizSubmitted}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full p-3 rounded-md border text-left text-xs transition-all flex items-center justify-between ${style}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded bg-[var(--bg-card)] border border-[var(--border-light)] flex items-center justify-center font-mono font-bold text-[10px]">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="capitalize text-sm font-medium">{opt}</span>
                    </div>
                    {isQuizSubmitted && isTargetCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    {isQuizSubmitted && isSelected && !isTargetCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation Callout */}
            {isQuizSubmitted && (
              <NotionCallout icon="💡" color="yellow" title="Strategy Rationale">
                <p className="font-serif text-xs leading-relaxed">
                  {currentQuiz.explanation}
                </p>
              </NotionCallout>
            )}
          </div>

          <div>
            {!isQuizSubmitted ? (
              <button
                disabled={isMultiSelect ? selectedPair.length !== 2 : !selectedSingle}
                onClick={handleSubmitQuizAnswer}
                className="notion-btn notion-btn-primary py-3 px-6 w-full text-sm font-semibold"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNextQuiz}
                className="notion-btn notion-btn-primary py-3 px-6 w-full text-sm font-semibold flex items-center justify-center gap-2"
              >
                <span>{quizIndex + 1 < 3 ? 'Next Quiz Question' : 'Complete Daily Capsule'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. Recap Phase
  if (sessionPhase === 'recap') {
    return (
      <div className="w-full">
        <NotionCover 
          icon="🎉" 
          title="Daily Capsule Milestone Reached!" 
          description="Your memory intervals have been recalculated. Spaced repetition defense successfully applied."
          showCover={false}
        />

        <div className="px-5 md:px-12 pb-16 space-y-5 max-w-2xl">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] text-center">
              <Flame className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <span className="text-xl font-black text-[var(--text-main)] block font-mono">
                {stats.streak}d
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">Active Streak</span>
            </div>

            <div className="p-4 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] text-center">
              <Sparkles className="w-4 h-4 text-indigo-500 mx-auto mb-1" />
              <span className="text-xl font-black text-[var(--text-main)] block font-mono">
                +65 XP
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">Session Score</span>
            </div>

            <div className="p-4 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] text-center">
              <Check className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
              <span className="text-xl font-black text-[var(--text-main)] block font-mono">
                {allSessionWords.length}
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">Words Reinforced</span>
            </div>
          </div>

          <NotionCallout icon="🧠" color="green" title="Memory Stability Forecast">
            Your reviewed words are stabilized against memory decay for the next <strong>3 to 16 days</strong>. Next daily capsule available tomorrow!
          </NotionCallout>

          <div className="flex gap-2">
            <button
              onClick={() => onNavigatePage('database')}
              className="notion-btn notion-btn-primary py-2.5 px-4 flex-1 text-xs font-semibold"
            >
              Open Lexicon Database
            </button>

            <button
              onClick={() => onNavigatePage('arena')}
              className="notion-btn py-2.5 px-4 flex-1 text-xs font-medium"
            >
              Practice in Quiz Arena
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
