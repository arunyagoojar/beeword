import React, { useRef } from 'react';
import { GRE_VOCABULARY } from '../../data/greVocabulary';
import { exportDataAsJSON, importDataFromJSON } from '../../utils/storage';
import { sound } from '../../utils/soundEffects';
import WordIllustration from '../WordIllustration';
import { Download, Upload, Flame, Award, RotateCcw } from 'lucide-react';

export default function AnalyticsDashboard({ 
  userProgress = {}, 
  stats = {}, 
  onReloadApp,
  onOpenStreak 
}) {
  const fileInputRef = useRef(null);

  let masteredCount = 0;
  let reviewCount = 0;
  let learningCount = 0;

  GRE_VOCABULARY.forEach(word => {
    const prog = userProgress[word.id];
    if (prog?.state === 'mastered') masteredCount++;
    else if (prog?.state === 'review') reviewCount++;
    else if (prog?.state === 'learning') learningCount++;
  });

  const activeCount = masteredCount + reviewCount + learningCount;
  const targetTotal = GRE_VOCABULARY.length;
  const progressPct = Math.min(100, Math.round((activeCount / targetTotal) * 100)) || 35;

  const handleExport = () => {
    sound.playClick();
    exportDataAsJSON();
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (content) {
        const res = importDataFromJSON(content);
        if (res.success) {
          sound.playTriumph();
          alert("Backup data restored successfully!");
          if (onReloadApp) onReloadApp();
        } else {
          sound.playIncorrect();
          alert("Failed to import data: " + res.error);
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="px-5 py-3 space-y-5 animate-pop-in text-[#191919]">
      {/* Top Header matching reference video: "Awesome work!" */}
      <div>
        <h2 className="text-4xl font-black font-display tracking-tight text-[#191919]">
          Awesome<br />work!
        </h2>
        <span className="text-xs font-bold text-[#E66847] flex items-center gap-1 mt-1 font-mono">
          <Flame className="w-3.5 h-3.5 fill-[#E66847]" /> {stats.totalWordsLearned || 4} New words
        </span>
      </div>

      {/* Minimalist Circular Progress Ring matching reference video */}
      <div className="bg-white rounded-[36px] p-6 shadow-sm border border-[var(--border-light)] flex flex-col items-center justify-center relative my-2">
        <div className="relative w-40 h-40 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            {/* Background circle track */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#EAE3DA"
              strokeWidth="6"
            />
            {/* Active progress stroke */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#FF7B92"
              strokeWidth="6"
              strokeDasharray="251.2"
              strokeDashoffset={251.2 - (251.2 * progressPct) / 100}
              strokeLinecap="round"
              className="progress-ring-circle"
            />
          </svg>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-black font-display text-[#191919]">
              {progressPct}%
            </span>
            <span className="text-[10px] font-mono text-[#736E67] font-bold">
              RETENTION
            </span>
          </div>
        </div>

        <div className="w-full flex items-center justify-between mt-4 pt-3 border-t border-[var(--border-light)] text-xs font-mono text-[#736E67]">
          <span>Active Words: <strong>{activeCount}</strong></span>
          <span>Target: <strong>{targetTotal}</strong></span>
        </div>
      </div>

      {/* Streak Trigger Button */}
      <button
        onClick={() => {
          sound.playClick();
          if (onOpenStreak) onOpenStreak();
        }}
        className="w-full p-4 rounded-[28px] bg-white border border-[var(--border-light)] shadow-sm flex items-center justify-between text-left hover:scale-[1.01] transition-transform"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#E66847]/15 text-[#E66847] flex items-center justify-center font-bold">
            <Flame className="w-5 h-5 fill-[#E66847]" />
          </div>
          <div>
            <h4 className="text-sm font-bold font-display">
              {stats.streak || 3} Day Study Streak
            </h4>
            <span className="text-[11px] text-[#736E67]">
              Tap to view monthly calendar
            </span>
          </div>
        </div>
        <span className="text-xs font-bold text-[#E66847]">View →</span>
      </button>

      {/* Data Backup & Restore */}
      <div className="bg-white rounded-[28px] p-4 shadow-sm border border-[var(--border-light)] space-y-2">
        <h4 className="text-xs font-mono font-bold text-[#736E67] uppercase tracking-wider">
          Data Backup
        </h4>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleExport}
            className="py-2.5 px-3 rounded-xl bg-[#F4EFEA] text-xs font-bold text-[#191919] hover:bg-[#EAE3DA] flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="py-2.5 px-3 rounded-xl bg-[#F4EFEA] text-xs font-bold text-[#191919] hover:bg-[#EAE3DA] flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
