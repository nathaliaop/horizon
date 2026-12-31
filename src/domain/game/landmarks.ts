/** Real heights to pass on the way up. The fact is the whole "Did you know?" text, with `{place}` where the name goes. */
export interface Landmark { name: string; metres: number; fact: string }
export const LANDMARKS: readonly Landmark[] = [
  { name: 'Sugarloaf', metres: 396, fact: 'You have now climbed higher than {place}, a rock in Rio with a cable car that has gone up it since 1912.' },
  { name: 'Corcovado', metres: 710, fact: 'You have now climbed higher than {place}, the mountain above Rio where Christ the Redeemer has stood since 1931.' },
  { name: 'Pedra da Gávea', metres: 844, fact: 'You have now climbed higher than {place}, a mountain in Rio, and one of the largest single rocks by the sea anywhere.' },
  { name: 'Table Mountain', metres: 1085, fact: 'You have now climbed higher than {place}, a flat-topped mountain over Cape Town, in South Africa. People call the cloud that covers it the tablecloth.' },
  { name: 'Chapada Diamantina', metres: 2033, fact: 'You have now climbed higher than {place}, highlands in Bahia named after the diamonds people came to dig in the 1800s.' },
  { name: 'Machu Picchu', metres: 2430, fact: 'You have now climbed higher than {place}, a city the Incas built in Peru in the 1400s, with many stones fitted without any mortar.' },
  { name: 'Pico da Neblina', metres: 2995, fact: 'You have now climbed higher than {place}, the highest mountain in Brazil. It is in the Amazon, and its name means Peak of the Mist.' },
  { name: 'Fitz Roy', metres: 3405, fact: 'You have now climbed higher than {place}, a mountain in Patagonia named after the captain of the ship that carried Darwin.' },
  { name: 'Mount Fuji', metres: 3776, fact: 'You have now climbed higher than {place}, the highest mountain in Japan. It is a volcano, and it last erupted in 1707.' },
  { name: 'Matterhorn', metres: 4478, fact: 'You have now climbed higher than {place}, a mountain between Switzerland and Italy that was on the Toblerone box for decades.' },
  { name: 'Mont Blanc', metres: 4806, fact: 'You have now climbed higher than {place}, the highest mountain in the Alps. Two people first reached the top in 1786.' },
  { name: 'Kilimanjaro', metres: 5895, fact: 'You have now climbed higher than {place}, the highest mountain in Africa. It is a volcano in Tanzania, with ice on top, close to the equator.' },
  { name: 'Aconcagua', metres: 6961, fact: 'You have now climbed higher than {place}, a mountain in Argentina. No mountain outside Asia is higher.' },
  { name: 'K2', metres: 8611, fact: 'You have now climbed higher than {place}, the second highest mountain on Earth. Its name is only a note a surveyor made in 1856.' },
  { name: 'Everest', metres: 8849, fact: 'You have now climbed higher than {place}, the highest mountain on Earth. It still grows a little every year.' },
  { name: 'a cruising jet', metres: 11000, fact: 'You have now climbed higher than {place}, where the air outside the window is about 55 degrees below zero.' },
  { name: 'a weather balloon', metres: 16000, fact: 'You have now climbed higher than {place}, which gets bigger as it rises, because the air gets thinner, until it bursts.' },
  { name: 'the ozone layer', metres: 20000, fact: 'You have now climbed higher than {place}, the part of the air that stops most of the ultraviolet light that burns skin.' },
  { name: 'a skydive from space', metres: 39000, fact: 'You have now climbed higher than {place}, the jump Felix Baumgartner made in 2012, when he fell faster than sound.' },
  { name: 'the top of the stratosphere', metres: 50000, fact: 'You have now climbed higher than {place}, where it is warmer than lower down, because ozone takes in light from the sun.' },
  { name: 'the noctilucent clouds', metres: 80000, fact: 'You have now climbed higher than {place}, the highest clouds on Earth. They are made of ice, and they shine after sunset.' },
  { name: 'the edge of space', metres: 100000, fact: 'You have now climbed higher than {place}, also called the Kármán line. Many people agree that space starts here.' },
  { name: 'the International Space Station', metres: 400000, fact: 'You have now climbed higher than {place}, which goes around the Earth about every 90 minutes.' },
];
export const landmarkAbove = (metres: number): Landmark | null => LANDMARKS.find((l) => l.metres > metres) ?? null;
export const landmarkBelow = (metres: number): Landmark | null => LANDMARKS.findLast((l) => l.metres <= metres) ?? null;
