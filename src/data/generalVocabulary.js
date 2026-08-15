const GENERAL_WORD_BANK = [
  ['vivid', 'adjective', 1, 'Producing powerful, clear images in the mind.', 'Her vivid account made the distant city feel close.'],
  ['fragile', 'adjective', 1, 'Easily broken, damaged, or harmed.', 'The fragile agreement required patient negotiation.'],
  ['scarce', 'adjective', 1, 'Insufficient for the demand; difficult to find.', 'Clean water became scarce during the drought.'],
  ['reluctant', 'adjective', 1, 'Unwilling and hesitant to do something.', 'He was reluctant to speak without more evidence.'],
  ['imitate', 'verb', 1, 'To copy the behavior, appearance, or sound of something.', 'Young musicians often imitate artists they admire.'],
  ['conclude', 'verb', 1, 'To reach a judgment or bring something to an end.', 'The researchers concluded that more testing was needed.'],
  ['ordinary', 'adjective', 1, 'With no special or distinctive features; normal.', 'An ordinary afternoon became unexpectedly memorable.'],
  ['vanish', 'verb', 1, 'To disappear suddenly or completely.', 'The mist began to vanish as the sun rose.'],
  ['concise', 'adjective', 2, 'Giving much information clearly in few words.', 'Her concise summary captured every essential point.'],
  ['diligent', 'adjective', 2, 'Showing careful and persistent effort.', 'Diligent practice gradually improved his fluency.'],
  ['ambiguous', 'adjective', 2, 'Open to more than one interpretation.', 'The ambiguous instruction confused the entire team.'],
  ['resilient', 'adjective', 2, 'Able to recover quickly from difficulty or damage.', 'The resilient community rebuilt after the storm.'],
  ['impartial', 'adjective', 2, 'Treating all sides fairly and without bias.', 'An impartial mediator listened to both arguments.'],
  ['obsolete', 'adjective', 2, 'No longer used because something newer has replaced it.', 'Digital records made the old filing system obsolete.'],
  ['coherent', 'adjective', 2, 'Logical, consistent, and easy to understand.', 'She presented a coherent explanation of the results.'],
  ['plausible', 'adjective', 2, 'Seeming reasonable or likely to be true.', 'His account was plausible but still needed verification.'],
  ['mitigate', 'verb', 3, 'To make something harmful or severe less serious.', 'Shade trees can mitigate extreme urban heat.'],
  ['pragmatic', 'adjective', 3, 'Dealing with problems in a practical, realistic way.', 'They chose a pragmatic solution that could be applied immediately.'],
  ['meticulous', 'adjective', 3, 'Showing extremely careful attention to detail.', 'Her meticulous notes made the experiment easy to reproduce.'],
  ['ubiquitous', 'adjective', 3, 'Present or found almost everywhere.', 'Smartphones have become ubiquitous in daily life.'],
  ['discern', 'verb', 3, 'To recognize or perceive something clearly.', 'It was difficult to discern a pattern in the noisy data.'],
  ['bolster', 'verb', 3, 'To support or strengthen something.', 'New evidence helped bolster the original argument.'],
  ['candid', 'adjective', 3, 'Truthful and straightforward in expression.', 'Her candid feedback revealed the project’s weaknesses.'],
  ['emulate', 'verb', 3, 'To try to equal or surpass someone by imitation.', 'The younger architect hoped to emulate her mentor’s discipline.'],
  ['equivocal', 'adjective', 4, 'Deliberately unclear or open to multiple interpretations.', 'The spokesperson gave an equivocal answer to the direct question.'],
  ['assiduous', 'adjective', 4, 'Showing great care, attention, and persistent effort.', 'His assiduous research uncovered a crucial detail.'],
  ['cogent', 'adjective', 4, 'Clear, logical, and convincing.', 'The proposal was supported by a cogent financial argument.'],
  ['ephemeral', 'adjective', 4, 'Lasting for a very short time.', 'Online attention can be intense but ephemeral.'],
  ['fastidious', 'adjective', 4, 'Very attentive to accuracy, detail, or cleanliness.', 'The fastidious editor checked every citation twice.'],
  ['judicious', 'adjective', 4, 'Showing sound judgment and careful thought.', 'A judicious use of color kept the interface readable.'],
  ['anomalous', 'adjective', 4, 'Different from what is normal or expected.', 'The anomalous reading prompted the team to recalibrate the sensor.'],
  ['taciturn', 'adjective', 4, 'Habitually saying very little.', 'The taciturn witness answered only when necessary.'],
  ['perspicacious', 'adjective', 5, 'Having a ready insight into complex matters.', 'Her perspicacious analysis anticipated the market shift.'],
  ['inchoate', 'adjective', 5, 'Only partly formed or developed.', 'The committee began with an inchoate plan and refined it over time.'],
  ['obdurate', 'adjective', 5, 'Stubbornly refusing to change an opinion or course of action.', 'The obdurate official rejected every proposed compromise.'],
  ['recondite', 'adjective', 5, 'Little known and difficult for most people to understand.', 'The lecture explored a recondite question in linguistic theory.'],
  ['trenchant', 'adjective', 5, 'Expressed with forceful clarity and sharp perception.', 'Her trenchant critique exposed the argument’s central flaw.'],
  ['mendacious', 'adjective', 5, 'Not telling the truth; habitually dishonest.', 'The report challenged the witness’s mendacious account.'],
  ['laconic', 'adjective', 5, 'Using very few words.', 'His laconic reply ended the discussion immediately.'],
  ['iconoclast', 'noun', 5, 'A person who challenges established beliefs or institutions.', 'The artist became known as an iconoclast who rejected convention.']
];

