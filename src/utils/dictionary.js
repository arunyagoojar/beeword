const dictionaryCache = new Map();

export async function getDictionaryDefinition(word, preferredPartOfSpeech, signal) {
  const cacheKey = `${word.toLowerCase()}:${preferredPartOfSpeech || ''}`;
  if (dictionaryCache.has(cacheKey)) return dictionaryCache.get(cacheKey);

  const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`, { signal });
  if (!response.ok) throw new Error(`Dictionary lookup failed with status ${response.status}`);

  const entries = await response.json();
  const meanings = entries.flatMap(entry => entry.meanings || []);
  const preferred = meanings.find(meaning => meaning.partOfSpeech === preferredPartOfSpeech) || meanings[0];
  const definition = preferred?.definitions?.[0]?.definition;

  if (!definition) throw new Error('No dictionary definition was returned');

  const result = {
    definition,
    partOfSpeech: preferred?.partOfSpeech || preferredPartOfSpeech,
    sourceUrl: entries[0]?.sourceUrls?.[0] || `https://dictionaryapi.dev/`
  };
  dictionaryCache.set(cacheKey, result);
  return result;
}
