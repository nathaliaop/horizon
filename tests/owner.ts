/** An invented owner, for the tests. */
export const MINE = {
  // Guests read names of their own language. The owner reads the same ones in both.
  names: {
    Jack: 'Oliver', Tom: 'Edgar', Emma: 'Nora', Anna: 'Vera', Ryan: 'Hugo', Daniel: 'Simon',
    Lucas: 'Oliver', Marcos: 'Edgar', Júlia: 'Nora', Ana: 'Vera', João: 'Hugo', Bruno: 'Simon',
    // The last stop of the last map, where the owner's race is.
    'Lagoa Santa': 'Old Harbour',
  },
  race: 'Harbour Run',
  care: { morning: 'Tea · Stretch', evening: 'Long bath' },
  why: {
    title: 'Why walk this way',
    lead: 'It gets you to the top, and home again.',
    parts: [
      { icon: 'heart', name: 'You go at your own speed', text: 'At {n} kg the pack feels light.' },
      { icon: 'sun', name: 'You see more of the road', text: 'Slow days count too.' },
    ],
    tip: { name: 'Raining today?', text: 'Put your boots on. That is all for now.' },
  },
  words: {
    'Why walk this way': 'Por que andar assim',
    'It gets you to the top, and home again.': 'Leva você ao topo, e de volta para casa.',
    'You go at your own speed': 'Você vai no seu ritmo',
    'At {n} kg the pack feels light.': 'Com {n} kg a mochila parece leve.',
    'You see more of the road': 'Você vê mais da estrada',
    'Slow days count too.': 'Dia devagar também conta.',
    'Raining today?': 'Chovendo hoje?',
    'Put your boots on. That is all for now.': 'Calce as botas. Por agora é só isso.',
    'Tea · Stretch': 'Chá · Alongamento',
    'Long bath': 'Banho demorado',
  },
};
