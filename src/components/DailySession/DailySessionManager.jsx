import React, { useState } from 'react';
import ReviewPhase from './ReviewPhase';
import DiscoveryPhase from './DiscoveryPhase';
import QuizPhase from './QuizPhase';
import RecapPhase from './RecapPhase';
import WordIllustration from '../WordIllustration';
import { GRE_VOCABULARY } from '../../data/greVocabulary';
import { buildDailySessionQueue, calculateNextSRSState } from '../../utils/srsEngine';
import { sound } from '../../utils/soundEffects';
import { Sparkles, ArrowRight, BookOpen, Layers } from 'lucide-react';

export default function DailySessionManager({
  userProgress,
  onUpdateProgress,
  stats,
  onUpdateStats,
  settings,
  bookmarks,
  onToggleBookmark,
  onNavigateTab
}) {
  const [sessionPhase, setSessionPhase] = useState('idle'); // 'idle' | 'reviews' | 'discovery' | 'quiz' | 'recap'
  const [targetMinutes, setTargetMinutes] = useState(settings.dailyGoalMinutes || 15);
  const [sessionData, setSessionData] = useState(null);
  const [sessionSummary, setSessionSummary] = useState(null);
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  const startSession = () => {
    sound.playClick();
    const queue = buildDailySessionQueue(GRE_VOCABULARY, userProgress, targetMinutes);
    setSessionData(queue);

    if (queue.dueReviews.length > 0) {
      setSessionPhase('reviews');
    } else if (queue.newWords.length > 0) {
      setSessionPhase('discovery');
    } else {
      setSessionPhase('quiz');
    }
  };

  const handleGradeReviewWord = (wordId, grade) => {
    const currentProg = userProgress[wordId];
    const updated = calculateNextSRSState(currentProg, grade);
    onUpdateProgress(wordId, updated);
  };

  const handleFinishReviews = () => {
    sound.playClick();
    if (sessionData?.newWords?.length > 0) {
      setSessionPhase('discovery');
    } else {
      setSessionPhase('quiz');
    }
  };

  const handleFinishDiscovery = () => {
    sound.playClick();
    sessionData?.newWords?.forEach(word => {
      if (!userProgress[word.id]) {
        const initial = calculateNextSRSState(null, 3);
        onUpdateProgress(word.id, initial);
      }
    });
    setSessionPhase('quiz');
  };

  const handleFinishQuiz = (quizScore) => {
    const xp = 50 + (quizScore?.correct || 0) * 10;
    const summary = {
      xpEarned: xp,
      reviewsCount: sessionData?.dueReviews?.length || 0,
      newCount: sessionData?.newWords?.length || 0,
      quizScore
    };
    setSessionSummary(summary);

    onUpdateStats({
      ...stats,
      totalXp: (stats.totalXp || 0) + xp,
      totalWordsLearned: (stats.totalWordsLearned || 0) + (sessionData?.newWords?.length || 0),
      quizAccuracy: {
        correct: (stats.quizAccuracy?.correct || 0) + (quizScore?.correct || 0),
        total: (stats.quizAccuracy?.total || 0) + (quizScore?.total || 0)
      }
    });

    setSessionPhase('recap');
  };

  // 1. Idle Home Screen: "Let's Start!" matching reference video
  if (sessionPhase === 'idle') {
    const previewQueue = buildDailySessionQueue(GRE_VOCABULARY, userProgress, targetMinutes);
    const wordsToShow = previewQueue.newWords.length > 0 ? previewQueue.newWords : previewQueue.dueReviews.length > 0 ? previewQueue.dueReviews : GRE_VOCABULARY.slice(0, 4);

    return (
      <div className="px-5 py-2 space-y-6 animate-pop-in">
        {/* Main Bold Title */}
        <div>
          <h2 className="text-4xl font-black text-[#191919] tracking-tight font-display">
            Let's<br />Start!
          </h2>
        </div>

        {/* Horizontal Carousel of Saturated Pastel Memory Cards */}
        <div className="relative">
          <div className="flex gap-3 overflow-x-auto no-scrollbar py-2 px-1 snap-x snap-mandatory">
            {wordsToShow.map((word, idx) => {
              const themeClass = 
                word.cardTheme === 'pink' ? 'grew-card-pink' :
                word.cardTheme === 'blue' ? 'grew-card-blue' :
                word.cardTheme === 'orange' ? 'grew-card-orange' :
                word.cardTheme === 'yellow' ? 'grew-card-yellow' :
                word.cardTheme === 'purple' ? 'grew-card-purple' :
                'grew-card-olive';

              return (
                <div
                  key={word.id}
                  onClick={() => setActiveCardIndex(idx)}
                  className={`min-w-[150px] w-[160px] h-[210px] rounded-[28px] p-4 flex flex-col justify-between cursor-pointer snap-center shadow-md transition-transform hover:scale-[1.03] ${themeClass}`}
                >
                  <div>
                    <h3 className="text-lg font-black tracking-tight leading-tight">
                      {word.word}
                    </h3>
                    <span className="text-xs font-mono font-medium opacity-80">
                      {word.phonetic}
                    </span>
                  </div>

                  <div className="flex justify-center items-center my-auto">
                    <WordIllustration 
                      type={word.illustration || 'flower'} 
                      className="w-16 h-16" 
                      strokeColor="currentColor"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Carousel Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {wordsToShow.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  activeCardIndex === i ? 'w-5 bg-[#191919]' : 'w-1.5 bg-[#736E67]/30'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="space-y-3 pt-2">
          <button
            onClick={startSession}
            className="w-full btn-dark py-4 text-base font-extrabold shadow-lg"
          >
            <span>Start review</span>
          </button>

          <button
            onClick={() => onNavigateTab('lexicon')}
            className="w-full text-center text-xs font-semibold text-[#736E67] hover:text-[#191919] transition-colors py-1"
          >
            Review later
          </button>
        </div>

        {/* Featured Deep Forest Section: "Your memory cards" */}
        <div className="rounded-[32px] bg-[#4E5A27] text-white p-6 shadow-xl relative overflow-hidden space-y-4">
          <div className="flex items-center justify-between text-xs font-bold opacity-80 font-mono">
            <span>DAILY COLLECTION</span>
            <span>{GRE_VOCABULARY.length} Words</span>
          </div>

          <div className="flex gap-2 overflow-x-hidden py-1 opacity-90">
            {GRE_VOCABULARY.slice(0, 3).map((w, i) => (
              <div 
                key={i} 
                className={`w-20 h-24 rounded-2xl p-2 flex flex-col justify-between text-[11px] font-bold ${
                  i === 0 ? 'bg-[#5C95AD] text-[#08212B]' : i === 1 ? 'bg-[#98A753] text-[#1E2606]' : 'bg-[#FF7B92] text-[#3D040E]'
                }`}
              >
                <span className="truncate">{w.word}</span>
                <WordIllustration type={w.illustration || 'dog'} className="w-8 h-8 mx-auto" />
              </div>
            ))}
          </div>

          <h3 className="text-2xl font-black font-display tracking-tight leading-tight">
            Your memory<br />cards
          </h3>

          <button
            onClick={() => onNavigateTab('quizzes')}
            className="w-full py-3 px-4 rounded-2xl bg-white text-[#4E5A27] font-bold text-xs hover:bg-[#F4EFEA] transition-colors"
          >
            Try a Demo in Quiz Arena
          </button>
        </div>
      </div>
    );
  }

  // 2. Phase 1: Reviews
  if (sessionPhase === 'reviews') {
    return (
      <div className="px-4 py-2">
        <ReviewPhase
          reviews={sessionData.dueReviews}
          onGradeWord={handleGradeReviewWord}
          onFinishReviews={handleFinishReviews}
          onExit={() => setSessionPhase('idle')}
        />
      </div>
    );
  }

  // 3. Phase 2: Discovery
  if (sessionPhase === 'discovery') {
    return (
      <div className="px-4 py-2">
        <DiscoveryPhase
          newWords={sessionData.newWords}
          bookmarks={bookmarks}
          onToggleBookmark={onToggleBookmark}
          onFinishDiscovery={handleFinishDiscovery}
          onExit={() => setSessionPhase('idle')}
        />
      </div>
    );
  }

  // 4. Phase 3: Interleaved Quiz
  if (sessionPhase === 'quiz') {
    return (
      <div className="px-4 py-2">
        <QuizPhase
          todayWordIds={[
            ...(sessionData?.dueReviews?.map(w => w.id) || []),
            ...(sessionData?.newWords?.map(w => w.id) || [])
          ]}
          onFinishQuiz={handleFinishQuiz}
          onExit={() => setSessionPhase('idle')}
        />
      </div>
    );
  }

  // 5. Phase 4: Recap
  if (sessionPhase === 'recap') {
    return (
      <RecapPhase
        sessionSummary={sessionSummary}
        stats={stats}
        onExploreVault={() => onNavigateTab('lexicon')}
        onPracticeQuizzes={() => onNavigateTab('quizzes')}
        onFinish={() => setSessionPhase('idle')}
      />
    );
  }

  return null;
}
