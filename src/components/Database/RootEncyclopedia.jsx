import React from 'react';
import NotionCover from '../Notion/NotionCover';
import NotionCallout from '../Notion/NotionCallout';
import NotionPropertyTag from '../Notion/NotionPropertyTag';
import { GRE_ROOTS_ENCYCLOPEDIA } from '../../data/greVocabulary';

export default function RootEncyclopedia() {
  const rootsList = GRE_ROOTS_ENCYCLOPEDIA || [
    {
      root: "LOQU / LOCU",
      origin: "Latin (loqui)",
      meaning: "To speak, talk",
      familyWords: [
        { word: "Loquacious", meaning: "Very talkative" },
        { word: "Circumlocution", meaning: "Indirect, roundabout speaking" },
        { word: "Grandiloquent", meaning: "Pompous, high-flown in speech" },
        { word: "Eloquent", meaning: "Fluent, persuasive expression" }
      ]
    },
    {
      root: "MAL / MALE",
      origin: "Latin (malus)",
      meaning: "Bad, evil, ill",
      familyWords: [
        { word: "Malevolent", meaning: "Wishing evil upon others" },
        { word: "Malign", meaning: "To speak evil of or slander" },
        { word: "Malfeasance", meaning: "Wrongdoing by an official" }
      ]
    },
    {
      root: "LUC / LUM / LUS",
      origin: "Latin (lux / lucere)",
      meaning: "Light, clarity, brightness",
      familyWords: [
        { word: "Pellucid", meaning: "Translucently clear" },
        { word: "Elucidate", meaning: "To shed light upon; clarify" },
        { word: "Lucid", meaning: "Expressed clearly; rational" }
      ]
    },
    {
      root: "ANIM",
      origin: "Latin (animus / anima)",
      meaning: "Mind, spirit, soul, courage",
      familyWords: [
        { word: "Pusillanimous", meaning: "Cowardly; of small spirit" },
        { word: "Magnanimous", meaning: "Great-spirited; generous" },
        { word: "Equanimity", meaning: "Calmness and composure of mind" }
      ]
    },
    {
      root: "SPEC / SPIC",
      origin: "Latin (specere)",
      meaning: "To look, see, observe",
      familyWords: [
        { word: "Perspicacious", meaning: "Having acute insight; seeing through" },
        { word: "Specious", meaning: "Deceptively plausible in appearance" },
        { word: "Circumspect", meaning: "Looking around cautiously; wary" }
      ]
    }
  ];

  return (
    <div className="w-full">
      <NotionCover 
        icon="🏛️" 
        title="Root Families Encyclopedia" 
        description="Master Latin and Greek root morphemes to rapidly decode unfamiliar GRE vocabulary during sentence completion."
        coverUrl="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80"
      />

      <div className="px-5 md:px-12 pb-16 space-y-6">
        <NotionCallout icon="💡" color="yellow" title="Morphological GRE Strategy">
          Over 60% of high-difficulty GRE words derive from Greek and Latin roots. Recognizing a single root unlocks comprehension for entire families of related cognate words.
        </NotionCallout>

        {/* Roots Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rootsList.map((item, idx) => (
            <div 
              key={idx}
              className="bg-[var(--bg-card)] border border-[var(--border-light)] rounded-lg p-4 space-y-3 shadow-2xs"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-light)] pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-base text-[var(--text-main)]">
                    {item.root}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] italic">
                    {item.origin}
                  </span>
                </div>
                <NotionPropertyTag label={item.meaning} color="blue" />
              </div>

              <div className="space-y-1.5 text-xs">
                <span className="font-mono text-[10px] text-[var(--text-subtle)] uppercase tracking-wider block">
                  Family Cognates
                </span>
                <div className="space-y-1">
                  {item.familyWords?.map((fw, fIdx) => (
                    <div key={fIdx} className="flex items-baseline justify-between py-0.5">
                      <span className="font-semibold text-[var(--text-main)] font-sans">
                        {fw.word}
                      </span>
                      <span className="text-[var(--text-muted)] font-serif text-[11px] text-right truncate max-w-[160px]">
                        {fw.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
