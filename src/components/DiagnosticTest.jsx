import React, { useState } from 'react';
import { DIAGNOSTIC_QUESTION_POOL, GRE_VOCABULARY } from '../data/greVocabulary';
import { sound } from '../utils/soundEffects';
import { calculateNextSRSState, SRS_GRADES } from '../utils/srsEngine';
import WordIllustration from './WordIllustration';
import { CheckCircle2, XCircle, ArrowRight, Award, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function DiagnosticTest({ onComplete, onSkip }) {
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

  const computeDiagnosticResults = () => {
    const total = answers.length || 1;
    const correctCount = answers.filter(a => a.isCorrect).length;
    const accuracyPct = Math.round((correctCount / total) * 100);
    const estimatedScore = 130 + Math.round((accuracyPct / 100) * 40);
    const percentile = Math.min(99, Math.max(20, Math.round(accuracyPct * 0.95)));

    return { total, correctCount, accuracyPct, estimatedScore, percentile };
  };

  const handleApplyCalibration = () => {
    sound.playClick();
    const results = computeDiagnosticResults();
    const initialProgressMap = {};
    answers.forEach(a => {
      if (a.isCorrect) {
        initialProgressMap[a.wordId] = calculateNextSRSState(null, SRS_GRADES.GOOD);
      }
    });

    onComplete({ results, calibratedProgressMap: initialProgressMap });
  };

  if (isFinished) {
    const res = computeDiagnosticResults();
    return (
      <div className="px-5 py-4 flex flex-col items-center text-center space-y-6 animate-pop-in text-[#191919]">
        <div className="w-16 h-16 rounded-full bg-[#98A753]/20 flex items-center justify-center">
          <WordIllustration type="sprout" className="w-10 h-10" strokeColor="#4E5A27" />
        </div>

        <div>
          <h2 className="text-4xl font-black font-display tracking-tight text-[#191919]">
            {res.accuracyPct}%
          </h2>
          <span className="text-xl font-extrabold font-display block mt-1">
            Calibration Complete!
          </span>
          <p className="text-xs text-[#736E67] mt-1 max-w-xs mx-auto">
            Your GRE vocabulary readiness is estimated at <strong>{res.estimatedScore}/170</strong> (~{res.percentile}th percentile).
          </p>
        </div>

        {/* Breakdown Card */}
        <div className="w-full bg-white rounded-[32px] p-5 shadow-sm border border-[var(--border-light)] text-left space-y-3">
          <h4 className="text-xs font-mono font-bold text-[#736E67] uppercase tracking-wider">
            Your Personalized Retention Path
          </h4>
          <p className="text-xs font-serif text-[#191919] leading-relaxed">
            Words you already know are calibrated for late-stage maintenance. Your daily 10–20 min sessions will focus directly on high-yield target words.
          </p>
        </div>

        <button
          onClick={handleApplyCalibration}
          className="w-full btn-dark py-4 text-base font-extrabold shadow-lg"
        >
          <span>Launch My Daily Path</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="px-5 py-3 flex flex-col min-h-[85vh] justify-between animate-pop-in text-[#191919]">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-mono font-bold text-[#E66847]">
            Diagnostic Calibration
          </span>
          <button
            onClick={() => {
              sound.playClick();
              onSkip();
            }}
            className="text-xs font-semibold text-[#736E67] hover:text-[#191919]"
          >
            Skip
          </button>
        </div>

        {/* Question Counter Pill */}
        <div className="flex items-center gap-2 mb-4">
          <div className="px-3 py-1 rounded-full bg-white text-xs font-mono font-bold border border-[var(--border-light)] shadow-sm">
            {currentIndex + 1}/{questions.length}
          </div>
          <span className="text-xs font-bold text-[#191919]">
            Target: <strong>{currentQ.targetWord}</strong>
          </span>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-[32px] p-5 shadow-sm border border-[var(--border-light)] mb-4">
          <p className="text-sm font-serif font-medium text-[#191919] leading-relaxed">
            {currentQ.question}
          </p>
        </div>

        {/* Options */}
        <div className="space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === currentQ.correctIndex;

            let btnStyle = "bg-[#F4EFEA] text-[#191919] border border-transparent";
            if (isAnswerSubmitted) {
              if (isCorrect) {
                btnStyle = "bg-[#98A753]/25 border-[#98A753] text-[#1E2606] font-bold";
              } else if (isSelected) {
                btnStyle = "bg-[#FF7B92]/25 border-[#FF7B92] text-[#3D040E]";
              } else {
                btnStyle = "bg-[#F4EFEA]/50 text-[#736E67] opacity-60";
              }
            } else if (isSelected) {
              btnStyle = "bg-[#1C1C1C] text-white font-bold shadow-md";
            }

            return (
              <button
                key={idx}
                disabled={isAnswerSubmitted}
                onClick={() => handleSelectOption(idx)}
                className={`w-full p-3.5 rounded-2xl text-left text-xs transition-all flex items-center justify-between ${btnStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                    isSelected && !isAnswerSubmitted ? 'bg-white/20 text-white' : 'bg-black/5 text-[#736E67]'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-snug font-semibold">{opt}</span>
                </div>
                {isAnswerSubmitted && isCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-[#4E5A27]" />
                )}
                {isAnswerSubmitted && isSelected && !isCorrect && (
                  <XCircle className="w-4 h-4 text-[#FF7B92]" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswerSubmitted && (
          <div className="mt-3 p-3.5 rounded-2xl bg-[#EAE3DA]/70 text-xs text-[#191919] animate-pop-in">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E66847] block font-mono mb-0.5">
              Explanation
            </span>
            <p className="leading-relaxed font-serif text-[11px]">
              {currentQ.explanation}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Button */}
      <div className="pt-3">
        {!isAnswerSubmitted ? (
          <button
            disabled={selectedOption === null}
            onClick={handleSubmitAnswer}
            className={`w-full btn-dark py-4 text-sm font-bold shadow-lg ${
              selectedOption === null ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            <span>Submit Answer</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="w-full btn-dark py-4 text-sm font-bold shadow-lg flex items-center justify-center gap-2"
          >
            <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'View Placement Results'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
