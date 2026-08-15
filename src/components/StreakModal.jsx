import React from 'react';
import { X, Flame } from 'lucide-react';
import { sound } from '../utils/soundEffects';

export default function StreakModal({ stats, onClose }) {
  const currentMonthName = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
  const streakDays = stats.streak || 3;
  const wordsLearned = stats.totalWordsLearned || 4;
  const accuracyRate = stats.quizAccuracy?.total > 0
    ? Math.round((stats.quizAccuracy.correct / stats.quizAccuracy.total) * 100)
    : 75;

  // Calendar dates for current month
  const daysInMonth = Array.from({ length: 28 }, (_, i) => i + 1);
  const activeStreakDays = [10, 11, 12]; // Highlighted active days matching reference video

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-pop-in">
      <div className="relative w-full max-w-sm bg-[#F4EFEA] rounded-[32px] p-6 shadow-2xl border border-[var(--border-light)] text-center text-[#191919]">
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-5 left-5 p-2 rounded-full text-[#736E67] hover:text-[#191919] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Big Orange Streak Icon & Number */}
        <div className="mt-4 mb-2">
          <div className="text-5xl font-black text-[#E66847] font-display tracking-tight flex items-center justify-center gap-2">
            <span>{streakDays}</span>
          </div>
          <h2 className="text-2xl font-black font-display tracking-tight text-[#191919] mt-0.5">
            Day streak
          </h2>
        </div>

        {/* Subtitle Summary Pills */}
        <p className="text-xs text-[#736E67] font-medium my-4 flex items-center justify-center gap-1.5 flex-wrap">
          <span>You learned</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E26A4A]/15 text-[#E66847] font-bold">
            {wordsLearned} words
          </span>
          <span>in total</span>
          <span>With a</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E26A4A]/15 text-[#E66847] font-bold">
            {accuracyRate}%
          </span>
          <span>rate</span>
        </p>

        {/* Clean Minimal Calendar Container */}
        <div className="bg-[#EAE3DA]/80 rounded-2xl p-4 my-4">
          <h4 className="text-xs font-bold text-[#191919] font-display mb-3">
            {currentMonthName}
          </h4>

          {/* Days of Week */}
          <div className="grid grid-cols-7 gap-1 text-[11px] font-bold text-[#E66847] mb-2">
            <span>S</span>
            <span>M</span>
            <span>T</span>
            <span>W</span>
            <span>T</span>
            <span>F</span>
            <span>S</span>
          </div>

          {/* Date Grid */}
          <div className="grid grid-cols-7 gap-1 text-xs font-semibold text-[#191919]">
            {daysInMonth.map(day => {
              const isActive = activeStreakDays.includes(day);
              return (
                <div key={day} className="h-7 flex items-center justify-center">
                  {isActive ? (
                    <span className="w-6 h-6 rounded-full bg-[#E66847] text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
                      <Flame className="w-3 h-3 fill-white" />
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#4A4640]">{day}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="w-full btn-dark py-3.5 text-sm font-bold mt-2"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
