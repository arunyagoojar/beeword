import React, { useRef } from 'react';
import NotionCover from '../Notion/NotionCover';
import NotionCallout from '../Notion/NotionCallout';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import { GRE_VOCABULARY } from '../../data/greVocabulary';
import { exportDataAsJSON, importDataFromJSON } from '../../utils/storage';
import { sound } from '../../utils/soundEffects';
import { Download, Upload, Flame, Award, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

export default function NotionAnalyticsPage({
  userProgress = {},
  stats = {},
  onReloadApp
}) {
  const fileInputRef = useRef(null);

  let masteredCount = 0;
  let reviewCount = 0;
  let learningCount = 0;
  let unseenCount = 0;
  const weakWords = [];

  GRE_VOCABULARY.forEach(w => {
    const prog = userProgress[w.id];
    if (!prog || prog.state === 'new') unseenCount++;
    else if (prog.state === 'mastered') masteredCount++;
    else if (prog.state === 'review') reviewCount++;
    else learningCount++;

    if (prog && prog.lapses > 0) {
      weakWords.push({ word: w, lapses: prog.lapses });
    }
  });

  const total = GRE_VOCABULARY.length;
  const masteredPct = Math.round((masteredCount / total) * 100);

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
    <div className="w-full">
      <NotionCover 
        icon="📈" 
        title="Retention Telemetry" 
        description="Cognitive science telemetry tracking memory retrievability, stability constants, and spaced repetition calibration."
        coverUrl="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80"
      />

      <div className="px-5 md:px-12 pb-16 space-y-6 max-w-4xl">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] shadow-2xs">
            <span className="text-[11px] font-mono text-[var(--text-muted)] block">Study Streak</span>
            <div className="text-2xl font-bold text-[var(--text-main)] font-mono flex items-center gap-1.5 mt-0.5">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{stats.streak || 3}d</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] shadow-2xs">
            <span className="text-[11px] font-mono text-[var(--text-muted)] block">Total XP</span>
            <div className="text-2xl font-bold text-[var(--text-main)] font-mono flex items-center gap-1.5 mt-0.5">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>{stats.totalXp || 0}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] shadow-2xs">
            <span className="text-[11px] font-mono text-[var(--text-muted)] block">Mastered Words</span>
            <div className="text-2xl font-bold text-emerald-600 font-mono mt-0.5">
              {masteredCount} <span className="text-xs font-normal text-[var(--text-muted)]">({masteredPct}%)</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] shadow-2xs">
            <span className="text-[11px] font-mono text-[var(--text-muted)] block">In Active Queue</span>
            <div className="text-2xl font-bold text-blue-600 font-mono mt-0.5">
              {reviewCount + learningCount}
            </div>
          </div>
        </div>

        {/* Mastery Pipeline Meter */}
        <div className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-main)] font-mono uppercase tracking-wider">
              Lexicon Mastery Pipeline
            </span>
            <span className="font-mono font-bold text-emerald-600">
              {masteredPct}% Mastered
            </span>
          </div>

          {/* Stacked Progress Bar */}
          <div className="w-full h-3 bg-[var(--bg-subtle)] rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-emerald-500 transition-all duration-500" 
              style={{ width: `${(masteredCount / total) * 100}%` }}
              title={`Mastered: ${masteredCount}`}
            />
            <div 
              className="h-full bg-blue-500 transition-all duration-500" 
              style={{ width: `${(reviewCount / total) * 100}%` }}
              title={`Review Due: ${reviewCount}`}
            />
            <div 
              className="h-full bg-amber-400 transition-all duration-500" 
              style={{ width: `${(learningCount / total) * 100}%` }}
              title={`Learning: ${learningCount}`}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Mastered: <strong>{masteredCount}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Review Due: <strong>{reviewCount}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Learning: <strong>{learningCount}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--bg-active)]" />
              <span>Unseen: <strong>{unseenCount}</strong></span>
            </div>
          </div>
        </div>

        {/* Spaced Repetition Formula Callout */}
        <NotionCallout icon="🧠" color="blue" title="FSRS / SM-2 Algorithmic Formulation">
          <p className="font-serif text-xs leading-relaxed">
            Memory retrievability is modeled as R = exp(-ln(2) * (t / S)), where S is memory stability in days. Words are reintroduced dynamically when retrievability reaches approximately 90%, guaranteeing peak recall with minimal daily review overhead.
          </p>
        </NotionCallout>

        {/* Data Backup Block */}
        <div className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-xs text-[var(--text-main)] uppercase tracking-wider font-mono">
              Data Management & Backup
            </h4>
          </div>
          <p className="text-xs text-[var(--text-muted)] font-serif">
            Export a full JSON snapshot of your learning progress, intervals, and history to backup or sync with other devices.
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="notion-btn py-2 px-3.5 text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export JSON Backup</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="notion-btn py-2 px-3.5 text-xs font-medium"
            >
              <Upload className="w-3.5 h-3.5 text-blue-600" />
              <span>Import JSON Backup</span>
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
    </div>
  );
}
