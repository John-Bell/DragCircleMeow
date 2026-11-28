import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { words: popularWordsApi } = require('popular-english-words');

/**
 * Strictly US-only spellings excluded so every generated puzzle and bonus word
 * adheres cleanly to English (UK / en-GB) conventions.
 */
const US_ONLY_WORDS = new Set([
  'COLOR', 'COLORS', 'COLORED', 'COLORING',
  'CENTER', 'CENTERS', 'CENTERED',
  'HARBOR', 'HARBORS', 'HARBORED',
  'ARBOR', 'ARBORS',
  'FLAVOR', 'FLAVORS', 'FLAVORED',
  'HONOR', 'HONORS', 'HONORED',
  'FAVOR', 'FAVORS', 'FAVORED',
  'HUMOR', 'HUMORS', 'HUMORED',
  'LABOR', 'LABORS', 'LABORED',
  'ODOR', 'ODORS',
  'VAPOR', 'VAPORS',
  'VIGOR', 'VALOR', 'CLAMOR', 'PARLOR', 'PARLORS',
  'SAVOR', 'SAVORS', 'SAVORED',
  'RUMOR', 'RUMORS', 'RUMORED',
  'ARMOR', 'ARMORS', 'ARMORED',
  'GRAY', 'GRAYS', 'GRAYED',
  'THEATER', 'THEATERS',
  'METER', 'METERS',
  'LITER', 'LITERS',
  'FIBER', 'FIBERS',
  'LUSTER', 'MEAGER', 'SABER', 'SCEPTER', 'SPECTER', 'CALIBER', 'SOMBER',
  'DEFENSE', 'DEFENSES', 'OFFENSE', 'OFFENSES', 'PRETENSE',
  'LICENSE', 'LICENSES', 'LICENSED',
  'REALIZE', 'REALIZES', 'REALIZED',
  'ORGANIZE', 'ORGANIZES', 'ANALYZE', 'ANALYZES', 'ANALYZED',
  'PARALYZE', 'MINIMIZE', 'MAXIMIZE',
  'CATALOG', 'CATALOGS', 'DIALOG', 'DIALOGS',
  'TRAVELER', 'TRAVELED', 'MODELING', 'MODELED', 'CANCELED', 'JEWELRY',
  'WOOLEN', 'COZY', 'PAJAMA', 'PAJAMAS', 'PLOW', 'PLOWS', 'PLOWED',
  'MOLD', 'MOLDS', 'MOLDED', 'SMOLDER', 'SULFUR', 'ALUMINUM', 'MANEUVER',
  'AIRPLANE', 'MOM', 'MOMS', 'MOMMY', 'DARN', 'YALL', 'GONNA', 'WANNA',
  'GOTTA', 'KINDA', 'SORTA', 'AINT', 'DUNNO', 'LEMME', 'GIMME',
]);

/**
 * Curated profanity / non-relaxing terms excluded for a calm family-friendly game.
 */
const EXCLUDED_TERMS = new Set([
  'ASS', 'ASSES', 'DAMN', 'HELL', 'CRAP', 'PISS', 'SHIT', 'FUCK', 'CUNT',
  'DICK', 'COCK', 'SLUT', 'WHORE', 'BITCH', 'BASTARD', 'PORN', 'RAPE',
  'NAZI', 'SEXY', 'SEX', 'DRUG', 'DRUGS', 'METH', 'HEROIN', 'KILL', 'KILLS',
  'KILLED', 'MURDER', 'BLOOD', 'BLOODY', 'DEATH', 'DEAD', 'DIE', 'DIED',
  'DIES', 'GUN', 'GUNS', 'BOMB', 'BOMBS', 'WAR', 'WARS',
]);

/**
 * Canonical UK English (en-GB) vocabulary ensured present in the offline lexicon.
 */
