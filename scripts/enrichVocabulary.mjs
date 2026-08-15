import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { GRE_VOCABULARY } from '../src/data/greVocabulary.js';
import { GENERAL_VOCABULARY } from '../src/data/generalVocabulary.js';

const CACHE_DIRECTORY = new URL('../.cache/', import.meta.url);
const CHECKPOINT_PATH = new URL('../.cache/dictionaryMeanings.checkpoint.json', import.meta.url);
const SIMPLE_CACHE_PATH = new URL('../.cache/simplewiktionary.jsonl.gz', import.meta.url);
const SIMPLE_OUTPUT_PATH = new URL('../src/data/dictionarySimpleMeanings.json', import.meta.url);
const SHARD_DIRECTORY = new URL('../public/data/dictionary/', import.meta.url);
const SIMPLE_DATA_URL = 'https://kaikki.org/simplewiktionary/raw-wiktextract-data.jsonl.gz';
const DICTIONARY_ENDPOINT = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
const DATAMUSE_ENDPOINT = 'https://api.datamuse.com/words';
const CONCURRENCY = 6;

async function loadExistingOutput() {
  try {
    return JSON.parse(await readFile(CHECKPOINT_PATH, 'utf8'));
  } catch {
    return {};
  }
}

async function writeRuntimeFiles(output) {
  await mkdir(SHARD_DIRECTORY, { recursive: true });
  const shards = {};
  const simpleMeanings = {};

  for (const [id, entry] of Object.entries(output)) {
    const letter = entry.word?.[0]?.toLowerCase().match(/[a-z]/)?.[0] || 'other';
    if (!shards[letter]) shards[letter] = {};
    shards[letter][id] = entry;
    simpleMeanings[id] = entry.simpleMeaning;
  }

  await Promise.all(Object.entries(shards).map(([letter, entries]) =>
    writeFile(new URL(`${letter}.json`, SHARD_DIRECTORY), `${JSON.stringify(entries)}\n`)
  ));
  await writeFile(SIMPLE_OUTPUT_PATH, `${JSON.stringify(simpleMeanings, null, 2)}\n`);
}

async function downloadSimpleDictionary() {
  await mkdir(CACHE_DIRECTORY, { recursive: true });

  try {
    return await readFile(SIMPLE_CACHE_PATH);
  } catch {
    const response = await fetch(SIMPLE_DATA_URL);
    if (!response.ok) throw new Error(`Simple dictionary download failed: ${response.status}`);
    const compressed = Buffer.from(await response.arrayBuffer());
    await writeFile(SIMPLE_CACHE_PATH, compressed);
    return compressed;
  }
}

function buildSimpleMeaningIndex(compressedData) {
  const index = new Map();
  const lines = gunzipSync(compressedData).toString('utf8').split('\n');

  for (const line of lines) {
    if (!line.trim()) continue;

    try {
      const entry = JSON.parse(line);
      if (entry.lang_code !== 'en' || !entry.word) continue;
      const glosses = (entry.senses || []).flatMap(sense => sense.glosses || []).filter(Boolean);
      if (!glosses.length) continue;

      const key = entry.word.toLowerCase();
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(...glosses);
    } catch {
      // Skip malformed dictionary lines while keeping the rest of the dataset usable.
    }
  }

  return index;
}

async function fetchWithTimeout(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchCompleteMeanings(word) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetchWithTimeout(`${DICTIONARY_ENDPOINT}${encodeURIComponent(word.toLowerCase())}`);
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`status ${response.status}`);

      const entries = await response.json();
      const meanings = entries.flatMap(entry => entry.meanings || []).map(meaning => ({
        partOfSpeech: meaning.partOfSpeech || null,
        definitions: (meaning.definitions || []).map(item => item.definition).filter(Boolean),
        synonyms: [...new Set(meaning.synonyms || [])].slice(0, 12),
        antonyms: [...new Set(meaning.antonyms || [])].slice(0, 12)
      })).filter(meaning => meaning.definitions.length);

      return {
        phonetic: entries.find(entry => entry.phonetic)?.phonetic || null,
        meanings,
        sourceUrls: [...new Set(entries.flatMap(entry => entry.sourceUrls || []))],
        license: entries.find(entry => entry.license)?.license || null
      };
    } catch (error) {
      if (attempt === 3) return { error: error.message };
      await new Promise(resolve => setTimeout(resolve, attempt * 400));
    }
  }
  return null;
}

