import React, { useState } from 'react';
import NotionCover from '../Notion/NotionCover';
import NotionCallout from '../Notion/NotionCallout';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import { DIAGNOSTIC_QUESTION_POOL } from '../../data/greVocabulary';
import { calculateNextSRSState, SRS_GRADES } from '../../utils/srsEngine';
import { sound } from '../../utils/soundEffects';
import { CheckCircle2, XCircle, ArrowRight, Award, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function NotionDiagnosticTest({ onComplete, onSkip }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [isFinished, setIsFinished] = useState(false);

  const questions = DIAGNOSTIC_QUESTION_POOL;
  const currentQ = questions[currentIndex];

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
      <div className="w-full">
        <NotionCover 
          icon="🎯" 
          title="Baseline Diagnostic Assessment Complete" 
          description="Your adaptive vocabulary readiness score has been calibrated."
          showCover={false}
        />

        <div className="px-5 md:px-12 pb-16 space-y-5 max-w-2xl">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)]">
              <span className="text-[11px] font-mono text-[var(--text-muted)] block">Estimated Verbal</span>
              <span className="text-3xl font-black text-[var(--text-main)] font-mono">{res.estimatedScore}</span>
              <span className="text-[11px] text-[var(--text-muted)] block">/ 170 Scale</span>
            </div>

            <div className="p-4 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)]">
              <span className="text-[11px] font-mono text-[var(--text-muted)] block">Percentile</span>
              <span className="text-3xl font-black text-emerald-600 font-mono">~{res.percentile}th</span>
              <span className="text-[11px] text-[var(--text-muted)] block">GRE Cohort</span>
            </div>
          </div>

          <NotionCallout icon="💡" color="blue" title="Automated Queue Calibration">
            Words answered correctly are marked as known and scheduled for late-stage retention. Daily capsules will focus on target growth words.
          </NotionCallout>

          <button
            onClick={handleApplyCalibration}
            className="notion-btn notion-btn-primary py-3 px-6 text-sm font-semibold w-full"
          >
            Launch Personalized Learning Workspace →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <NotionCover 
        icon="🎯" 
        title={`Diagnostic Assessment (${currentIndex + 1} / ${questions.length})`}
        showCover={false}
      />

      <div className="px-5 md:px-12 pb-16 space-y-4 max-w-3xl">
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] border-b border-[var(--border-light)] pb-2">
          <span>Target Word: <strong className="text-[var(--text-main)] font-sans">{currentQ.targetWord}</strong></span>
          <button
            onClick={() => {
              sound.playClick();
              onSkip();
            }}
            className="hover:text-[var(--text-main)] underline"
          >
            Skip assessment
          </button>
        </div>

        <div className="p-5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-light)] space-y-4 shadow-2xs">
          <p className="font-serif text-sm leading-relaxed text-[var(--text-main)]">
            {currentQ.question}
          </p>

          <div className="space-y-2 pt-1">
            {currentQ.options.map((opt, i) => {
              const isSelected = selectedOption === i;
              const isCorrect = i === currentQ.correctIndex;

              let style = "bg-[var(--bg-subtle)] border-[var(--border-light)] text-[var(--text-main)]";
              if (isAnswerSubmitted) {
                if (isCorrect) style = "bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold";
                else if (isSelected && !isCorrect) style = "bg-rose-50 border-rose-500 text-rose-900 dark:bg-rose-950/40 dark:text-rose-300";
                else style = "opacity-50";
              } else if (isSelected) {
                style = "bg-[#2383E2]/10 border-[#2383E2] text-[#2383E2] font-semibold";
              }

              return (
                <button
                  key={i}
                  disabled={isAnswerSubmitted}
                  onClick={() => handleSelectOption(i)}
                  className={`w-full p-3 rounded-md border text-left text-xs transition-all flex items-center justify-between ${style}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded bg-[var(--bg-card)] border border-[var(--border-light)] flex items-center justify-center font-mono font-bold text-[10px]">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-xs font-medium leading-snug">{opt}</span>
                  </div>
                  {isAnswerSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  {isAnswerSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {isAnswerSubmitted && (
            <NotionCallout icon="💡" color="yellow" title="Explanation">
              <p className="font-serif text-xs leading-relaxed">
                {currentQ.explanation}
              </p>
            </NotionCallout>
          )}
        </div>

        <div>
          {!isAnswerSubmitted ? (
            <button
              disabled={selectedOption === null}
              onClick={handleSubmitAnswer}
              className="notion-btn notion-btn-primary py-3 px-6 w-full text-sm font-semibold"
            >
              Submit Answer
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="notion-btn notion-btn-primary py-3 px-6 w-full text-sm font-semibold flex items-center justify-center gap-2"
            >
              <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'View Calibration Report'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