const ILLUSTRATIONS = ['sprout', 'flower', 'feather', 'balance', 'lightning'];

export const GENERAL_VOCABULARY = GENERAL_WORD_BANK.map(([word, partOfSpeech, difficultyTier, definition, example], index) => ({
  id: `general-${String(index + 1).padStart(3, '0')}`,
  word: word[0].toUpperCase() + word.slice(1),
  phonetic: `[${word}]`,
  partOfSpeech,
  difficultyTier,
  frequencyCount: 1,
  sources: ['Dictionary'],
  definition,
  tone: 'neutral',
  illustration: ILLUSTRATIONS[index % ILLUSTRATIONS.length],
  roots: {
    root: 'Dictionary entry',
    meaning: 'See the linked dictionary reference for etymology',
    relatedWords: []
  },
  examples: [
    { type: 'editorial', sentence: example },
    { type: 'academic', sentence: example }
  ],
  mnemonic: `Connect “${word}” with this idea: ${definition}`,
  nuanceNote: definition,
  dictionaryUrl: `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
}));

export const GENERAL_QUIZ_POOL = GENERAL_VOCABULARY.slice(8, 20).map((entry, index, entries) => {
  const distractors = [1, 3, 5]
    .map(offset => entries[(index + offset) % entries.length].word.toLowerCase());
  const answer = entry.word.toLowerCase();
  const insertionPoint = index % 4;
  const options = [...distractors];
  options.splice(insertionPoint, 0, answer);

  return {
    id: `general-quiz-${index + 1}`,
    targetWordId: entry.id,
    type: 'text-completion',
    tier: entry.difficultyTier,
    prompt: `Which word best matches this dictionary definition?\n\n“${entry.definition}”`,
    options,
    correctAnswer: answer,
    explanation: `${entry.word} means: ${entry.definition}`
  };
});

export const GENERAL_DIAGNOSTIC_BANK = GENERAL_VOCABULARY.map(entry => ({
  id: `diagnostic-${entry.id}`,
  wordId: entry.id,
  word: entry.word,
  partOfSpeech: entry.partOfSpeech,
  difficulty: entry.difficultyTier,
  fallbackDefinition: entry.definition,
  dictionaryUrl: entry.dictionaryUrl
}));
