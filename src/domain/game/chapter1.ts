import type { StoryEvent } from './story';

/** Patagonia. Every text is English here and translated in `pt-data.ts`. */
export const CHAPTER_1: readonly StoryEvent[] = [
  {
    id: 'first-night', title: 'The night before', art: 'refuge',
    teaser: 'Your first night in the hut. The bread is burning and everyone has a question for you.',
    text: [
      'The hut smells of soup and wet wool. Tom, who runs it, has burnt the bread and blames the mountain. Jack is checking the rope for the third time.',
      'Then they both look at you. It is what people ask here on the first night: why do you climb?',
    ],
    choices: [
      {
        id: 'truth', label: 'Tell them the truth', skill: 'persuasion', need: 7,
        win: { title: 'The good blanket', text: 'The room goes quiet. Then Tom fills your bowl again. “This one gets the good blanket,” he says. Jack pretends he has something in his eye.', bonds: { tom: 1, jack: 1 } },
        lose: { title: 'Four minutes about soup', text: 'You mean to say something deep and talk about soup for four minutes. Jack laughs so hard that he drops the rope in the bucket.', turn: 'Tomorrow you start with a wet rope.', bonds: { jack: 1 } },
      },
      {
        id: 'bread', label: 'Save the second loaf', skill: 'survival', need: 7,
        win: { title: 'Bread for everyone', text: 'It comes out golden. Tom is so happy that he shows you the photo of the first team that slept here. One face has been scratched out. “Old story,” he says, and puts it away.', bonds: { tom: 2 } },
        lose: { title: 'Socks in the snow', text: 'The second loaf burns too, and the smoke sends everyone outside in their socks. That is how you see it: a small light, high on the mountain, where nobody should be.', turn: 'You go to bed cold, and thinking about that light.', bonds: { tom: 1 } },
      },
      { id: 'knots', label: 'Check the knots with Jack', win: { title: 'One more knot', text: 'You tie, he unties, you tie again. “I climb better when someone talks,” he says. So you talk, until the fire is almost out.', bonds: { jack: 2 } } },
    ],
  },
  {
    id: 'map', title: 'One trail too many', art: 'map',
    teaser: 'Someone left a map at your camp. It shows a path that is on no other map.',
    echo: {
      'truth-win': 'You wake up warm, under the good blanket. There is a map on top of it.',
      'truth-lose': 'The rope is still dripping by the fire. Next to it there is a map, and it is dry.',
      'bread-win': 'Tom brings you bread. Under the plate there is a map. “That is not mine,” he says.',
      'bread-lose': 'You look for the light on the mountain. It is gone. At your door there is a map.',
      'knots-win': 'Someone tied a map to your backpack. It is a very good knot, and it is not Jack’s.',
    },
    keep: {
      Compass: 'Your compass points along the red line. North is the other way.',
      'Old photo': 'There are three small marks in the corner. The same three are on the back of your old photo.',
      Harmonica: 'Outside, the wind plays three notes. You know them. They are the first ones you learnt on your harmonica.',
      'Lucky sock': 'Your lucky sock was folded on top of it. You did not put it there.',
    },
    text: ['The paper is old, but the red line is fresh. In the corner there is one name: Daniel. Jack goes quiet. “He went missing up there, years ago.”'],
    choices: [
      {
        id: 'study', label: 'Study the map by the fire', skill: 'perception', need: 7,
        win: { title: 'A second drawing', text: 'With the fire behind it, the paper shows a second drawing: a door, deep under the ice, with three marks above it. You look up. The same marks are carved over the door of the hut.', bonds: { jack: 1 } },
        lose: { title: 'Too close to the fire', text: 'You lean in too far, and the corner with the scale catches fire. Now nobody can say if the red line is two hours long or two days.', turn: 'You will find out by walking.', bonds: {} },
      },
      {
        id: 'dawn', label: 'Follow the red line at dawn', skill: 'vigor', need: 8, art: 'fog',
        win: { title: 'Before the wind wakes up', text: 'You get to the end of the line while the valley still sleeps. There is a hut nobody uses, and in it a logbook. The last page is signed by Daniel. It is from last week.', bonds: { jack: 1 } },
        lose: { title: 'The fog closes in', text: 'The red line ends at a hut nobody uses. The kettle is still warm. When you turn around, your own footprints are gone.', turn: 'You lose the trail, and half a day finding the way back.', bonds: { jack: 1 } },
      },
      { id: 'ask', label: 'Ask Jack about Daniel', win: { title: 'The first knot', text: '“He taught me my first knot,” Jack says. “He used to talk about a door under the ice, and people laughed at him. I laughed too.” He folds the map with great care.', bonds: { jack: 2 } } },
    ],
  },
  {
    id: 'first-rope', title: 'Who goes first?', art: 'wall',
    teaser: 'The red line goes straight up a wall of ice. There is one rope, and it has two ends.',
    echo: {
      'study-win': 'At the foot of the wall, someone has cut three small marks into the ice. You know them by now.',
      'study-lose': 'It was not two hours. On the second day, the red line stops at a wall.',
      'dawn-win': 'The last line in the logbook was “up the blue wall”. Here it is.',
      'dawn-lose': 'This time you leave stones to mark the way. They take you to a wall.',
      'ask-win': 'Jack has hardly spoken since last night. At the foot of the wall he finally smiles.',
    },
    text: ['Forty metres of ice, blue as glass. Jack holds out both ends of the rope. “One leads, one follows. You choose.”'],
    choices: [
      {
        id: 'lead', label: 'Go first', skill: 'resilience', need: 8,
        win: { title: 'Top of the blue wall', text: 'Your arms burn, but they hold. At the top, your hand finds an iron ring in the ice, so old that it is almost part of it. Someone scratched a letter there: D.', bonds: { jack: 1 } },
        lose: { title: 'The ice lets go', text: 'A step breaks. You drop two metres before Jack and the rope stop you. You are fine, but your backpack opens and dinner falls all the way down. Far below, someone picks it up and waves.', turn: 'You have half the food, and you are not alone out here.', bonds: { jack: 1 } },
      },
      {
        id: 'ledge', label: 'Look for a way around', skill: 'acrobatics', need: 7,
        win: { title: 'As wide as a boot', text: 'The ledge is as wide as your boot, and you cross it like a hallway. From the other side you see smoke. Someone has already set up camp, right where you were going to sleep.', bonds: { jack: 1 } },
        lose: { title: 'The long way back', text: 'The ledge ends in thin air. You go all the way back and climb the wall at night, by the light of one lamp. Jack sings so you both stay awake. He sings very badly.', turn: 'You reach the top with no strength left.', bonds: { jack: 1 } },
      },
      { id: 'follow', label: 'Let Jack go first', win: { title: 'The other rope', text: 'He climbs as if the wall were a ladder. Halfway up he stops. “There is a rope here already,” he calls down. “And it is new.” He waits for you, so you can look at it together.', bonds: { jack: 2 } } },
    ],
  },
];
