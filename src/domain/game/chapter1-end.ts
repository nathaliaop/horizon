import type { StoryEvent } from './story';

/** The rest of Patagonia: the cat, everyone who joins the rope, the door under the ice and the top of Fitz Roy. */
export const CHAPTER_1_END: readonly StoryEvent[] = [
  {
    id: 'stowaway', title: 'Something in your backpack', art: 'cat',
    teaser: 'Your backpack is moving. You are quite sure that it should not be.',
    echo: {
      'lead-win': 'You are still thinking about the letter in the ice when your backpack sneezes.',
      'lead-lose': 'Half the food fell off the wall. The other half is now making a strange noise inside your backpack.',
      'ledge-win': 'You stop before the smoke, just to be careful. That is when your backpack sneezes.',
      'ledge-lose': 'You sleep like a stone at the top. In the morning, something is purring next to your ear.',
      'follow-win': 'Jack is still looking at the new rope when your backpack sneezes.',
    },
    text: ['Two ears come out, then two very calm eyes. It is the grey cat from the hut. It has eaten the cheese, all of it, and it does not look sorry.', '“We cannot take a cat up a mountain,” says Jack, already making room in his jacket.'],
    choices: [
      {
        id: 'follow-cat', label: 'See what it is looking at', skill: 'perception', need: 7,
        win: { title: 'The cat knows the way', text: 'It stares at one spot in the snow until you dig there. Under it there is a tin box with a candle, dry matches and three marks on the lid. The cat has clearly been here before.', bonds: { jack: 1 } },
        lose: { title: 'Forty minutes', text: 'You follow the look with great care for forty minutes. The cat was watching a leaf. Then it was watching you.', turn: 'You lose the best hours of the day, and the cat has won.', bonds: { jack: 1 } },
      },
      {
        id: 'lunch', label: 'Make lunch without the cheese', skill: 'survival', need: 7,
        win: { title: 'The soup of the mountain', text: 'Snow, two carrots and a lot of hope. It is the best soup of your life. The cat agrees, so that is its name now: Soup.', bonds: { jack: 2 } },
        lose: { title: 'Boots for lunch', text: 'It tastes like boots. Jack asks for more, to be kind, and has to lie down. The cat smells it and leaves. You call it Soup, so that you never forget.', turn: 'You climb on an empty stomach.', bonds: { jack: 1 } },
      },
      { id: 'lap', label: 'Let it sleep on you', win: { title: 'Nobody moves', text: 'It falls asleep on your chest and none of you dares to move. Jack tells you, very quietly, about every cat he has ever had. There were eleven.', bonds: { jack: 2 } } },
    ],
  },
  {
    id: 'next-camp', title: 'Someone was here first', art: 'camp',
    teaser: 'There is already a tent at the next camp, and somebody is eating your dinner.',
    echo: {
      'follow-cat-win': 'The candle from the tin box burns all evening. Something ahead is burning too: a campfire.',
      'follow-cat-lose': 'You arrive late, after dark. The cat arrives first, and somebody says hello to it.',
      'lunch-win': 'Soup walks ahead with its tail up. It stops at a tent that is not yours.',
      'lunch-lose': 'You are so hungry that you smell the stew long before you see the tent.',
      'lap-win': 'You wake up with fur in your mouth, and climb in a very good mood until you see the tent.',
    },
    text: ['“You two are slow,” says a woman with black hair and a straight fringe. Her name is Emma, and she has been one day ahead of you since the wall. The new rope was hers. So is the plan: she wants to find the door first.'],
    choices: [
      {
        id: 'race', label: 'Race her to the ridge', skill: 'athletics', need: 7,
        win: { title: 'By one boot', text: 'You win by exactly one boot. Emma lies in the snow, laughing. “Fine. I will walk with you, so I can win next time.”', bonds: { emma: 2 } },
        lose: { title: 'She even had tea', text: 'When you get there, she has made tea. For you too. “I like you,” she says. “You are terrible at this and you came anyway.”', turn: 'You owe her a dinner, and your legs are gone.', bonds: { emma: 1 } },
      },
      {
        id: 'team', label: 'Ask her to join you', skill: 'persuasion', need: 8,
        win: { title: 'Three on the rope', text: '“I climb alone,” she says. Then the cat gets into her tent, and she looks at it for a long time. “I climb alone from Monday.”', bonds: { emma: 2, jack: 1 } },
        lose: { title: 'A very long speech', text: 'You speak about friendship for so long that the fire goes out. She agrees, on one condition: that you stop.', turn: 'Now it is cold, and nobody can find the matches.', bonds: { emma: 1 } },
      },
      { id: 'stew', label: 'Sit down and eat with her', win: { title: 'The recipe', text: 'It is a very good stew. The recipe came from her grandmother, who once climbed here and came back with a story about a warm light in the ice. Nobody believed her. Emma did.', bonds: { emma: 2 } } },
    ],
  },
  {
    id: 'under-ice', title: 'A door under the ice', art: 'tale',
    teaser: 'A stranger knows the three marks, and wants something in return for the story.',
    echo: {
      'race-win': 'Emma counts every step out loud. She has decided that everything is a race now.',
      'race-lose': 'You cook the dinner you owe. The smell brings a visitor.',
      'team-win': 'It is Monday, and Emma is still here. Nobody says anything about it.',
      'team-lose': 'Without matches you follow the only light you can see. It is a lantern, and someone is holding it.',
      'stew-win': 'Emma tells her grandmother’s story one more time. “She was right about the light,” says a voice in the dark.',
    },
    text: ['She is called Anna, and she collects the old stories of this valley. She draws three marks in the snow: a peak, a wave and a flame. “It is not a treasure,” she says. “It is a promise. The first team built something under the ice. Six went up. The book says that five came down. I am coming with you.”'],
    choices: [
      {
        id: 'patience', label: 'Listen until the very end', skill: 'discipline', need: 7,
        win: { title: 'The sixth name', text: 'It takes three hours, and you do not look away once. So she tells you the part she never tells: the sixth name was not lost. It was scratched out by the person it belonged to. Daniel.', bonds: { anna: 2 } },
        lose: { title: 'You blink, slowly', text: 'You close your eyes for one second. When you open them, it is morning, and there is a blanket on you. Anna is finishing the story for the cat, who listened to everything.', turn: 'Only the cat knows how it ends.', bonds: { anna: 1 } },
      },
      {
        id: 'wake', label: 'Touch the ice where she points', skill: 'perception', need: 8,
        win: { title: 'It is warm', text: 'You take off your glove. The ice is warm, only there, in a circle as wide as your hand. Deep inside, for one moment, something shines back.', bonds: { anna: 1, emma: 1 } },
        lose: { title: 'Stuck', text: 'Your hand freezes to the ice. It takes Jack, Emma and a cup of tea to get it off. Anna writes it all down. “For the book,” she says.', turn: 'Your hand hurts, and now it is in a book.', bonds: { anna: 1 } },
      },
      { id: 'own', label: 'Give her a story of your own', win: { title: 'A fair price', text: 'You tell her something you have never told anybody. She does not write this one down. “Some of them are only for keeping,” she says, and she gives you the best place by the fire.', bonds: { anna: 3 } } },
    ],
  },
  {
    id: 'code', title: 'The voice on the radio', art: 'radio',
    teaser: 'An old radio wakes up in the snow. It knows your name.',
    echo: {
      'patience-win': '“He scratched out his own name,” Jack says again, to nobody. Then something in the snow starts to beep.',
      'patience-lose': 'You ask the cat how the story ends. It looks at the snow, and the snow starts to beep.',
      'wake-win': 'You can still feel the warm ice in your hand when something starts to beep under the snow.',
      'wake-lose': 'Your hand is in a bandage the size of a melon. With the other one you dig up something that beeps.',
      'own-win': 'Anna walks next to you now, and hums. She stops when something under the snow answers.',
    },
    text: ['It is a radio. “Finally!” says a voice. “I am Ryan, at the weather station. Someone has been sending me the same code every night for years, and last night it had your name in it.” Behind him, something boils over. “That is only my coffee.”'],
    choices: [
      {
        id: 'decode', label: 'Break the code with him', skill: 'discipline', need: 8,
        win: { title: 'Three words', text: 'Long, short, short. You work until the batteries are almost dead. It is not a call for help. It says: “Bring them home.” Ryan is quiet, then he says that he is putting on his boots.', bonds: { ryan: 2 } },
        lose: { title: 'A recipe for soup', text: 'After five hours you have it: “Add salt and wait.” You were reading the back of the page. Ryan laughs until he coughs, and leaves right away to help you in person.', turn: 'The batteries are dead, and a storm is coming that nobody can warn you about.', bonds: { ryan: 1 } },
      },
      {
        id: 'antenna', label: 'Climb up to fix the antenna', skill: 'acrobatics', need: 7,
        win: { title: 'Loud and clear', text: 'You hang from one hand and turn the antenna with the other. The noise becomes music: someone, somewhere under you, is playing an old song. Not on the radio. Under the ice.', bonds: { ryan: 1, anna: 1 } },
        lose: { title: 'You are the antenna', text: 'The antenna breaks off in your hand. It only works while you hold it up, on one leg. Ryan has a very long message to read.', turn: 'You cannot feel your arms, but you know a storm is coming.', bonds: { ryan: 2 } },
      },
      { id: 'chat', label: 'Ask him how he is', win: { title: 'Four years', text: 'There is a long silence. “Nobody asks that,” he says. He has been alone up there for four years. You talk until the sun comes up, and in the morning he is standing in front of you, with coffee for everyone. It is awful.', bonds: { ryan: 3 } } },
    ],
  },
  {
    id: 'storm', title: 'The white night', art: 'storm',
    teaser: 'The storm arrives before dinner. There are five of you, and one tent is still standing.',
    echo: {
      'decode-win': '“Bring them home.” Anna writes it on her glove. By the time she finishes, you can no longer see the glove.',
      'decode-lose': 'Nobody could warn you. The storm comes over the ridge like a wall that has learnt to walk.',
      'antenna-win': 'You can still hear the song under the ice. Then the wind covers it, and everything else.',
      'antenna-lose': 'You knew that it was coming. It came faster than you knew.',
      'chat-win': 'Ryan looks at the sky, then at his coffee. “I should have said this first,” he says.',
    },
    keep: {
      Compass: 'Your compass spins and spins. Then it stops, and points straight down.',
      'Old photo': 'Your old photo is getting wet. For the first time, you see six people in it, not five.',
      Harmonica: 'The wind plays your harmonica, inside your pocket. Three notes. Something answers.',
      'Lucky sock': 'You put on your lucky sock. Just one foot is warm, but it is very warm.',
    },
    text: ['Emma’s tent flies past like a big purple bird. Everything is white: up, down, your own hands. Ryan, who came down to meet you with his coffee, counts the voices. One is missing. It is Jack.'],
    choices: [
      {
        id: 'search', label: 'Go out on the rope for him', skill: 'vigor', need: 8,
        win: { title: 'Hold on to me', text: 'One step, one breath, for an hour. Then a blue sleeve. He is sitting in the snow with the cat inside his jacket. “It ran out,” he says. “I could not leave it.” You carry them both back, and he does not let go of your hand until morning.', bonds: { jack: 3 } },
        lose: { title: 'He finds you', text: 'You walk in a perfect circle and fall into a hole. A light comes near. Jack pulls you out, with the cat on his head. “I was looking for you,” he says. Behind him, someone with a lamp walks away into the white.', turn: 'You lost a boot, but now you know that the light has legs.', bonds: { jack: 2 } },
      },
      {
        id: 'hold', label: 'Hold the last tent down', skill: 'resilience', need: 7,
        win: { title: 'Still standing', text: 'You hold the pole for six hours. At some point Emma holds it with you, and then Anna, and then Ryan. When Jack falls in through the door, following your voices, all four of you cry a little.', bonds: { emma: 2, ryan: 1 } },
        lose: { title: 'Goodbye, tent', text: 'The tent leaves, and takes your hat. You dig a hole and sit in it like penguins. Jack is already in the hole. He says it is very comfortable.', turn: 'No tents, one hat less, and everybody knows how you snore.', bonds: { emma: 1, ryan: 1 } },
      },
      { id: 'sing', label: 'Sing, so he can find the way', win: { title: 'Everyone sings badly', text: 'You sing the worst song you know. One by one, the others join in. After the ninth time, a very bad voice answers from the dark. It is Jack. Nobody has ever been so happy to hear him sing.', bonds: { jack: 1, anna: 1, ryan: 1 } } },
    ],
  },
  {
    id: 'sealed', title: 'The sealed door', art: 'door',
    teaser: 'The storm has moved a mountain of snow. Behind it there is a door, and it has no handle.',
    echo: {
      'search-win': 'Jack walks close to you all morning. He is the first one to see it.',
      'search-lose': 'You follow the footprints of whoever carried the lamp. You only have one boot, so it takes a while.',
      'hold-win': 'The sky is blue and quiet. Your hands are still shaped like a tent pole.',
      'hold-lose': 'You dig yourselves out of the penguin hole, but in the wrong direction. It is the best mistake of the week.',
      'sing-win': 'You have no voice left. That is why everybody hears it: a soft knock, from inside the ice.',
    },
    text: ['It is made of old wood, deep in the blue. Three marks are carved above it: the peak, the wave, the flame. Under each one there is a hollow, as if something should go there. “Three keys,” whispers Anna. “Or three people.”'],
    choices: [
      {
        id: 'marks', label: 'Work out the three marks', skill: 'perception', need: 8,
        win: { title: 'Snow, water, fire', text: 'A peak, a wave, a flame. You put snow in the first one, melt some in the second and light a match in the third. Something heavy turns inside the wall. Emma looks at you as if you had just done magic.', bonds: { anna: 1, emma: 2 } },
        lose: { title: 'It was open', text: 'You try snow, songs, soup and a speech in Latin. Then the cat leans on the door, and it opens. It was never locked.', turn: 'Three hours lost, and the cat will never let you forget it.', bonds: { anna: 1, emma: 1 } },
      },
      {
        id: 'push', label: 'Push it open together', skill: 'resilience', need: 7,
        win: { title: 'On three', text: 'On three, five people push as one. The ice cracks like a drum, and warm air comes out. It smells of bread. Burnt bread.', bonds: { jack: 1, ryan: 1, emma: 1 } },
        lose: { title: 'On two', text: 'Ryan pushes on two. Everybody else pushes on three. You all go through the door in one big pile, with him at the bottom, saying sorry.', turn: 'Your knee hurts, and whoever is inside has heard you.', bonds: { ryan: 2 } },
      },
      { id: 'knock', label: 'Knock', win: { title: 'Come in', text: 'Nobody had thought of that. You knock three times. There are steps, a cough, the sound of a chair. “It is open,” says an old voice. “It has always been open.” Jack sits down in the snow.', bonds: { jack: 2, anna: 1 } } },
    ],
  },
  {
    id: 'keeper', title: 'The one with the lamp', art: 'keeper',
    teaser: 'Under the ice there is a kitchen, a bed and a man who has been missing for years.',
    echo: {
      'marks-win': 'The door closes softly behind you. Inside, it is warm.',
      'marks-lose': 'The cat walks in first, as if it paid the rent.',
      'push-win': 'The smell of burnt bread leads you down a long blue hall.',
      'push-lose': 'Somebody is laughing at the end of the hall. You get up and try to look serious.',
      'knock-win': 'It takes Jack a long time to stand up. You go in first and hold the door for him.',
    },
    text: ['He has short black hair, a red jacket and a lamp in his hand. The cat runs to him. “You brought my cat,” says Daniel. Then he sees Jack, and puts the lamp down.', 'On the wall there are names, hundreds of them. Everyone who was ever lost up here, and got home.'],
    choices: [
      {
        id: 'why', label: 'Ask him why he never came back', skill: 'persuasion', need: 8,
        win: { title: 'Every night', text: '“The first winter I heard someone call, and I found them. The next night there was another one. Somebody has to carry the light.” He looks at Jack. “I thought you would forget me.” Jack hugs him before he can finish.', bonds: { daniel: 2, jack: 2 } },
        lose: { title: 'The wrong question', text: 'It comes out much harder than you wanted. Daniel turns to the oven and stays there. The bread burns, and you understand who taught Tom to bake.', turn: 'Nobody talks at dinner, and you know that it is your fault.', bonds: { daniel: 1 } },
      },
      {
        id: 'supper', label: 'Save his bread from the oven', skill: 'survival', need: 7,
        win: { title: 'Not burnt', text: 'It is the first good bread in this kitchen in years. Daniel eats it with his eyes closed. Then he starts to talk, and does not stop until everything has been said.', bonds: { daniel: 3 } },
        lose: { title: 'A small fire', text: 'You open the oven too fast. Emma puts out your sleeve with the tea. Daniel laughs, for the first time in a long time, and his voice sounds surprised.', turn: 'You have one sleeve and no bread.', bonds: { daniel: 2, emma: 1 } },
      },
      { id: 'names', label: 'Read the names on the wall', win: { title: 'The last line', text: 'Emma finds her grandmother. Nobody says anything for a while. At the bottom, the ink is still wet: your name, and all the others. “From the night of the storm,” says Daniel. “You were very loud.”', bonds: { daniel: 1, emma: 2 } } },
    ],
  },
  {
    id: 'last-ridge', title: 'The last ridge', art: 'ridge',
    teaser: 'Daniel has never seen the top of Fitz Roy. He says that he is too old. Nobody agrees.',
    echo: {
      'why-win': 'In the morning there are six cups on the table. Daniel has put on his boots.',
      'why-lose': 'You say sorry before breakfast. Daniel gives you the biggest slice of burnt bread, and that is that.',
      'supper-win': 'There is bread for the road. Daniel has packed it twice, to be sure.',
      'supper-lose': 'Daniel has sewn you a new sleeve. It is red, and it does not match at all.',
      'names-win': 'Emma copies her grandmother’s name onto her glove. “She is coming too,” she says.',
    },
    text: ['Ryan stays with the lamp, so that somebody does. The rest of you climb. The ridge is as thin as a page, with sky on both sides, and the wind wants to know everybody’s name.'],
    choices: [
      {
        id: 'balance', label: 'Cross first, with the rope', skill: 'acrobatics', need: 8,
        win: { title: 'Like a page', text: 'You do not look left and you do not look right. When you reach the other side, you turn around and hold out your hand, and they come to you one by one.', bonds: { emma: 1, anna: 1, daniel: 1 } },
        lose: { title: 'Sitting down', text: 'Halfway across you sit down and go on like that, centimetre by centimetre. Then Emma sits down too. In the end you all cross on your bottoms. It is not heroic, but it works.', turn: 'Your trousers have a hole that lets in all of Patagonia.', bonds: { emma: 2 } },
      },
      {
        id: 'sprint', label: 'Run between two gusts', skill: 'athletics', need: 7,
        win: { title: 'Now!', text: 'You count the wind: five, six, seven, quiet. “Now!” Everybody runs. The next gust arrives one second after the last boot. Daniel laughs like a boy.', bonds: { daniel: 2, emma: 1 } },
        lose: { title: 'The wind can count too', text: 'It lets you get to the middle. Then it takes your hat, your lunch and the word you were saying. You hold on to the rock, and Anna holds on to you.', turn: 'No lunch, no hat, and one more night before the top.', bonds: { anna: 2 } },
      },
      { id: 'wait', label: 'Wait for the wind with Daniel', win: { title: 'He knows this wind', text: '“It gets tired around four,” he says. So you sit against the rock and he teaches you his first knot, the one he taught Jack. At four o’clock the wind lies down.', bonds: { daniel: 3 } } },
    ],
  },
  {
    id: 'last-camp', title: 'The last night', art: 'stars',
    teaser: 'One more camp below the top. Nobody can sleep, and there is a free place next to everyone.',
    echo: {
      'balance-win': 'Your hand still feels every hand that it pulled across.',
      'balance-lose': 'Anna has sewn the hole in your trousers with green thread. It looks like a small mountain.',
      'sprint-win': 'Your heart is still running, long after your legs have stopped.',
      'sprint-lose': 'Somebody has left a hat on your sleeping bag. It is not yours. It is warm.',
      'wait-win': 'You tie the knot again and again in the dark. It holds every time.',
    },
    text: ['The top of Fitz Roy is black against the stars, very close now. The whole valley is looking after the lamp tonight, so Ryan has caught up with you. He brought Tom, and Tom brought bread.', 'Tomorrow it will be over. Who do you sit with tonight?'],
    choices: [
      { id: 'jack', label: 'Sit with Jack', win: { title: 'One rope', text: '“I climb better when someone talks,” he says. “I think I climb better when it is you.” He looks at his boots, and then at you. You take his hand. He forgets the end of his sentence, and so do you.', bonds: { jack: 3 } } },
      { id: 'emma', label: 'Sit with Emma', win: { title: 'Second place', text: '“I always get there first,” she says. “It is quite lonely, being first.” She puts her head on your shoulder. “Tomorrow I would like to arrive at the same time as you.” Then she kisses you, first, of course.', bonds: { emma: 3 } } },
      { id: 'anna', label: 'Sit with Anna', win: { title: 'A new page', text: 'She opens her book at an empty page and gives you the pen. “I only know old stories,” she says. “I would like to be in a new one.” You write two names. She closes the book on your hand, and keeps it there.', bonds: { anna: 3 } } },
      { id: 'ryan', label: 'Sit with Ryan', win: { title: 'Clear skies', text: 'He has made you coffee, and tonight it is good. “I practised,” he says. “For four years I told everyone about the weather, and nobody was there to look at it with me.” You share the cup, and one blanket, and the whole sky.', bonds: { ryan: 3 } } },
      { id: 'all', label: 'Sit by the fire with everyone', win: { title: 'Seven cups', text: 'Tom tells the bad jokes, Emma tells them again, faster. Daniel falls asleep in the middle of a word. The cat goes from lap to lap and ends up on yours. You think: this is why I climb.', bonds: { tom: 2, daniel: 1, anna: 1 } } },
    ],
  },
  {
    id: 'top', title: 'The top of Fitz Roy', art: 'top',
    teaser: 'Forty metres to go. The sun is not up yet, and neither are you.',
    echo: {
      'jack-win': 'Jack checks your knot three times. Then he kisses your forehead and checks it once more.',
      'emma-win': 'For the first time in her life, Emma is waiting for somebody. She taps her foot, but she waits.',
      'anna-win': 'Anna has written one line this morning: “It starts here.” She will not tell you the rest yet.',
      'ryan-win': '“Clear skies,” says Ryan, without looking up. He is looking at you.',
      'all-win': 'You all slept in one heap, and it takes a while to find out whose boots are whose.',
    },
    text: ['The last wall is gold and black. Everyone is on the same rope now, and everyone is looking at you. “You started this,” says Tom. “You finish it.”'],
    choices: [
      {
        id: 'go', label: 'Climb the last wall', skill: 'resilience', need: 8,
        win: { title: 'The whole world', text: 'One hand, one foot, one hand. Then there is nothing left to hold but air. The sun comes up at the same moment as you. At the very top there is a small tin box, and in it a note from Daniel, written long ago: “I left the first line empty. It is for you.”', bonds: { jack: 1, daniel: 1, emma: 1 } },
        lose: { title: 'Pulled up by everyone', text: 'Your arms give up two metres from the top. The rope does not. Six people pull at once, and you fly over the edge and land on the summit, on your back, just in time to see the sun come up, upside down.', turn: 'You did not reach the top alone. Nobody ever has.', bonds: { jack: 1, emma: 1, ryan: 1 } },
      },
      {
        id: 'breathe', label: 'Close your eyes and breathe', skill: 'perception', need: 7,
        win: { title: 'The sixth handhold', text: 'You hear it before you feel it: the wind, going around something. There is a hold that nobody can see from below. After that, the wall is only a staircase. On the summit you find a small tin box, and in it the next map.', bonds: { anna: 1, ryan: 1, daniel: 1 } },
        lose: { title: 'You breathe a little too long', text: 'You are so calm that you fall asleep on the rope. When you wake up, the sun is up and everyone is waiting on the summit with coffee. Ryan’s coffee.', turn: 'You missed the sunrise. They promise to wait for the next one with you, and they do.', bonds: { ryan: 2, anna: 1 } },
      },
      { id: 'together', label: 'Send Daniel up first', win: { title: 'After all these years', text: 'He climbs slowly, and nobody hurries him. At the top he sits down and says nothing for a long time. Then he scratches seven names into the rock, and yours is the first. He gives you the lamp. “There are other mountains,” he says. “They get dark too.”', bonds: { daniel: 2, jack: 1, tom: 1 } } },
    ],
  },
];
