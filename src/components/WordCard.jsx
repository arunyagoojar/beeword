import React, { useState } from 'react';
import { Volume2, Bookmark, BookmarkCheck, BookOpen, Compass, Lightbulb, Sparkles } from 'lucide-react';
import WordIllustration from './WordIllustration';
import { speakWord } from '../utils/speech';
import { sound } from '../utils/soundEffects';

export default function WordCard({ 
  word, 
  isBookmarked = false, 
  onToggleBookmark,
  compact = false 
}) {
  const [activeTab, setActiveTab] = useState('examples'); // 'examples' | 'roots' | 'mnemonic'
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  if (!word) return null;

  const handlePronounce = (e) => {
    e?.stopPropagation();
    sound.playClick();
    setIsPlayingAudio(true);
    speakWord(word.word);
    setTimeout(() => setIsPlayingAudio(false), 1200);
  };

  const themeClass = 
    word.cardTheme === 'pink' ? 'grew-card-pink' :
    word.cardTheme === 'blue' ? 'grew-card-blue' :
    word.cardTheme === 'orange' ? 'grew-card-orange' :
    word.cardTheme === 'yellow' ? 'grew-card-yellow' :
    word.cardTheme === 'purple' ? 'grew-card-purple' :
    'grew-card-olive';

  return (
    <div className={`w-full rounded-[36px] p-6 shadow-md transition-all ${themeClass}`}>
      {/* Header Badges & Actions */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-black/10">
            Tier {word.difficultyTier} · {word.partOfSpeech}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/5">
            {word.tone} tone
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePronounce}
            className={`p-2 rounded-full bg-white/80 text-[#191919] shadow-sm hover:scale-110 transition-transform ${
              isPlayingAudio ? 'ring-2 ring-black' : ''
            }`}
            title="Pronounce"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              if (onToggleBookmark) onToggleBookmark(word.id);
            }}
            className="p-1.5 text-black/60 hover:text-black transition-colors"
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-5 h-5 fill-black/20" />
            ) : (
              <Bookmark className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Word & Phonetic */}
      <div className="mb-3">
        <h2 className="text-3xl font-black font-display tracking-tight leading-tight">
          {word.word}
        </h2>
        <span className="text-xs font-mono font-medium opacity-80">
          {word.phonetic}
        </span>
      </div>

      {/* Illustration */}
      <div className="flex justify-center my-3 py-1">
        <WordIllustration 
          type={word.illustration || 'flower'} 
          className="w-20 h-20" 
          strokeColor="currentColor" 
        />
      </div>

      {/* Primary Definition */}
      <div className="p-3.5 rounded-2xl bg-black/10 mb-3">
        <p className="text-xs font-bold leading-relaxed">
          {word.definition}
        </p>
      </div>

      {/* Tabs Header */}
      <div className="flex items-center gap-1 border-b border-black/10 pb-2 mb-2.5">
        <button
          onClick={() => { sound.playClick(); setActiveTab('examples'); }}
          className={`text-[11px] font-bold px-2.5 py-1 rounded-xl transition-all ${
            activeTab === 'examples' ? 'bg-black/20 text-white' : 'opacity-70 hover:opacity-100'
          }`}
        >
          Examples ({word.examples?.length || 0})
        </button>

        <button
          onClick={() => { sound.playClick(); setActiveTab('roots'); }}
          className={`text-[11px] font-bold px-2.5 py-1 rounded-xl transition-all ${
            activeTab === 'roots' ? 'bg-black/20 text-white' : 'opacity-70 hover:opacity-100'
          }`}
        >
          Roots
        </button>

        <button
          onClick={() => { sound.playClick(); setActiveTab('mnemonic'); }}
          className={`text-[11px] font-bold px-2.5 py-1 rounded-xl transition-all ${
            activeTab === 'mnemonic' ? 'bg-black/20 text-white' : 'opacity-70 hover:opacity-100'
          }`}
        >
          Nuance & Hook
        </button>
      </div>

      {/* Tab 1: Examples */}
      {activeTab === 'examples' && (
        <div className="space-y-2 animate-pop-in">
          {word.examples?.map((ex, idx) => (
            <div key={idx} className="p-2.5 rounded-xl bg-black/10 text-xs">
              <span className="text-[9px] font-mono font-bold uppercase block opacity-75 mb-0.5">
                {ex.type === 'academic' ? '🎓 Academic GRE' : ex.type === 'editorial' ? '📰 Editorial' : '📖 Literary'}
              </span>
              <p className="font-serif leading-snug">
                "{ex.sentence}"
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Roots */}
      {activeTab === 'roots' && (
        <div className="p-3 rounded-xl bg-black/10 space-y-1.5 text-xs animate-pop-in">
          <p className="font-mono">
            <strong>Root:</strong> {word.roots?.root} ({word.roots?.meaning})
          </p>
          {word.roots?.relatedWords?.length > 0 && (
            <p className="text-[11px] opacity-90">
              <strong>Sister Words:</strong> {word.roots.relatedWords.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Tab 3: Mnemonic & Nuance */}
      {activeTab === 'mnemonic' && (
        <div className="space-y-2 animate-pop-in text-xs">
          <div className="p-2.5 rounded-xl bg-black/10">
            <span className="text-[10px] font-bold block mb-0.5">💡 Memory Hook</span>
            <p className="text-[11px] leading-snug">{word.mnemonic}</p>
          </div>
          {word.nuanceNote && (
            <div className="p-2.5 rounded-xl bg-black/10">
              <span className="text-[10px] font-bold block mb-0.5">GRE Distinction</span>
              <p className="text-[11px] font-serif leading-snug">{word.nuanceNote}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
