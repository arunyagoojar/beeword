import React, { useState } from 'react';
import { ChevronLeft, Volume2, Mic, Check, RotateCcw, Sparkles } from 'lucide-react';
import WordIllustration from '../WordIllustration';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';
import { SRS_GRADES } from '../../utils/srsEngine';

export default function ReviewPhase({ 
  reviews = [], 
  onGradeWord, 
  onFinishReviews,
  onExit 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  if (!reviews || reviews.length === 0) {
    return (
      <div className="p-6 text-center space-y-4 bg-white rounded-[32px] my-4 shadow-sm text-[#191919]">
        <div className="w-12 h-12 rounded-full bg-[#98A753]/20 text-[#4E5A27] flex items-center justify-center mx-auto">
          <Check className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold font-display">All caught up!</h3>
        <p className="text-xs text-[#736E67]">
          No overdue words needing memory defense today. Let's introduce your new daily vocabulary!
        </p>
        <button
          onClick={onFinishReviews}
          className="btn-dark w-full py-3.5 font-bold text-sm"
        >
          Proceed to New Words
        </button>
      </div>
    );
  }

  const currentWord = reviews[currentIndex];
  const themeClass = 
    currentWord.cardTheme === 'pink' ? 'grew-card-pink' :
    currentWord.cardTheme === 'blue' ? 'grew-card-blue' :
    currentWord.cardTheme === 'orange' ? 'grew-card-orange' :
    currentWord.cardTheme === 'yellow' ? 'grew-card-yellow' :
    currentWord.cardTheme === 'purple' ? 'grew-card-purple' :
    'grew-card-olive';

  const handlePronounce = () => {
    sound.playClick();
    setIsPlayingAudio(true);
    speakWord(currentWord.word);
    setTimeout(() => setIsPlayingAudio(false), 1200);
  };

  const handleGrade = (grade) => {
    if (grade === SRS_GRADES.AGAIN) {
      sound.playIncorrect();
    } else {
      sound.playCorrect();
    }

    onGradeWord(currentWord.id, grade);

    if (currentIndex + 1 < reviews.length) {
      setCurrentIndex(currentIndex + 1);
      setIsRevealed(false);
    } else {
      onFinishReviews();
    }
  };

  return (
    <div className="flex flex-col min-h-[80vh] justify-between space-y-4 animate-pop-in">
      {/* Top Bar: Back arrow on left, Centered Pill Counter e.g. 0/4 */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={() => {
            sound.playClick();
            if (onExit) onExit();
          }}
          className="p-2 rounded-full hover:bg-black/5 text-[#191919] transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Sleek Pill Counter matching reference video */}
        <div className="px-4 py-1.5 rounded-full bg-white/90 shadow-sm border border-[var(--border-light)] text-xs font-mono font-bold text-[#191919]">
          {currentIndex}/{reviews.length}
        </div>

        <div className="w-8" />
      </div>

      {/* Main Saturated Pastel Study Card */}
      <div 
        onClick={() => {
          if (!isRevealed) {
            sound.playClick();
            setIsRevealed(true);
          }
        }}
        className={`w-full min-h-[380px] rounded-[36px] p-6 flex flex-col justify-between shadow-lg cursor-pointer transition-all duration-300 ${themeClass}`}
      >
        {/* Card Header: Word & Phonetic */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-3xl font-black font-display tracking-tight leading-tight">
              {currentWord.word}
            </h2>
            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-black/10">
              Tier {currentWord.difficultyTier}
            </span>
          </div>

          <span className="text-sm font-mono opacity-80 block">
            {currentWord.phonetic}
          </span>
        </div>

        {/* Center Illustration */}
        <div className="flex flex-col items-center justify-center my-4 py-2">
          <WordIllustration 
            type={currentWord.illustration || 'flower'} 
            className="w-24 h-24" 
            strokeColor="currentColor"
          />
        </div>

        {/* Bottom Details or Reveal Prompt */}
        {!isRevealed ? (
          <div className="text-center py-2 bg-black/10 rounded-2xl">
            <span className="text-xs font-bold tracking-tight">
              Tap card to check meaning & context
            </span>
          </div>
        ) : (
          <div className="space-y-2 animate-pop-in bg-black/10 p-3.5 rounded-2xl">
            <p className="text-xs font-semibold leading-relaxed">
              {currentWord.definition}
            </p>
            {currentWord.examples?.[0] && (
              <p className="text-[11px] font-serif italic opacity-90">
                "{currentWord.examples[0].sentence}"
              </p>
            )}
          </div>
        )}
      </div>

      {/* Audio Pronunciation Pill Button */}
      <div className="flex justify-center py-1">
        <button
          onClick={handlePronounce}
          className={`p-4 rounded-full bg-white shadow-md border border-[var(--border-light)] text-[#191919] hover:scale-110 active:scale-95 transition-all ${
            isPlayingAudio ? 'ring-4 ring-[#E66847]/30 text-[#E66847]' : ''
          }`}
          title="Audio pronunciation"
        >
          <Volume2 className="w-6 h-6" />
        </button>
      </div>

      {/* Confidence Grading Actions (Active Recall) */}
      {isRevealed ? (
        <div className="grid grid-cols-2 gap-3 pt-1 animate-pop-in">
          <button
            onClick={() => handleGrade(SRS_GRADES.AGAIN)}
            className="py-3.5 rounded-[22px] bg-white text-[#E66847] border border-[#E66847]/20 font-bold text-xs shadow-sm hover:bg-[#E66847]/10"
          >
            Needs review
          </button>

          <button
            onClick={() => handleGrade(SRS_GRADES.GOOD)}
            className="py-3.5 rounded-[22px] bg-[#1C1C1C] text-white font-bold text-xs shadow-md hover:bg-black"
          >
            Got it!
          </button>
        </div>
      ) : (
        <div className="text-center py-2 text-xs text-[#736E67] font-medium">
          Test your recall before flipping
        </div>
      )}
    </div>
  );
}
