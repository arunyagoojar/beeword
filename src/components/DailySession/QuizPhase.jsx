import React, { useState } from 'react';
import { ChevronLeft, CheckCircle2, XCircle, ArrowRight, Brain } from 'lucide-react';
import { GRE_QUIZ_POOL } from '../../data/greVocabulary';
import { sound } from '../../utils/soundEffects';

export default function QuizPhase({ 
  todayWordIds = [], 
  onFinishQuiz,
  onExit 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSingle, setSelectedSingle] = useState(null);
  const [selectedMultiple, setSelectedMultiple] = useState([]);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const questions = GRE_QUIZ_POOL.slice(0, 4);
  const currentQ = questions[currentIndex];
  const isMultiSelect = currentQ?.type === "sentence-equivalence";

  const handleSelect = (option) => {
    if (isAnswerSubmitted) return;
    sound.playClick();

    if (isMultiSelect) {
      if (selectedMultiple.includes(option)) {
        setSelectedMultiple(selectedMultiple.filter(o => o !== option));
      } else {
        if (selectedMultiple.length < 2) {
          setSelectedMultiple([...selectedMultiple, option]);
        }
      }
    } else {
      setSelectedSingle(option);
    }
  };

  const handleSubmit = () => {
    if (isAnswerSubmitted) return;

    let isCorrect = false;
    if (isMultiSelect) {
      if (selectedMultiple.length !== 2) return;
      const sortedSelected = [...selectedMultiple].sort();
      const sortedCorrect = [...(currentQ.correctAnswers || [])].sort();
      isCorrect = JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
    } else {
      if (!selectedSingle) return;
      isCorrect = selectedSingle.toLowerCase() === currentQ.correctAnswer.toLowerCase();
    }

    if (isCorrect) {
      sound.playCorrect();
    } else {
      sound.playIncorrect();
    }

    setIsAnswerSubmitted(true);
    setQuizScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setSelectedSingle(null);
      setSelectedMultiple([]);
      setIsAnswerSubmitted(false);
    } else {
      onFinishQuiz(quizScore);
    }
  };

  return (
    <div className="flex flex-col min-h-[82vh] justify-between space-y-4 animate-pop-in">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={() => {
            sound.playClick();
            if (onExit) onExit();
          }}
          className="p-2 rounded-full hover:bg-black/5 text-[#191919]"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="px-4 py-1.5 rounded-full bg-white/90 shadow-sm border border-[var(--border-light)] text-xs font-mono font-bold text-[#191919]">
          Q {currentIndex + 1}/{questions.length}
        </div>

        <div className="w-8" />
      </div>

      {/* Main Question Card Container */}
      <div className="bg-white rounded-[32px] p-5 shadow-sm border border-[var(--border-light)] space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#EAE3DA] text-[#191919]">
            {isMultiSelect ? "Select 2 Choices" : "Text Completion"}
          </span>
          <span className="text-[10px] font-mono text-[#736E67]">
            Tier {currentQ.tier} GRE
          </span>
        </div>

        <p className="text-sm font-serif font-medium text-[#191919] leading-relaxed whitespace-pre-line">
          {currentQ.prompt}
        </p>

        {/* Options */}
        <div className="space-y-2 pt-1">
          {currentQ.options.map((opt, idx) => {
            const isSelected = isMultiSelect 
              ? selectedMultiple.includes(opt) 
              : selectedSingle === opt;

            let isTargetCorrect = false;
            if (isMultiSelect) {
              isTargetCorrect = currentQ.correctAnswers?.includes(opt);
            } else {
              isTargetCorrect = opt.toLowerCase() === currentQ.correctAnswer?.toLowerCase();
            }

            let btnStyle = "bg-[#F4EFEA] text-[#191919] border border-transparent";
            if (isAnswerSubmitted) {
              if (isTargetCorrect) {
                btnStyle = "bg-[#98A753]/25 border-[#98A753] text-[#1E2606] font-bold";
              } else if (isSelected && !isTargetCorrect) {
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
                onClick={() => handleSelect(opt)}
                className={`w-full p-3.5 rounded-2xl text-left text-xs transition-all flex items-center justify-between ${btnStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                    isSelected && !isAnswerSubmitted ? 'bg-white/20 text-white' : 'bg-black/5 text-[#736E67]'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="capitalize text-sm font-semibold">{opt}</span>
                </div>
                {isAnswerSubmitted && isTargetCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-[#4E5A27]" />
                )}
                {isAnswerSubmitted && isSelected && !isTargetCorrect && (
                  <XCircle className="w-4 h-4 text-[#FF7B92]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Card */}
        {isAnswerSubmitted && (
          <div className="p-3 rounded-2xl bg-[#EAE3DA]/70 text-xs text-[#191919] animate-pop-in space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E66847] block font-mono">
              Rationale & Clue
            </span>
            <p className="leading-relaxed font-serif text-[11px]">
              {currentQ.explanation}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Button */}
      <div>
        {!isAnswerSubmitted ? (
          <button
            disabled={isMultiSelect ? selectedMultiple.length !== 2 : !selectedSingle}
            onClick={handleSubmit}
            className={`w-full btn-dark py-4 text-sm font-bold shadow-lg ${
              (isMultiSelect ? selectedMultiple.length !== 2 : !selectedSingle) ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            <span>{isMultiSelect ? 'Submit 2 choices' : 'Submit Answer'}</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="w-full btn-dark py-4 text-sm font-bold shadow-lg flex items-center justify-center gap-2"
          >
            <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'View Session Results'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
