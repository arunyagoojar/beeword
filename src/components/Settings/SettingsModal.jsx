import React from 'react';
import { BookOpenText, CheckCircle2, Download, GraduationCap, Moon, Share2, Sun, X, Volume2, VolumeX, RotateCcw, Trash2 } from 'lucide-react';
import { sound } from '../../utils/soundEffects';
import { speakWord } from '../../utils/speech';

export default function SettingsModal({
  settings,
  onUpdateSettings,
  onClose,
  onRetakeDiagnostic,
  onResetAllData,
  onChangeStudyMode,
  theme,
  onToggleTheme,
  canInstall = false,
  isStandalone = false,
  onInstallApp
}) {
  const isIOS = /iPad|iPhone|iPod/.test(window.navigator.userAgent);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-pop-in text-[var(--text-primary)]">
      <div className="relative w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-color)] shadow-2xl p-5 sm:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
          <h3 className="font-serif font-bold text-lg text-[var(--text-primary)]">
            Preferences & Settings
          </h3>
          <button
            type="button"
            aria-label="Close settings"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] text-[var(--text-secondary)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Session Duration */}
        <div className="space-y-2">
          <label className="font-mono text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
            Learning Goal
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onChangeStudyMode('gre')}
              className={`settings-goal-button ${settings.studyMode === 'gre' ? 'settings-goal-button-active' : ''}`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>GRE prep</span>
            </button>
            <button
              onClick={() => onChangeStudyMode('general')}
              className={`settings-goal-button ${settings.studyMode === 'general' ? 'settings-goal-button-active' : ''}`}
            >
              <BookOpenText className="h-4 w-4" />
              <span>Vocabulary growth</span>
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            Changing your goal keeps your progress, personal dictionary, and streak.
          </p>
        </div>

        {/* Daily Session Duration */}
        <div className="space-y-2">
          <label className="font-mono text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
            Daily Study Session Duration
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[10, 15, 20].map(mins => (
              <button
                key={mins}
                onClick={() => handleGoalChange(mins)}
                className={`py-2.5 px-3 rounded-2xl text-xs font-mono font-bold transition-all ${
                  settings.dailyGoalMinutes === mins
                    ? 'bg-[#111111] text-white font-bold shadow-xs'
                    : 'bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-black/30'
                }`}
              >
                {mins} Minutes
              </button>
            ))}
          </div>
        </div>

        {/* Audio & Chimes */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-color)]">
          <div>
            <span className="font-bold text-xs block">Audio Feedback</span>
            <span className="text-[11px] text-[var(--text-secondary)]">Subtle chimes on active recall & quizzes</span>
          </div>
          <button
            onClick={handleSoundToggle}
            type="button"
            aria-label={settings.soundEnabled ? 'Turn audio feedback off' : 'Turn audio feedback on'}
            className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
              settings.soundEnabled 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)]'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        {/* Appearance */}
        <div className="space-y-2">
          <label className="font-mono text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">
            Appearance
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={theme === 'light' ? undefined : onToggleTheme} className={`settings-goal-button ${theme === 'light' ? 'settings-goal-button-active' : ''}`}>
              <Sun className="h-4 w-4" />
              <span>Light</span>
            </button>
            <button onClick={theme === 'dark' ? undefined : onToggleTheme} className={`settings-goal-button ${theme === 'dark' ? 'settings-goal-button-active' : ''}`}>
              <Moon className="h-4 w-4" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* Pronunciation Engine Preview */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-color)] text-xs">
          <span className="text-[var(--text-secondary)]">Voice Engine Preview:</span>
          <button
            onClick={() => {
              sound.playClick();
              speakWord("Perspicacious");
            }}
            className="flex min-h-11 items-center gap-1 font-medium px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-black/30 whitespace-nowrap"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Test "Perspicacious"</span>
          </button>
        </div>

        {/* PWA installation */}
        <div className="space-y-2">
          <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Install beeword
          </label>
          {isStandalone ? (
            <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-emerald-400/30 bg-[var(--accent-green)] px-4 text-[var(--accent-green-text)]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-[14px] font-semibold">beeword is installed on this device.</span>
            </div>
          ) : canInstall ? (
            <button type="button" onClick={onInstallApp} className="notion-pill-btn min-h-14 w-full text-[15px]">
              <Download className="h-5 w-5" />
              <span>Install beeword</span>
            </button>
          ) : (
            <div className="flex min-h-16 items-start gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4">
              <Share2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-secondary)]" />
              <div>
                <span className="block text-[14px] font-semibold">{isIOS ? 'Install on iPhone or iPad' : 'Install from your browser'}</span>
                <span className="mt-1 block text-[12px] leading-relaxed text-[var(--text-secondary)]">
                  {isIOS ? 'In Safari, tap Share, then choose Add to Home Screen.' : 'Open the browser menu and choose Install app or Add to Home Screen.'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="pt-2 border-t border-[var(--border-color)] space-y-2">
          <button
            onClick={() => {
              sound.playClick();
              onRetakeDiagnostic();
            }}
            className="notion-pill-btn notion-pill-btn-outline w-full py-2.5 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake {settings.studyMode === 'gre' ? 'GRE' : 'Vocabulary'} Assessment</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to reset all vocabulary progress and streaks?")) {
                sound.playIncorrect();
                onResetAllData();
              }
            }}
            className="flex min-h-11 w-full items-center justify-center gap-1 text-[14px] font-medium text-rose-600 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset All Learning Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
