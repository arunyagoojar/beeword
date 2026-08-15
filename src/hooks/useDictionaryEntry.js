import { useEffect, useState } from 'react';
import { getDictionaryDefinition } from '../utils/dictionary';

const shardCache = new Map();

async function loadDictionaryShard(letter) {
  if (shardCache.has(letter)) return shardCache.get(letter);

  const promise = fetch(`/data/dictionary/${letter}.json`)
    .then(response => {
      if (!response.ok) throw new Error(`Local dictionary shard unavailable: ${response.status}`);
      return response.json();
    });
  shardCache.set(letter, promise);
  return promise;
}

export function useDictionaryEntry(word) {
  const [entry, setEntry] = useState(null);

  useEffect(() => {
    if (!word?.id || !word?.word) {
      setEntry(null);
      return undefined;
    }

    let isActive = true;
    const letter = word.word[0].toLowerCase().match(/[a-z]/)?.[0] || 'other';

    loadDictionaryShard(letter)
      .then(shard => {
        if (isActive && shard[word.id]) setEntry(shard[word.id]);
      })
      .catch(async () => {
        try {
          const live = await getDictionaryDefinition(word.word, word.partOfSpeech);
          if (isActive) {
            setEntry({
              word: word.word,
              defaultMeaning: word.definition,
              simpleMeaning: word.simpleDefinition || word.definition,
              meanings: [{ partOfSpeech: live.partOfSpeech, definitions: [live.definition] }],
              sourceUrls: [live.sourceUrl]
            });
          }
        } catch {
          if (isActive) {
            setEntry({
              word: word.word,
              defaultMeaning: word.definition,
              simpleMeaning: word.simpleDefinition || word.definition,
              meanings: []
            });
          }
        }
      });

    return () => {
      isActive = false;
    };
  }, [word?.id, word?.word, word?.partOfSpeech, word?.definition, word?.simpleDefinition]);

  return entry || {
    word: word?.word,
    defaultMeaning: word?.definition,
    simpleMeaning: word?.simpleDefinition || word?.definition,
    meanings: []
  };
}
