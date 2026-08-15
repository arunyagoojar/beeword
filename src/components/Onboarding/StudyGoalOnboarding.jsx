import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenText, Check, Clock3, GraduationCap, Sparkles, Target } from 'lucide-react';
import { sound } from '../../utils/soundEffects';
import { runViewTransition } from '../../utils/uiTransitions';

const STUDY_GOALS = [
  { id: 'gre', eyebrow: 'Exam focused', title: 'I am preparing for the GRE', description: 'Follow a high-yield path with diagnostics, text completion, and sentence equivalence.', icon: GraduationCap, benefits: ['Placement diagnostic', 'GRE-style practice', 'High-yield vocabulary'] },
  { id: 'general', eyebrow: 'Everyday growth', title: 'I want to expand my vocabulary', description: 'Build a broader, more expressive personal vocabulary without an exam-first experience.', icon: BookOpenText, benefits: ['40-word adaptive placement', 'Context-first learning', 'Personal word collection'] }
];

const STEP_COPY = [
  ['Your learning path', 'What are you learning for?'],
  ['Your daily rhythm', 'How much time feels realistic?']
];

export default function StudyGoalOnboarding({ onSelectGoal }) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(null);
  const [minutes, setMinutes] = useState(15);

  const goNext = () => { sound.playClick(); runViewTransition(() => setStep(value => Math.min(1, value + 1))); };
  const goBack = () => { sound.playClick(); runViewTransition(() => setStep(value => Math.max(0, value - 1))); };

  return (
    <section className={`onboarding-shell onboarding-step-${step} animate-pop-in`} aria-labelledby="onboarding-title">
      <div className="onboarding-progress" aria-label={`Onboarding step ${step + 1} of 2`}>
        {[0, 1].map(index => <span key={index} className={index <= step ? 'onboarding-progress-active' : ''} />)}
      </div>

      <div className="onboarding-hero">
        <div className="onboarding-mark" aria-hidden="true"><img src="/beeword.svg" alt="" className="h-10 w-10" /></div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-yellow)] px-3 py-1 text-xs font-bold text-[var(--accent-yellow-text)]">
          <Sparkles className="h-3.5 w-3.5" /> {STEP_COPY[step][0]}
        </div>
        <h1 id="onboarding-title" className="font-serif text-3xl font-bold tracking-tight sm:text-5xl">{STEP_COPY[step][1]}</h1>
      </div>

      {step === 0 && (
        <div className="onboarding-goal-grid grid gap-4 md:grid-cols-2">
          {STUDY_GOALS.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} type="button" onClick={() => { setGoal(item.id); goNext(); }} className="study-goal-card group">
                <div className="flex items-start justify-between gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-yellow)] text-[var(--accent-yellow-text)]"><Icon className="h-6 w-6" /></div><ArrowRight className="h-5 w-5 text-[var(--text-muted)]" /></div>
                <div className="space-y-2"><span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">{item.eyebrow}</span><h2 className="font-serif text-2xl font-bold leading-tight">{item.title}</h2><p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.description}</p></div>
                <div className="study-goal-benefits space-y-2 border-t border-[var(--border-color)] pt-4">{item.benefits.map(benefit => <span key={benefit} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]"><Target className="h-3.5 w-3.5 text-emerald-600" />{benefit}</span>)}</div>
              </button>
            );
          })}
        </div>
      )}

      {step === 1 && (
        <div className="onboarding-pace-grid mx-auto grid w-full max-w-2xl grid-cols-3 gap-2 sm:gap-3">
          {[10, 15, 20].map(value => <button key={value} type="button" onClick={() => setMinutes(value)} className={`notion-card min-h-28 p-3 text-center sm:min-h-36 sm:p-5 ${minutes === value ? 'onboarding-choice-active' : ''}`}><Clock3 className="mx-auto mb-2 h-5 w-5" /><strong className="font-serif text-2xl sm:text-3xl">{value}</strong><span className="mt-1 block whitespace-nowrap text-[10px] font-semibold text-[var(--text-secondary)] sm:text-xs">min / day</span>{minutes === value && <Check className="mx-auto mt-2 h-4 w-4 sm:mt-3" />}</button>)}
        </div>
      )}

      {step > 0 && (
        <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3">
          <button type="button" onClick={goBack} className="notion-pill-btn notion-pill-btn-outline min-w-28 text-xs"><ArrowLeft className="h-4 w-4" /> Back</button>
          <button type="button" onClick={() => onSelectGoal(goal, minutes)} className="notion-pill-btn min-w-36 text-xs">Enter beeword <ArrowRight className="h-4 w-4" /></button>
        </div>
      )}
    </section>
  );
}
