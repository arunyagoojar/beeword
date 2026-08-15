import React from 'react';
import { Flame, Sparkles, Check, Brain } from 'lucide-react';

export default function RetentionView({
  userProgress = {},
  stats = {},
  vocabulary = []
}) {
  let masteredCount = 0;
  let reviewCount = 0;
  let learningCount = 0;

  vocabulary.forEach(w => {
    const prog = userProgress[w.id];
    if (!prog || prog.state === 'new') return;
    else if (prog.state === 'mastered') masteredCount++;
    else if (prog.state === 'review') reviewCount++;
    else learningCount++;
  });

  const total = vocabulary.length || 1;
  const masteredPct = Math.round((masteredCount / total) * 100);
  const difficultyBands = [
    { tier: 1, label: 'Easy', color: '#5E9D78' },
    { tier: 2, label: 'Medium', color: '#76A9C5' },
    { tier: 3, label: 'Hard', color: '#D7A74E' },
    { tier: 4, label: 'Very hard', color: '#C77365' }
  ].map(band => {
    const attempts = vocabulary
      .filter(word => Number(word.difficultyTier || 1) === band.tier)
      .flatMap(word => userProgress[word.id]?.history || []);
    const successful = attempts.filter(attempt => Number(attempt.quality) >= 3).length;
    return { ...band, attempts: attempts.length, score: attempts.length ? Math.round((successful / attempts.length) * 100) : 0 };
  });
  difficultyBands.push({
    label: 'Mastered',
    color: '#7B6AA7',
    attempts: masteredCount,
    score: masteredCount + reviewCount + learningCount ? Math.round((masteredCount / (masteredCount + reviewCount + learningCount)) * 100) : 0
  });

  return (
    <div className="compact-screen space-y-4 max-w-2xl mx-auto animate-pop-in">
      {/* Header */}
      <div className="text-center space-y-1">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
          Your learning progress
        </h2>
        <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
          A clear look at which kinds of words feel natural—and where practice will help most.
        </p>
      </div>

      <div className="notion-card p-4 sm:p-5 space-y-4">
        <div className="space-y-1">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Recall by word difficulty</span>
          <h3 className="font-serif text-xl font-bold">Your vocabulary range</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Scores use your actual recall history. New levels will begin at zero until you practise them.</p>
        </div>
        <div className="space-y-3" role="img" aria-label="Recall performance by word difficulty">
          {difficultyBands.map(band => (
            <div key={band.label} className="grid grid-cols-[72px_1fr_38px] items-center gap-3">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{band.label}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${band.score}%`, backgroundColor: band.color }} />
              </div>
              <span className="text-right font-mono text-[10px] font-bold text-[var(--text-primary)]">{band.score}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="notion-card p-4 text-center">
          <Flame className="w-4 h-4 text-amber-500 mx-auto mb-1" />
          <span className="text-2xl font-bold font-mono text-[var(--text-primary)] block">
            {stats.streak || 0}d
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">Active Streak</span>
        </div>

        <div className="notion-card p-4 text-center">
          <Sparkles className="w-4 h-4 text-indigo-500 mx-auto mb-1" />
          <span className="text-2xl font-bold font-mono text-[var(--text-primary)] block">
            {stats.totalXp || 0}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">Total XP</span>
        </div>

        <div className="notion-card p-4 text-center">
          <Check className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
          <span className="text-2xl font-bold font-mono text-emerald-600 block">
            {masteredCount}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">Mastered ({masteredPct}%)</span>
        </div>

        <div className="notion-card p-4 text-center">
          <Brain className="w-4 h-4 text-blue-500 mx-auto mb-1" />
          <span className="text-2xl font-bold font-mono text-blue-600 block">
            {reviewCount + learningCount}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">In Learning Queue</span>
        </div>
      </div>

    </div>
  );
}
