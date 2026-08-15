import React, { lazy, Suspense, useState, useEffect } from 'react';
import Header from './components/Header';
import DailyCapsule from './components/DailySession/DailyCapsule';
import WordVault from './components/Lexicon/WordVault';
import QuizArena from './components/QuizArena/QuizArena';
import RetentionView from './components/Analytics/RetentionView';
import GeneralVocabularyAssessment from './components/Diagnostic/GeneralVocabularyAssessment';
import SettingsModal from './components/Settings/SettingsModal';
import StudyGoalOnboarding from './components/Onboarding/StudyGoalOnboarding';
import { isWordDue } from './utils/srsEngine';
import {
  loadUserProgress,
  saveUserProgress,
  loadUserStats,
  saveUserStats,
  loadSettings,
  saveSettings,
  loadBookmarks,
  saveBookmarks,
  DEFAULT_STATS,
  DEFAULT_SETTINGS
} from './utils/storage';
import { sound } from './utils/soundEffects';
import { GENERAL_VOCABULARY, GENERAL_QUIZ_POOL } from './data/generalVocabulary';
import { runViewTransition } from './utils/uiTransitions';

const DiagnosticAssessment = lazy(() => import('./components/Diagnostic/DiagnosticAssessment'));

export default function App() {
  const [activeTab, setActiveTab] = useState('today'); // 'onboarding' | 'today' | 'vault' | 'arena' | 'retention' | 'diagnostic'
  const [userProgress, setUserProgress] = useState({});
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [bookmarks, setBookmarks] = useState([]);
  const [theme, setTheme] = useState('light');
  const [showSettings, setShowSettings] = useState(false);
  const [dailySessionPhase, setDailySessionPhase] = useState('idle');
  const [isLoaded, setIsLoaded] = useState(false);
  const [greData, setGreData] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(
    () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
  );

  const navigateToTab = (tab) => runViewTransition(() => setActiveTab(tab));
  const setSettingsVisibility = (visible) => runViewTransition(() => setShowSettings(visible));

  useEffect(() => {
    const loadedProgress = loadUserProgress();
    const loadedStats = loadUserStats();
    const loadedSettings = loadSettings();
    const loadedBookmarks = loadBookmarks();

    setUserProgress(loadedProgress);
    setStats(loadedStats);
    const hasExistingLearningData = Object.keys(loadedProgress).length > 0 || loadedSettings.hasCompletedDiagnostic;
    let migratedSettings = !loadedSettings.studyMode && hasExistingLearningData
      ? { ...loadedSettings, studyMode: 'gre' }
      : loadedSettings;

    if (!migratedSettings.learningSeed) {
      migratedSettings = {
        ...migratedSettings,
        learningSeed: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`
      };
    }

    // Earlier builds treated “Skip assessment” as completion. Recover those users
    // when there is no assessment-created progress or XP.
    if (
      migratedSettings.studyMode === 'gre' &&
      migratedSettings.hasCompletedDiagnostic &&
      Object.keys(loadedProgress).length === 0 &&
      (loadedStats.totalXp || 0) === 0
    ) {
      migratedSettings = {
        ...migratedSettings,
        hasCompletedDiagnostic: false,
        hasDeferredDiagnostic: true
      };
    }

    setSettings(migratedSettings);
    if (migratedSettings !== loadedSettings) saveSettings(migratedSettings);
    setBookmarks(loadedBookmarks);

    const savedTheme = loadedSettings.theme || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
    sound.setEnabled(loadedSettings.soundEnabled !== false);

    if (!migratedSettings.studyMode) {
      setActiveTab('onboarding');
    } else if (migratedSettings.studyMode === 'gre' && !migratedSettings.hasCompletedDiagnostic && !migratedSettings.hasDeferredDiagnostic) {
      setActiveTab('diagnostic');
    } else if (migratedSettings.studyMode === 'general' && !migratedSettings.hasCompletedGeneralDiagnostic && !migratedSettings.hasDeferredGeneralDiagnostic) {
      setActiveTab('general-diagnostic');
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const handleInstallPrompt = event => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  useEffect(() => {
    if (settings.studyMode !== 'gre' || greData) return;
    let isActive = true;
    import('./data/greVocabulary').then(module => {
      if (isActive) {
        setGreData({ vocabulary: module.GRE_VOCABULARY, quizPool: module.GRE_QUIZ_POOL });
      }
    });
    return () => {
      isActive = false;
    };
  }, [settings.studyMode, greData]);

  const handleUpdateProgress = (wordId, newWordProgress) => {
    setUserProgress(prev => {
      const updated = { ...prev, [wordId]: newWordProgress };
      saveUserProgress(updated);
      return updated;
    });
  };

  const handleUpdateStats = (newStats) => {
    setStats(newStats);
    saveUserStats(newStats);
  };

  const handleUpdateSettings = (newSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleToggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    handleUpdateSettings({ ...settings, theme: newTheme });
  };

  const handleToggleBookmark = (wordId) => {
    setBookmarks(prev => {
      let updated;
      if (prev.includes(wordId)) {
        updated = prev.filter(id => id !== wordId);
      } else {
        updated = [...prev, wordId];
      }
      saveBookmarks(updated);
      return updated;
    });
  };

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') setInstallPrompt(null);
  };

  const handleDiagnosticComplete = ({ calibratedProgressMap }) => {
    const updatedProg = { ...userProgress, ...calibratedProgressMap };
    setUserProgress(updatedProg);
    saveUserProgress(updatedProg);

    const updatedSettings = { ...settings, hasCompletedDiagnostic: true, hasDeferredDiagnostic: false };
    setSettings(updatedSettings);
    saveSettings(updatedSettings);

    const updatedStats = {
      ...stats,
      totalXp: (stats.totalXp || 0) + 100,
      streak: Math.max(1, stats.streak || 0)
    };
    setStats(updatedStats);
    saveUserStats(updatedStats);

    navigateToTab('today');
  };

  const handleSelectStudyMode = (studyMode, dailyGoalMinutes) => {
    const updatedSettings = {
      ...settings,
      studyMode,
      learningSeed: settings.learningSeed || globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      ...(dailyGoalMinutes ? { dailyGoalMinutes } : {})
    };
    handleUpdateSettings(updatedSettings);
    setShowSettings(false);

    if (studyMode === 'gre' && !updatedSettings.hasCompletedDiagnostic && !updatedSettings.hasDeferredDiagnostic) {
      navigateToTab('diagnostic');
    } else if (studyMode === 'general' && !updatedSettings.hasCompletedGeneralDiagnostic && !updatedSettings.hasDeferredGeneralDiagnostic) {
      navigateToTab('general-diagnostic');
    } else {
      navigateToTab('today');
    }
  };

  const handleGeneralDiagnosticComplete = ({ level, calibratedProgressMap }) => {
    const updatedProgress = { ...userProgress, ...calibratedProgressMap };
    setUserProgress(updatedProgress);
    saveUserProgress(updatedProgress);

    const updatedSettings = {
      ...settings,
      studyMode: 'general',
      hasCompletedGeneralDiagnostic: true,
      hasDeferredGeneralDiagnostic: false,
      generalVocabularyLevel: level
    };
    setSettings(updatedSettings);
    saveSettings(updatedSettings);

    const updatedStats = {
      ...stats,
      totalXp: (stats.totalXp || 0) + 100,
      streak: Math.max(1, stats.streak || 0)
    };
    setStats(updatedStats);
    saveUserStats(updatedStats);
    navigateToTab('today');
  };

  const handleDeferGeneralDiagnostic = () => {
    const updatedSettings = {
      ...settings,
      studyMode: 'general',
      hasDeferredGeneralDiagnostic: true
    };
    setSettings(updatedSettings);
    saveSettings(updatedSettings);
    navigateToTab('today');
  };

  const handleResetAllData = () => {
    localStorage.clear();
    setUserProgress({});
    setStats(DEFAULT_STATS);
    setSettings({ ...DEFAULT_SETTINGS });
    setBookmarks([]);
    setShowSettings(false);
    setActiveTab('onboarding');
  };

  const dueReviewCount = Object.keys(userProgress).filter(id => {
    const prog = userProgress[id];
    return isWordDue(prog);
  }).length;

  const activeVocabulary = settings.studyMode === 'general' ? GENERAL_VOCABULARY : (greData?.vocabulary || []);
  const activeQuizPool = settings.studyMode === 'general' ? GENERAL_QUIZ_POOL : (greData?.quizPool || []);
  const isStudyDataReady = settings.studyMode === 'general' || Boolean(greData);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-page)] text-[var(--text-primary)] font-mono text-xs">
        beeword · loading…
      </div>
    );
  }

  return (
    <div className="app-shell bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Notion.com Floating Header */}
      {!['onboarding', 'general-diagnostic', 'diagnostic'].includes(activeTab) && dailySessionPhase !== 'quiz' && (
        <Header
          activeTab={activeTab}
          onSelectTab={navigateToTab}
          stats={stats}
          onOpenSettings={() => setSettingsVisibility(true)}
          reviewCount={dueReviewCount}
          studyMode={settings.studyMode}
        />
      )}

      {/* Main Content Area */}
      <main className={`app-content-region w-full mx-auto px-4 sm:px-6 max-w-6xl ${['onboarding', 'general-diagnostic', 'diagnostic'].includes(activeTab) ? 'app-content-region-full' : ''} ${activeTab === 'onboarding' ? 'app-content-onboarding' : ''}`}>
        {activeTab === 'onboarding' && (
          <StudyGoalOnboarding onSelectGoal={handleSelectStudyMode} />
        )}

        {activeTab === 'today' && isStudyDataReady && (
          <div className="space-y-5">
            {(
              (settings.studyMode === 'general' && !settings.hasCompletedGeneralDiagnostic) ||
              (settings.studyMode === 'gre' && !settings.hasCompletedDiagnostic)
            ) && dailySessionPhase === 'idle' && (
              <AssessmentReminder onStart={() => navigateToTab(settings.studyMode === 'gre' ? 'diagnostic' : 'general-diagnostic')} />
            )}
            <DailyCapsule
              userProgress={userProgress}
              onUpdateProgress={handleUpdateProgress}
              stats={stats}
              onUpdateStats={handleUpdateStats}
              settings={settings}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onNavigateTab={navigateToTab}
              studyMode={settings.studyMode}
              vocabulary={activeVocabulary}
              quizPool={activeQuizPool}
              onSessionStateChange={setDailySessionPhase}
            />
          </div>
        )}

        {activeTab === 'vault' && isStudyDataReady && (
          <WordVault
            userProgress={userProgress}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            studyMode={settings.studyMode}
            vocabulary={activeVocabulary}
          />
        )}

        {activeTab === 'arena' && isStudyDataReady && (
          <QuizArena
            stats={stats}
            onUpdateStats={handleUpdateStats}
            studyMode={settings.studyMode}
            quizPool={activeQuizPool}
            vocabulary={activeVocabulary}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {activeTab === 'retention' && isStudyDataReady && (
          <RetentionView
            userProgress={userProgress}
            stats={stats}
            vocabulary={activeVocabulary}
            onReloadApp={() => {
              setUserProgress(loadUserProgress());
              setStats(loadUserStats());
              setSettings(loadSettings());
              setBookmarks(loadBookmarks());
            }}
          />
        )}

        {activeTab === 'diagnostic' && (
          <Suspense fallback={<StudyDataLoader />}>
            <DiagnosticAssessment
              onComplete={handleDiagnosticComplete}
              onSkip={() => {
                const updatedSettings = {
                  ...settings,
                  hasCompletedDiagnostic: false,
                  hasDeferredDiagnostic: true
                };
                setSettings(updatedSettings);
                saveSettings(updatedSettings);
                navigateToTab('today');
              }}
            />
          </Suspense>
        )}

        {activeTab === 'general-diagnostic' && (
          <GeneralVocabularyAssessment onComplete={handleGeneralDiagnosticComplete} onDefer={handleDeferGeneralDiagnostic} />
        )}

        {!isStudyDataReady && ['today', 'vault', 'arena', 'retention'].includes(activeTab) && (
          <StudyDataLoader />
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setSettingsVisibility(false)}
          onRetakeDiagnostic={() => {
            runViewTransition(() => {
              setShowSettings(false);
              setActiveTab(settings.studyMode === 'gre' ? 'diagnostic' : 'general-diagnostic');
            });
          }}
          onResetAllData={handleResetAllData}
          onChangeStudyMode={handleSelectStudyMode}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          canInstall={Boolean(installPrompt)}
          isStandalone={isStandalone}
          onInstallApp={handleInstallApp}
        />
      )}
    </div>
  );
}

function StudyDataLoader() {
  return (
    <div className="mx-auto flex min-h-72 max-w-xl items-center justify-center text-center">
      <div className="space-y-3">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-color)] border-t-[var(--text-primary)]" />
        <p className="font-mono text-xs text-[var(--text-muted)]">Preparing your vocabulary path…</p>
      </div>
    </div>
  );
}

function AssessmentReminder({ onStart }) {
  return (
    <div className="assessment-reminder-shell mx-auto w-full max-w-3xl">
      <div className="assessment-reminder flex w-full items-center justify-between gap-4 rounded-2xl border border-amber-300/60 bg-[var(--accent-yellow)] p-4 text-left text-[var(--accent-yellow-text)]">
        <div>
          <strong className="block text-[15px] font-bold">Find your best starting level</strong>
          <span className="mt-0.5 block text-[13px] leading-snug opacity-80">Your adaptive assessment is still waiting.</span>
        </div>
        <button onClick={onStart} className="min-h-11 shrink-0 rounded-xl bg-[var(--text-primary)] px-5 text-[15px] font-semibold text-[var(--bg-page)] whitespace-nowrap">
          Take test
        </button>
      </div>
    </div>
  );
}
