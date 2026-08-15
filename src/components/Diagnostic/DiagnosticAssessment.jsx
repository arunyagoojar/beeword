import React, { useState } from 'react';
import { DIAGNOSTIC_QUESTION_POOL, GRE_VOCABULARY } from '../../data/greVocabulary';
import { calculateNextSRSState, SRS_GRADES } from '../../utils/srsEngine';
import { sound } from '../../utils/soundEffects';
import WordIllustration from '../WordIllustration';
import { CheckCircle2, XCircle, ArrowRight, Award, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import DefinitionPanel from '../DefinitionPanel';

export default function DiagnosticAssessment({ onComplete, onSkip }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [isFinished, setIsFinished] = useState(false);

  const questions = DIAGNOSTIC_QUESTION_POOL;
  const currentQ = questions[currentIndex];
  const currentWord = GRE_VOCABULARY.find(word => word.id === currentQ.wordId);

  const handleSelectOption = (idx) => {
    if (isAnswerSubmitted) return;
    sound.playClick();
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;

    const isCorrect = selectedOption === currentQ.correctIndex;
    if (isCorrect) {
      sound.playCorrect();
    } else {
      sound.playIncorrect();
    }

    setIsAnswerSubmitted(true);
    setAnswers(prev => [
      ...prev,
      {
        questionId: currentQ.id,
        wordId: currentQ.wordId,
        tier: currentQ.tier,
        isCorrect,
        selectedOption
      }
    ]);
  };

  const handleUnknown = () => {
    if (isAnswerSubmitted) return;
    sound.playIncorrect();
    setSelectedOption(-1);
    setIsAnswerSubmitted(true);
    setAnswers(prev => [
      ...prev,
      {
        questionId: currentQ.id,
        wordId: currentQ.wordId,
        tier: currentQ.tier,
        isCorrect: false,
        selectedOption: null
      }
    ]);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      setIsFinished(true);
      sound.playTriumph();
      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch (e) {}
    }
  };

  const computeResults = () => {
    const total = answers.length || 1;
    const correctCount = answers.filter(a => a.isCorrect).length;
    const accuracyPct = Math.round((correctCount / total) * 100);
    const estimatedScore = 130 + Math.round((accuracyPct / 100) * 40);
    const percentile = Math.min(99, Math.max(20, Math.round(accuracyPct * 0.95)));

    return { total, correctCount, accuracyPct, estimatedScore, percentile };
  };

  const handleApplyCalibration = () => {
    sound.playClick();
    const results = computeResults();
    const initialProgressMap = {};
    answers.forEach(a => {
      if (a.isCorrect) {
        initialProgressMap[a.wordId] = calculateNextSRSState(null, SRS_GRADES.GOOD);
      }
    });

    onComplete({ results, calibratedProgressMap: initialProgressMap });
  };

  if (isFinished) {
    const res = computeResults();
    return (
      <div className="space-y-6 max-w-xl mx-auto text-center animate-pop-in pt-4">
        <div className="w-16 h-16 rounded-full bg-[var(--accent-green)] text-[var(--accent-green-text)] flex items-center justify-center mx-auto shadow-xs">
          <Award className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            Diagnostic Baseline Calibrated!
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Your personalized learning path has been calculated.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="notion-card p-5">
            <span className="text-[11px] font-mono text-[var(--text-muted)] block">Estimated Verbal</span>
            <span className="text-3xl font-black text-[var(--text-primary)] font-mono">{res.estimatedScore}</span>
            <span className="text-[11px] text-[var(--text-secondary)] block">/ 170 Scale</span>
          </div>

          <div className="notion-card p-5">
            <span className="text-[11px] font-mono text-[var(--text-muted)] block">GRE Cohort</span>
            <span className="text-3xl font-black text-emerald-600 font-mono">~{res.percentile}th</span>
            <span className="text-[11px] text-[var(--text-secondary)] block">Percentile</span>
          </div>
        </div>

        <button
          onClick={handleApplyCalibration}
          className="notion-pill-btn w-full py-4 text-sm font-bold shadow-md"
        >
          <span>Launch My Daily Microlearning Path</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 w-full max-w-3xl mx-auto animate-pop-in">
      <div className="flex min-h-11 items-center justify-between gap-4 text-[15px] text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[var(--text-primary)]">Placement Diagnostic</span>
          <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-[13px] font-semibold text-[var(--text-primary)] border border-[var(--border-color)]">
            {currentIndex + 1} of {questions.length}
          </span>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onSkip();
          }}
          className="min-h-11 shrink-0 px-2 text-[15px] font-medium hover:text-[var(--text-primary)]"
        >
          Skip assessment
        </button>
      </div>

      <div className="notion-card p-5 sm:p-7 space-y-5 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="notion-sticker bg-[var(--accent-purple)] text-[var(--accent-purple-text)] text-[10px]">
            Target: {currentQ.targetWord}
          </span>
          <span className="notion-sticker bg-[var(--bg-subtle)] text-[var(--text-secondary)] text-[10px]">
            Tier {currentQ.tier} GRE
          </span>
        </div>

        <p className="font-serif text-[18px] text-[var(--text-primary)] leading-relaxed">
          {currentQ.question}
        </p>

        <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
          {currentQ.options.map((opt, i) => {
            const isSelected = selectedOption === i;
            const isCorrect = i === currentQ.correctIndex;

            let btnStyle = "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-color)]";
            if (isAnswerSubmitted) {
              if (isCorrect) btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
              else if (isSelected && !isCorrect) btnStyle = "bg-rose-50 border-rose-500 text-rose-900";
              else btnStyle = "opacity-50";
            } else if (isSelected) {
              btnStyle = "bg-[#111111] text-white border-black font-bold shadow-xs";
            }

            return (
              <button
                key={i}
                disabled={isAnswerSubmitted}
                onClick={() => handleSelectOption(i)}
                className={`relative w-full min-h-16 rounded-xl border p-4 text-left text-[15px] transition-all flex items-center justify-start ${btnStyle}`}
              >
                <div className="flex min-w-0 items-center gap-3 pr-7">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[12px] font-semibold ${
                    isSelected && !isAnswerSubmitted ? 'bg-white/20 text-white' : 'bg-black/5 text-[var(--text-secondary)]'
                  }`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="font-medium leading-snug">{opt}</span>
                </div>
                {isAnswerSubmitted && isCorrect && <CheckCircle2 className="absolute right-4 w-4 h-4 text-emerald-600" />}
                {isAnswerSubmitted && isSelected && !isCorrect && <XCircle className="absolute right-4 w-4 h-4 text-rose-600" />}
              </button>
            );
          })}
        </div>

        {!isAnswerSubmitted && (
          <button onClick={handleUnknown} className="min-h-11 w-full px-4 text-[15px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            I don’t know this one
          </button>
        )}

        {isAnswerSubmitted && (
          <div className="p-3.5 rounded-xl bg-[var(--accent-yellow)] text-[var(--accent-yellow-text)] text-xs space-y-1 animate-pop-in">
            <span className="font-mono font-bold uppercase block text-[10px]">
              Explanation
            </span>
            <p className="font-serif leading-relaxed">
              {currentQ.explanation}
            </p>
          </div>
        )}
        {isAnswerSubmitted && currentWord && <DefinitionPanel word={currentWord} compact />}
      </div>

      <div>
        {!isAnswerSubmitted ? (
          <button
            disabled={selectedOption === null}
            onClick={handleSubmitAnswer}
            className={`notion-pill-btn min-h-14 w-full text-[17px] font-semibold shadow-md ${
              selectedOption === null ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            <span>Submit Answer</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="notion-pill-btn min-h-14 w-full text-[17px] font-semibold shadow-md flex items-center justify-center gap-2"
          >
            <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'View Diagnostic Score'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