const UK_ENRICHMENT_WORDS = [
  'CENTRE', 'CENTRES', 'CENTRED',
  'COLOUR', 'COLOURS', 'COLOURED',
  'HARBOUR', 'HARBOURS', 'ARBOUR', 'ARBOURS',
  'FLAVOUR', 'FLAVOURS', 'HONOUR', 'HONOURS',
  'FAVOUR', 'FAVOURS', 'HUMOUR', 'HUMOURS',
  'LABOUR', 'LABOURS', 'ODOUR', 'ODOURS',
  'VAPOUR', 'VAPOURS', 'VIGOUR', 'VALOUR',
  'PARLOUR', 'PARLOURS', 'SAVOUR', 'SAVOURS',
  'RUMOUR', 'RUMOURS', 'ARMOUR', 'CLAMOUR',
  'GREY', 'GREYS', 'THEATRE', 'THEATRES',
  'METRE', 'METRES', 'LITRE', 'LITRES',
  'FIBRE', 'FIBRES', 'TYRE', 'TYRES',
  'KERB', 'KERBS', 'PLOUGH', 'PLOUGHS',
  'CHEQUE', 'CHEQUES', 'DEFENCE', 'OFFENCE',
  'LICENCE', 'COSY', 'MOULD', 'MOULDS',
  'WOOLLEN', 'DRAUGHT', 'STOREY', 'STOREYS',
  'CAIRN', 'CAIRNS', 'TARN', 'TARNS',
  'LOCH', 'LOCHS', 'GLEN', 'GLENS',
  'FELL', 'FELLS', 'MOOR', 'MOORS',
  'HEATHER', 'BRAMBLE', 'THISTLE', 'BRACKEN',
  'AUTUMN', 'BISCUIT', 'BONNET', 'CARAVAN',
  'CHEMIST', 'FOOTPATH', 'HOLIDAY', 'JUMPER',
  'PAVEMENT', 'PETROL', 'RUBBISH', 'SPANNER',
  'TORCH', 'TROLLEY', 'GRANITE', 'GLACIER',
  'TIMBER', 'ALPINE', 'MEADOW', 'MEADOWS',
  'ORCHARD', 'LANTERN', 'SHELTER', 'WHISPER',
  'STREAM', 'STREAMS', 'VALLEY', 'VALLEYS',
  'SUMMIT', 'SUMMITS', 'PASTURE', 'PEBBLES',
  'WILLOW', 'WILLOWS', 'SKYLARK', 'SPARROW',
  'NETTLES', 'TERRACE', 'HARVEST', 'HORIZON',
  'WEATHER', 'WHISTLE', 'SUNRISE', 'EVENING',
  'MORNING', 'GARLAND', 'EMERALD', 'CRYSTAL',
  'RAINBOW', 'COMPASS', 'JOURNEY', 'PILGRIM',
  'SAILING', 'SCARLET', 'SEASONS', 'SHIMMER',
  'SPRINGS', 'SWALLOW', 'THUNDER', 'TREACLE',
  'TREMBLE', 'TRIUMPH', 'VOYAGER', 'WALNUTS',
  'WONDERS', 'REALISE', 'ORGANISE', 'ANALYSE',
];

function countLetters(word) {
  const counts = new Map();
  for (const ch of word) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  return counts;
}

function canForm(word, budget) {
  const used = new Map();
  for (const ch of word) {
    const next = (used.get(ch) ?? 0) + 1;
    if (next > (budget.get(ch) ?? 0)) return false;
    used.set(ch, next);
  }
  return true;
}

// Load lowercase-only dictionary entries from macOS /usr/share/dict/words to filter out proper nouns
const systemLowerWords = new Set();
if (fs.existsSync('/usr/share/dict/words')) {
  const rawDict = fs.readFileSync('/usr/share/dict/words', 'utf8');
  for (const line of rawDict.split(/\r?\n/)) {
    if (/^[a-z]{3,8}$/.test(line)) {
      systemLowerWords.add(line.toUpperCase());
    }
  }
}

const rawPopular = popularWordsApi.getMostPopular(12000);
const wordSet = new Set();

for (const raw of rawPopular) {
  if (!/^[a-z]{3,8}$/.test(raw)) continue;
  const upper = raw.toUpperCase();
  if (US_ONLY_WORDS.has(upper) || EXCLUDED_TERMS.has(upper)) continue;
  // Require word to exist as a genuine lowercase common word (filters abbreviations/names)
  if (systemLowerWords.size > 0 && !systemLowerWords.has(upper)) continue;
  wordSet.add(upper);
}

for (const ukWord of UK_ENRICHMENT_WORDS) {
  if (/^[A-Z]{3,8}$/.test(ukWord) && !US_ONLY_WORDS.has(ukWord)) {
    wordSet.add(ukWord);
  }
}

const words = Array.from(wordSet).sort();

// Select high-yield 6-, 7-, and 8-letter root words with rich sub-anagrams
const roots6 = [];
const roots7 = [];
const roots8 = [];

for (const candidate of words) {
  if (candidate.length < 6 || candidate.length > 8) continue;
  // Avoid roots with 3+ identical letters (repetitive wheel) or awkward plural-only endings when short
  const freq = countLetters(candidate);
  let maxFreq = 0;
  for (const v of freq.values()) {
    if (v > maxFreq) maxFreq = v;
  }
  if (maxFreq > 2) continue;

  let subCount = 0;
  let longSubCount = 0;
  for (const w of words) {
    if (w.length < 3 || w.length > candidate.length) continue;
    if (canForm(w, freq)) {
      subCount += 1;
      if (w.length >= 4) longSubCount += 1;
    }
  }

  if (candidate.length === 6 && subCount >= 14 && longSubCount >= 6) {
    roots6.push(candidate);
  } else if (candidate.length === 7 && subCount >= 22 && longSubCount >= 10) {
    roots7.push(candidate);
  } else if (candidate.length === 8 && subCount >= 32 && longSubCount >= 14) {
    roots8.push(candidate);
  }
}

const output = {
  locale: 'en-GB',
  words,
  roots6,
  roots7,
  roots8,
};

const outPath = path.resolve(process.cwd(), 'src/data/ukLexicon.json');
fs.writeFileSync(outPath, JSON.stringify(output));
console.log(
  `Built en-GB lexicon at ${outPath}: ${words.length} words | roots6=${roots6.length}, roots7=${roots7.length}, roots8=${roots8.length}`,
);