async function fetchAdditionalMeanings(word) {
  try {
    const url = `${DATAMUSE_ENDPOINT}?sp=${encodeURIComponent(word.toLowerCase())}&qe=sp&md=d&max=10`;
    const response = await fetchWithTimeout(url);
    if (!response.ok) throw new Error(`status ${response.status}`);
    const results = await response.json();
    const exact = results.find(result => result.word?.toLowerCase() === word.toLowerCase());

    return (exact?.defs || []).map(definition => {
      const [partCode, ...textParts] = definition.split('\t');
      const partNames = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', u: null };
      return {
        partOfSpeech: partNames[partCode] ?? partCode ?? null,
        definition: textParts.join('\t').trim()
      };
    }).filter(item => item.definition);
  } catch (error) {
    return { error: error.message, definitions: [] };
  }
}

function mergeMeaningGroups(primaryGroups, additionalDefinitions) {
  const groups = (primaryGroups || []).map(group => ({ ...group, definitions: [...group.definitions] }));
  const known = new Set(groups.flatMap(group => group.definitions).map(definition => definition.toLowerCase()));

  for (const item of additionalDefinitions || []) {
    if (known.has(item.definition.toLowerCase())) continue;
    let group = groups.find(candidate => candidate.partOfSpeech === item.partOfSpeech);
    if (!group) {
      group = { partOfSpeech: item.partOfSpeech, definitions: [], synonyms: [], antonyms: [], source: 'Datamuse' };
      groups.push(group);
    }
    group.definitions.push(item.definition);
    known.add(item.definition.toLowerCase());
  }

  return groups;
}

async function mapWithConcurrency(items, worker, concurrency) {
  let cursor = 0;

  async function runWorker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await worker(items[index], index);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, runWorker));
}

async function main() {
  const existing = await loadExistingOutput();
  const compressedSimpleDictionary = await downloadSimpleDictionary();
  const simpleMeanings = buildSimpleMeaningIndex(compressedSimpleDictionary);
  const vocabulary = [...GRE_VOCABULARY, ...GENERAL_VOCABULARY];
  const output = { ...existing };
  const pending = vocabulary.filter(entry => !output[entry.id]?.completed || !output[entry.id]?.datamuseCompleted);
  let completed = vocabulary.length - pending.length;

  await mapWithConcurrency(pending, async entry => {
    const existingEntry = output[entry.id];
    const complete = existingEntry?.completed
      ? {
          meanings: existingEntry.meanings,
          phonetic: existingEntry.phonetic,
          sourceUrls: existingEntry.sourceUrls,
          license: existingEntry.license
        }
      : await fetchCompleteMeanings(entry.word);
    const additionalResult = await fetchAdditionalMeanings(entry.word);
    const additionalDefinitions = Array.isArray(additionalResult) ? additionalResult : additionalResult.definitions;
    const simpleGlosses = simpleMeanings.get(entry.word.toLowerCase()) || [];

    output[entry.id] = {
      completed: true,
      datamuseCompleted: true,
      word: entry.word,
      defaultMeaning: entry.definition,
      simpleMeaning: simpleGlosses[0] || entry.definition,
      simpleMeanings: [...new Set(simpleGlosses)].slice(0, 6),
      meanings: mergeMeaningGroups(complete?.meanings || [], additionalDefinitions),
      phonetic: complete?.phonetic || entry.phonetic || null,
      sourceUrls: complete?.sourceUrls || [],
      license: complete?.license || null,
      simpleSourceUrl: `https://simple.wiktionary.org/wiki/${encodeURIComponent(entry.word.toLowerCase())}`,
      lookupError: complete?.error || null,
      datamuseLookupError: Array.isArray(additionalResult) ? null : additionalResult.error
    };

    completed += 1;
    if (completed % 50 === 0 || completed === vocabulary.length) {
      await writeFile(CHECKPOINT_PATH, `${JSON.stringify(output)}\n`);
      process.stdout.write(`Enriched ${completed}/${vocabulary.length} words\n`);
    }
  }, CONCURRENCY);

  await writeFile(CHECKPOINT_PATH, `${JSON.stringify(output)}\n`);
  await writeRuntimeFiles(output);

  const values = Object.values(output);
  const report = {
    total: vocabulary.length,
    enriched: values.filter(item => item.meanings?.length).length,
    simpleMeanings: values.filter(item => item.simpleMeanings?.length).length,
    lookupErrors: values.filter(item => item.lookupError).length
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
