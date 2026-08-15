import React from 'react';
import { X, Volume2, VolumeX, Moon, Sun, RotateCcw, Trash2, Sliders, Check } from 'lucide-react';
import { sound } from '../../utils/soundEffects';
import { speakWord } from '../../utils/speech';

export default function NotionSettingsModal({
  settings,
  onUpdateSettings,
  onClose,
  onRetakeDiagnostic,
  onResetAllData
}) {
  const handleGoalChange = (mins) => {
    sound.playClick();
    onUpdateSettings({ ...settings, dailyGoalMinutes: mins });
  };

  const handleSoundToggle = () => {
    const newVal = !settings.soundEnabled;
    sound.setEnabled(newVal);
    if (newVal) sound.playCorrect();
    onUpdateSettings({ ...settings, soundEnabled: newVal });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-pop-in text-[var(--text-main)]">
      <div className="relative w-full max-w-md bg-[var(--bg-page)] rounded-xl border border-[var(--border-medium)] shadow-2xl p-5 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-light)] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-base">⚙️</span>
            <h3 className="font-semibold text-sm text-[var(--text-main)]">
              Workspace Settings & Preferences
            </h3>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Daily Study Session Duration */}
        <div className="space-y-1.5 text-xs">
          <label className="font-mono text-[11px] font-bold text-[var(--text-muted)] uppercase">
            Default Daily Session Pace
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[10, 15, 20].map(mins => (
              <button
                key={mins}
                onClick={() => handleGoalChange(mins)}
                className={`py-2 px-3 rounded-md text-xs font-mono font-medium border transition-all ${
                  settings.dailyGoalMinutes === mins
                    ? 'bg-[#2383E2] text-white border-[#2383E2] font-semibold'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {mins} Minutes
              </button>
            ))}
          </div>
        </div>

        {/* Sound Effects */}
        <div className="flex items-center justify-between p-3 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-light)] text-xs">
          <div>
            <span className="font-semibold text-[var(--text-main)] block">Audio & Chimes</span>
            <span className="text-[11px] text-[var(--text-muted)]">Subtle audio feedback on recall & quizzes</span>
          </div>
          <button
            onClick={handleSoundToggle}
            className={`p-1.5 rounded-md border ${
              settings.soundEnabled ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-[var(--bg-card)] border-[var(--border-light)] text-[var(--text-muted)]'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        {/* Pronunciation Test */}
        <div className="flex items-center justify-between p-3 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-light)] text-xs">
          <span className="text-[var(--text-muted)]">Voice Engine Preview:</span>
          <button
            onClick={() => {
              sound.playClick();
              speakWord("Perspicacious");
            }}
            className="notion-btn py-1 px-2.5 text-xs text-[#2383E2]"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Test "Perspicacious"</span>
          </button>
        </div>

        {/* Danger / Action Zone */}
        <div className="pt-2 border-t border-[var(--border-light)] space-y-2">
          <button
            onClick={() => {
              sound.playClick();
              onRetakeDiagnostic();
            }}
            className="notion-btn w-full py-2 text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake Diagnostic Assessment</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to reset all vocabulary progress and streaks?")) {
                sound.playIncorrect();
                onResetAllData();
              }
            }}
            className="w-full py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-md transition-colors flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset All Learning Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
