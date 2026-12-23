/**
 * ISL Gloss Converter
 * Ported from AccessibilityProject/app.py (NLP Gloss Converter).
 * Converts English sentences into Indian Sign Language (ISL) glosses
 * using OSV reordering, auxiliary verb dropping, verb lemmatization,
 * and negation / WH-word placement rules.
 */

const FILLERS = new Set([
  'uh', 'um', 'uh-huh', 'hmm', 'hm', 'ah', 'er', 'err',
  'like', 'you know', 'i mean', 'right', 'okay', 'ok',
  'so', 'basically', 'actually', 'literally',
]);

const DROP = new Set([
  'am', 'is', 'are', 'was', 'were', 'be',
  'the', 'a', 'an', 'do', 'does', 'did', 'to', 'very',
]);

const NEG = new Set([
  'not', 'never', 'no', "don't", "doesn't", "didn't", 'cannot', "can't",
]);

const WH = new Set([
  'what', 'where', 'when', 'why', 'who', 'which', 'how',
]);

const PRON = {
  i: 'I', me: 'I', my: 'MY', mine: 'MY',
  you: 'YOU', your: 'YOUR',
  he: 'HE', him: 'HE', his: 'HIS',
  she: 'SHE', her: 'HER',
  we: 'WE', us: 'WE', our: 'OUR',
  they: 'THEY', them: 'THEY', their: 'THEIR',
  it: 'IT', its: 'ITS',
};

const PRON_VALUES = new Set(Object.values(PRON));

const VERB = {
  going: 'GO', went: 'GO', goes: 'GO',
  coming: 'COME', came: 'COME', comes: 'COME',
  explaining: 'EXPLAIN', explained: 'EXPLAIN',
  understanding: 'UNDERSTAND', understood: 'UNDERSTAND',
  learning: 'LEARN', learned: 'LEARN',
  teaching: 'TEACH', taught: 'TEACH',
  looking: 'LOOK', looked: 'LOOK',
  talking: 'TALK', talked: 'TALK',
  saying: 'SAY', said: 'SAY',
  doing: 'DO', done: 'DO',
  having: 'HAVE', had: 'HAVE',
  using: 'USE', used: 'USE',
  called: 'CALL', calling: 'CALL',
  known: 'KNOW', knowing: 'KNOW',
  shown: 'SHOW', showing: 'SHOW',
  working: 'WORK', worked: 'WORK',
  running: 'RUN', ran: 'RUN',
  writing: 'WRITE', wrote: 'WRITE',
  reading: 'READ',
  helping: 'HELP', helped: 'HELP',
  starting: 'START', started: 'START',
  stopping: 'STOP', stopped: 'STOP',
};

const FILLER_REGEX = new RegExp(
  `\\b(${Array.from(FILLERS).map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b[,.]?\\s*`,
  'gi'
);

export function cleanTranscriptText(text) {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .trim()
    .replace(FILLER_REGEX, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/[.,;:!?]+$/, '')
    .trim();
}

function toToken(word) {
  if (DROP.has(word)) return null;
  if (NEG.has(word)) return 'NOT';
  if (PRON[word]) return PRON[word];
  if (VERB[word]) return VERB[word];
  return word.toUpperCase();
}

/**
 * Convert an English sentence to an ISL gloss string.
 * @param {string} text
 * @returns {string}
 */
export function convertToIslGloss(text) {
  if (!text) return '';
  const words = String(text)
    .toLowerCase()
    .replace(/[^\w\s']/g, '')
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean);

  if (words.length === 0) return '';

  const whWord = WH.has(words[0]) ? words[0].toUpperCase() : null;
  let notPending = false;
  let tokens = [];

  for (const w of words) {
    if (NEG.has(w)) {
      notPending = true;
      continue;
    }
    if (WH.has(w) && whWord) {
      continue;
    }
    const t = toToken(w);
    if (t) tokens.push(t);
  }

  // OSV reorder (skip for WH questions)
  if (!whWord && tokens.length >= 3 && PRON_VALUES.has(tokens[0])) {
    tokens = [...tokens.slice(2), tokens[0], tokens[1]];
  }

  if (notPending) tokens.push('NOT');
  if (whWord) tokens.push(whWord);

  return tokens.join(' ');
}


