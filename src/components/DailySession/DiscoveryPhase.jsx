import React, { useState } from 'react';
import { ChevronLeft, Volume2, ArrowRight, Sparkles, BookOpen, Compass, Lightbulb } from 'lucide-react';
import WordIllustration from '../WordIllustration';
import { speakWord } from '../../utils/speech';
import { sound } from '../../utils/soundEffects';

export default function DiscoveryPhase({ 
  newWords = [], 
  bookmarks = [], 
  onToggleBookmark, 
  onFinishDiscovery,
  onExit 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('context'); // 'context' | 'roots' | 'mnemonic'
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  if (!newWords || newWords.length === 0) {
    return (
      <div className="p-6 text-center space-y-4 bg-white rounded-[32px] my-4 shadow-sm text-[#191919]">
        <h3 className="text-xl font-bold font-display">New Words Ready</h3>
        <p className="text-xs text-[#736E67]">
          Let's proceed to your daily synthesis quiz!
        </p>
        <button
          onClick={onFinishDiscovery}
          className="btn-dark w-full py-3.5 font-bold text-sm"
        >
          Start Daily Quiz
        </button>
      </div>
    );
  }

  const currentWord = newWords[currentIndex];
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

  const handleNext = () => {
    sound.playClick();
    if (currentIndex + 1 < newWords.length) {
      setCurrentIndex(currentIndex + 1);
      setActiveTab('context');
    } else {
      onFinishDiscovery();
    }
  };

  return (
    <div className="flex flex-col min-h-[82vh] justify-between space-y-3 animate-pop-in">
      {/* Top Bar: Back arrow on left, Centered Pill Counter */}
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

        <div className="px-4 py-1.5 rounded-full bg-white/90 shadow-sm border border-[var(--border-light)] text-xs font-mono font-bold text-[#191919]">
          {currentIndex + 1}/{newWords.length}
        </div>

        <div className="w-8" />
      </div>

      {/* Main Pastel Discovery Card */}
      <div className={`w-full rounded-[36px] p-6 shadow-lg flex flex-col justify-between min-h-[390px] ${themeClass}`}>
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-3xl font-black font-display tracking-tight leading-tight">
              {currentWord.word}
            </h2>
            <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-black/10">
              New · Tier {currentWord.difficultyTier}
            </span>
          </div>

          <span className="text-sm font-mono opacity-80 block">
            {currentWord.phonetic}
          </span>
        </div>

        {/* Center Illustration */}
        <div className="flex flex-col items-center justify-center my-3 py-1">
          <WordIllustration 
            type={currentWord.illustration || 'flower'} 
            className="w-20 h-20" 
            strokeColor="currentColor"
          />
        </div>

        {/* Content Section with Micro Tabs */}
        <div className="space-y-2 bg-black/10 p-4 rounded-2xl">
          {/* Definition */}
          <p className="text-xs font-bold leading-relaxed">
            {currentWord.definition}
          </p>

          {/* Sub Tabs */}
          <div className="flex gap-2 pt-1 border-t border-black/10">
            <button
              onClick={() => { sound.playClick(); setActiveTab('context'); }}
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${
                activeTab === 'context' ? 'bg-black/20 text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              Sentences ({currentWord.examples?.length || 0})
            </button>
            <button
              onClick={() => { sound.playClick(); setActiveTab('roots'); }}
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${
                activeTab === 'roots' ? 'bg-black/20 text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              Roots
            </button>
            <button
              onClick={() => { sound.playClick(); setActiveTab('mnemonic'); }}
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${
                activeTab === 'mnemonic' ? 'bg-black/20 text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              Memory Hook
            </button>
          </div>

          {activeTab === 'context' && currentWord.examples?.[0] && (
            <p className="text-[11px] font-serif italic leading-snug pt-1 opacity-90">
              "{currentWord.examples[0].sentence}"
            </p>
          )}

          {activeTab === 'roots' && (
            <p className="text-[11px] font-mono leading-snug pt-1 opacity-90">
              Root: <strong>{currentWord.roots?.root}</strong> ({currentWord.roots?.meaning})
            </p>
          )}

          {activeTab === 'mnemonic' && (
            <p className="text-[11px] leading-snug pt-1 opacity-90">
              💡 {currentWord.mnemonic}
            </p>
          )}
        </div>
      </div>

      {/* Audio Pronunciation Button */}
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

      {/* Action: Next Word / Start Quiz */}
      <button
        onClick={handleNext}
        className="w-full btn-dark py-4 text-sm font-bold shadow-lg"
      >
        <span>{currentIndex + 1 < newWords.length ? 'Next new word' : 'Proceed to Daily Quiz'}</span>
      </button>
    </div>
  );
}
