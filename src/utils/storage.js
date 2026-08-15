// LocalStorage Management and Persistence Layer

const STORAGE_KEYS = {
  USER_PROGRESS: "gre_vocab_user_progress_v1",
  USER_STATS: "gre_vocab_user_stats_v1",
  SETTINGS: "gre_vocab_settings_v1",
  DIAGNOSTIC: "gre_vocab_diagnostic_v1",
  BOOKMARKS: "gre_vocab_bookmarks_v1"
};

export const DEFAULT_STATS = {
  streak: 0,
  lastStudyDate: null,
  totalXp: 0,
  totalWordsLearned: 0,
  dailyGoalMinutes: 15,
  daysCompleted: 0,
  quizAccuracy: {
    correct: 0,
    total: 0
  },
  studySessions: [] // Array of { date, durationMinutes, wordsReviewed, wordsLearned, xpGained }
};

export const DEFAULT_SETTINGS = {
  dailyGoalMinutes: 15,
  theme: "dark", // 'dark' | 'midnight' | 'sepia'
  soundEnabled: true,
  hapticsEnabled: true,
  speechRate: 0.9,
  speechVoice: "en-US",
  learningSeed: null,
  studyMode: null, // 'gre' | 'general'
  hasCompletedDiagnostic: false,
  hasDeferredDiagnostic: false,
  hasCompletedGeneralDiagnostic: false,
  hasDeferredGeneralDiagnostic: false,
  generalVocabularyLevel: null
};

export function loadUserProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_PROGRESS);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.error("Failed to load user progress:", e);
    return {};
  }
}

export function saveUserProgress(progressMap) {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PROGRESS, JSON.stringify(progressMap));
  } catch (e) {
    console.error("Failed to save user progress:", e);
  }
}

export function loadUserStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_STATS);
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : { ...DEFAULT_STATS };
  } catch (e) {
    return { ...DEFAULT_STATS };
  }
}

export function saveUserStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_STATS, JSON.stringify(stats));
  } catch (e) {
    console.error("Failed to save user stats:", e);
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch (e) {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error("Failed to save settings:", e);
  }
}

export function loadDiagnosticResult() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DIAGNOSTIC);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveDiagnosticResult(result) {
  try {
    localStorage.setItem(STORAGE_KEYS.DIAGNOSTIC, JSON.stringify(result));
  } catch (e) {
    console.error("Failed to save diagnostic:", e);
  }
}

export function loadBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveBookmarks(bookmarks) {
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  } catch (e) {
    console.error("Failed to save bookmarks:", e);
  }
}

/**
 * Updates the user's daily study streak based on today's date
 */
export function updateStreakOnSessionComplete(currentStats) {
  const today = new Date().toISOString().split("T")[0];
  const lastDate = currentStats.lastStudyDate ? currentStats.lastStudyDate.split("T")[0] : null;

  let newStreak = currentStats.streak || 0;

  if (!lastDate) {
    newStreak = 1;
  } else {
    const todayDateObj = new Date(today);
    const lastDateObj = new Date(lastDate);
    const diffDays = Math.round((todayDateObj - lastDateObj) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      newStreak += 1;
    } else if (diffDays > 1) {
      newStreak = 1; // Streak broken
    }
    // If diffDays === 0, same day, keep current streak
  }

  const updated = {
    ...currentStats,
    streak: newStreak,
    lastStudyDate: new Date().toISOString(),
    daysCompleted: (currentStats.daysCompleted || 0) + (lastDate === today ? 0 : 1)
  };

  saveUserStats(updated);
  return updated;
}

/**
 * Export all app data as a JSON file for backup
 */
export function exportDataAsJSON() {
  const exportPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: loadUserProgress(),
    stats: loadUserStats(),
    settings: loadSettings(),
    diagnostic: loadDiagnosticResult(),
    bookmarks: loadBookmarks()
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `beeword_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Imports and overwrites app data from a valid JSON backup
 */
export function importDataFromJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (data.progress) saveUserProgress(data.progress);
    if (data.stats) saveUserStats(data.stats);
    if (data.settings) saveSettings(data.settings);
    if (data.diagnostic) saveDiagnosticResult(data.diagnostic);
    if (data.bookmarks) saveBookmarks(data.bookmarks);
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}
