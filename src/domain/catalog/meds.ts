import type { SkillId } from '../types';

export const EVERY_DAY: readonly number[] = [0, 1, 2, 3, 4, 5, 6];

type Brew = readonly [elixir: string, skill: SkillId];
/** What a name says about the med, in English and Portuguese. The first line that fits wins. */
const KNOWN: readonly (readonly [RegExp, ...Brew])[] = [
  [/magn[eé]s/, 'Moonstone Drops', 'perception'],
  [/melaton|sleep|sono|zolpid|valerian/, 'Nightfall Syrup', 'perception'],
  [/[oô]mega|fish oil|[oó]leo de peixe|\bdha\b/, 'Brain Fog Repellent', 'perception'],
  [/ashwag|teanin|theanin|ansie|anxi/, 'Calm Lake Tea', 'perception'],
  [/creatin/, 'Pocket Boulders', 'resilience'],
  [/ibuprof|dipiron|paracet|tylenol|naprox|advil|\bdor\b|pain/, 'Avalanche Hush', 'resilience'],
  [/whey|prote[ií]n/, 'Liquid Armor', 'survival'],
  [/hair|cabelo|minoxid|finaster|biotin|espironol|spironol|col[aá]gen|collagen|\bskin\b|\bpele\b|isotret|roacut/, 'Velvet Mane Drops', 'persuasion'],
  [/\bb ?12\b|complexo b|b complex|citoneurin|betrat|dexador/, 'Lightning Tonic', 'vigor'],
  [/\bd ?3?\b|vitamina d|vitamin d/, 'Bottled Sunrise', 'vigor'],
  [/ferro|\biron\b|ferrous/, 'Ember Filings', 'vigor'],
  [/levotirox|levothyrox|puran|euthyrox|tire[oó]id|thyroid/, 'Ember Keeper', 'vigor'],
  [/caf[ea][ií]n|pr[eé].?(treino|workout)/, 'Storm in a Flask', 'athletics'],
  [/venvanse|vyvanse|ritalin|concerta|bupropi|sertralin|escitalop|fluoxet|venlafax|adhd|tdah/, 'Steady Compass', 'discipline'],
  [/anticoncep|contracep|birth control|p[ií]lula/, 'Calendar Charm', 'discipline'],
  [/probi[oó]t|enzim|enzyme|fiber|fibra|psyll/, 'Quiet Swamp Brew', 'survival'],
  [/loratad|cetiriz|alerg|allerg|antihist|desloratad/, 'Pollen Ward', 'survival'],
  [/zinc|zinco|vitamin|multi/, 'Shieldmaker’s Dust', 'survival'],
];
const OTHERS: readonly Brew[] = [
  ['Lantern Oil', 'perception'], ['Goat-Track Cordial', 'acrobatics'], ['Traveller’s Draught', 'survival'], ['Second-Pocket Potion', 'discipline'],
  ['Edge-of-the-Map Tonic', 'vigor'], ['Cave Honey', 'resilience'], ['Old Rope Bitters', 'athletics'], ['Silver Tongue Mist', 'persuasion'],
];
export const ELIXIRS: readonly string[] = [...KNOWN.map((k) => k[1]), ...OTHERS.map((o) => o[0])];
/** The elixir and the skill a med gets from its name alone, always the same for the same name. */
export const brewOf = (name: string): { elixir: string; skill: SkillId } => {
  const low = name.toLowerCase().trim();
  const known = KNOWN.find(([like]) => like.test(low));
  const [elixir, skill] = known ? [known[1], known[2]] : OTHERS[[...low].reduce((n, c) => (n * 31 + (c.codePointAt(0) ?? 0)) % 9973, 7) % OTHERS.length]!;
  return { elixir, skill };
};
