// Spaced Repetition System (SRS) Engine
// Implementation of SuperMemo SM-2 with FSRS-inspired Memory Stability & Retrievability

export const SRS_GRADES = {
  AGAIN: 1, // Complete blackout / failed recall
  HARD: 2,  // Hesitant recall with difficulty
  GOOD: 3,  // Successful recall after normal effort
  EASY: 4   // Immediate effortless mastery
};

export const INITIAL_WORD_PROGRESS = {
  repetition: 0,
  easeFactor: 2.5,
  intervalDays: 0,
  stability: 1.0,
  difficulty: 5.0,
  lapses: 0,
  lastReviewed: null,
  nextReviewDate: null,
  state: "new", // 'new' | 'learning' | 'review' | 'mastered'
  history: []
};

/**
 * Calculates the next SRS interval and memory parameters given the user's recall quality (1-4).
 * @param {Object} currentProgress - Existing word progress object
 * @param {number} quality - 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)
 * @param {number} responseTimeMs - Time taken to answer in milliseconds
 * @returns {Object} Updated progress object
 */
export function calculateNextSRSState(currentProgress, quality, responseTimeMs = 3000) {
  const now = new Date();
  const prev = currentProgress || { ...INITIAL_WORD_PROGRESS };

  let easeFactor = prev.easeFactor || 2.5;
  let repetition = prev.repetition || 0;
  let intervalDays = prev.intervalDays || 0;
  let lapses = prev.lapses || 0;
  let stability = prev.stability || 1.0;

  // Map 1-4 quality to 1-5 SM-2 scale
  // 1 -> 1, 2 -> 3, 3 -> 4, 4 -> 5
  const sm2Quality = quality === 1 ? 1 : quality === 2 ? 3 : quality === 3 ? 4 : 5;

  // Calculate new Ease Factor: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const qFactor = 5 - sm2Quality;
  easeFactor = Math.max(1.3, easeFactor + (0.1 - qFactor * (0.08 + qFactor * 0.02)));

  if (quality === SRS_GRADES.AGAIN) {
    // Lapse / Failure
    repetition = 0;
    intervalDays = 1;
    lapses += 1;
    stability = Math.max(0.5, stability * 0.5);
  } else if (quality === SRS_GRADES.HARD) {
    // Hard recall
    if (repetition === 0) {
      intervalDays = 1;
      repetition = 1;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
      repetition += 1;
    }
    stability = Math.max(1.0, stability * 1.1);
  } else if (quality === SRS_GRADES.GOOD) {
    // Good recall
    if (repetition === 0) {
      intervalDays = 1;
      repetition = 1;
    } else if (repetition === 1) {
      intervalDays = 3;
      repetition = 2;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
      repetition += 1;
    }
    stability = stability * 1.5;
  } else if (quality === SRS_GRADES.EASY) {
    // Easy recall
    if (repetition === 0) {
      intervalDays = 3;
      repetition = 1;
    } else if (repetition === 1) {
      intervalDays = 6;
      repetition = 2;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor * 1.3);
      repetition += 1;
    }
    stability = stability * 2.2;
  }

  // Next review target date
  const nextDate = new Date(now);
  nextDate.setDate(nextDate.getDate() + intervalDays);

  // Determine state
  let state = "learning";
  if (repetition >= 5 || intervalDays >= 28) {
    state = "mastered";
  } else if (repetition >= 2) {
    state = "review";
  }

  const newHistory = [
    ...(prev.history || []),
    {
      date: now.toISOString(),
      quality,
      intervalDays,
      responseTimeMs
    }
  ];

  return {
    ...prev,
    repetition,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    stability: Number(stability.toFixed(2)),
    lapses,
    lastReviewed: now.toISOString(),
    nextReviewDate: nextDate.toISOString(),
    state,
    history: newHistory
  };
}

/**
 * Computes current memory retrievability probability (0.0 to 1.0) using exponential decay:
 * R = exp( - ln(2) * (t / S) )
 */
export function calculateRetrievability(progress) {
  if (!progress || !progress.lastReviewed) return 0;
  const now = new Date();
  const lastRev = new Date(progress.lastReviewed);
  const elapsedDays = Math.max(0, (now - lastRev) / (1000 * 60 * 60 * 24));
  const stability = progress.stability || 1.0;
  const retrievability = Math.exp(-0.693 * (elapsedDays / stability));
  return Math.min(1, Math.max(0, retrievability));
}

/**
 * Checks if a word is due for review today.
 */
export function isWordDue(progress) {
  if (!progress || !progress.nextReviewDate) return false;
  const now = new Date();
  const nextRev = new Date(progress.nextReviewDate);
  // Due if next review date is today or in the past
  return now >= nextRev;
}

function hashSeed(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function shuffleWithSeed(items, seed = 'beeword') {
  const result = [...items];
  let state = hashSeed(String(seed)) || 1;
  const random = () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

/**
 * Generates the daily session queue based on user's target study time (10, 15, or 20 minutes)
 */
export function buildDailySessionQueue(allWords, userProgressMap, targetMinutes = 15, savedWordIds = [], learningSeed = 'beeword') {
  const dueReviews = [];
  const unseenWords = [];

  const saved = new Set(savedWordIds);
  const today = new Date().toISOString().slice(0, 10);
  const shuffledWords = shuffleWithSeed(allWords, `${learningSeed}:${today}:words`);
  const prioritizedWords = shuffledWords.sort((a, b) => Number(saved.has(b.id)) - Number(saved.has(a.id)));

  prioritizedWords.forEach(word => {
    const progress = userProgressMap[word.id];
    if (!progress || progress.state === "new") {
      unseenWords.push(word);
    } else if (isWordDue(progress)) {
      dueReviews.push(word);
    }
  });

  // Calculate target counts based on study minutes
  // A fresh 15-minute session needs enough material to actually fill the goal.
  // Previously it contained only six words and three questions.
  let targetNew = targetMinutes === 10 ? 8 : targetMinutes === 20 ? 16 : 12;
  let targetReviews = targetMinutes === 10 ? 6 : targetMinutes === 20 ? 14 : 10;

  const sessionReviews = dueReviews.slice(0, targetReviews);
  const sessionNewWords = unseenWords.slice(0, targetNew);

  return {
    dueReviews: sessionReviews,
    newWords: sessionNewWords,
    totalCount: sessionReviews.length + sessionNewWords.length
  };
}
