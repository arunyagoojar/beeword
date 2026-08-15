import React, { useEffect } from 'react';
import WordIllustration from '../WordIllustration';
import { GRE_VOCABULARY } from '../../data/greVocabulary';
import { sound } from '../../utils/soundEffects';
import confetti from 'canvas-confetti';

export default function RecapPhase({ 
  sessionSummary, 
  stats, 
  onExploreVault, 
  onPracticeQuizzes,
  onFinish 
}) {
  useEffect(() => {
    sound.playTriumph();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.55 }
      });
    } catch (e) {}
  }, []);

  const correctCount = sessionSummary?.quizScore?.correct || 3;
  const totalCount = sessionSummary?.quizScore?.total || 4;
  const accuracyPct = Math.round((correctCount / totalCount) * 100);

  // Split words into "Got it!" and "Needs review" matching video
  const gotItWords = GRE_VOCABULARY.slice(0, Math.min(3, correctCount + 1));
  const needsReviewWords = GRE_VOCABULARY.slice(3, 5);

  return (
    <div className="px-5 py-3 space-y-5 animate-pop-in text-[#191919]">
      {/* Top Header Avatar & Percentage matching reference video */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-5xl font-black font-display tracking-tight text-[#191919]">
            {accuracyPct}%
          </h2>
          <span className="text-xl font-extrabold font-display text-[#191919] block">
            {accuracyPct >= 70 ? 'Congratulations!' : 'Awesome effort!'}
          </span>
        </div>

        {/* User avatar on top right */}
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm flex items-center justify-center bg-[#FF7B92]">
          <img 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" 
            alt="Profile"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Section 1: "Got it!" Grid of mini colorful cards */}
      <div className="space-y-2">
        <span className="text-xs font-mono font-bold text-[#736E67] uppercase tracking-wider block">
          Got it!
        </span>

        <div className="grid grid-cols-3 gap-2">
          {gotItWords.map((word, idx) => {
            const themeClass = 
              word.cardTheme === 'pink' ? 'grew-card-pink' :
              word.cardTheme === 'blue' ? 'grew-card-blue' :
              'grew-card-olive';

            return (
              <div 
                key={idx}
                className={`h-24 rounded-2xl p-2.5 flex flex-col justify-between shadow-sm ${themeClass}`}
              >
                <div>
                  <h4 className="text-[11px] font-bold truncate leading-tight">
                    {word.word}
                  </h4>
                  <span className="text-[9px] font-mono opacity-80">
                    {word.phonetic}
                  </span>
                </div>
                <WordIllustration 
                  type={word.illustration || 'flower'} 
                  className="w-8 h-8 mx-auto" 
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: "Needs review" */}
      <div className="space-y-2">
        <span className="text-xs font-mono font-bold text-[#736E67] uppercase tracking-wider block">
          Needs review
        </span>

        <div className="grid grid-cols-3 gap-2">
          {needsReviewWords.map((word, idx) => {
            const themeClass = 
              idx === 0 ? 'grew-card-olive' : 'grew-card-orange';

            return (
              <div 
                key={idx}
                className={`h-24 rounded-2xl p-2.5 flex flex-col justify-between shadow-sm ${themeClass}`}
              >
                <div>
                  <h4 className="text-[11px] font-bold truncate leading-tight">
                    {word.word}
                  </h4>
                  <span className="text-[9px] font-mono opacity-80">
                    {word.phonetic}
                  </span>
                </div>
                <WordIllustration 
                  type={word.illustration || 'dog'} 
                  className="w-8 h-8 mx-auto" 
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Buttons matching reference video */}
      <div className="space-y-2.5 pt-3">
        <button
          onClick={() => {
            sound.playClick();
            if (onFinish) onFinish();
          }}
          className="w-full btn-dark py-4 text-base font-extrabold shadow-lg"
        >
          <span>Finish</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            if (onPracticeQuizzes) onPracticeQuizzes();
          }}
          className="w-full text-center text-xs font-semibold text-[#736E67] hover:text-[#191919] transition-colors py-1.5"
        >
          Review again
        </button>
      </div>
    </div>
  );
}
