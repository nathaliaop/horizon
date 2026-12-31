import type { StoryEvent } from './story';

/** Japan: who made the lamps, and what they cost. */
export const CHAPTER_3: readonly StoryEvent[] = [
  {
    id: 'gates', title: 'Ten thousand gates', art: 'torii',
    teaser: 'Kyoto, at night. A path of red gates goes up the hill, and there is one way in and no way out.',
    echo: {
      'cross-win': 'You still walk like a cat, and people in the airport moved out of your way.',
      'cross-lose': 'You still smell of lake. On the plane, the seat next to you stayed empty.',
      'fire-win': 'Inês’s letter is in your pocket. “Come and see what it cost.” So you came.',
      'fire-lose': 'The mayor sent a bill for the hat to your hotel in Kyoto. Nobody knows how he found it.',
      'marta-win': 'Marta waved from the shore until the bus was gone. Then, Daniel says, she waved a little more.',
    },
    love: {
      jack: 'Jack walks with one hand in yours and one on the gates, so that he does not lose either.',
      emma: '“We could race,” says Emma. Then she takes your arm instead.',
      anna: 'Anna reads you the names on the gates. She gives your name to one that has none.',
      ryan: 'Ryan has brought one umbrella, a small one, and he did it on purpose.',
    },
    text: ['On the back of Teo’s old photo there is one address, and it is “behind the ten thousandth gate”. You have counted to four hundred. So has Emma, and she has a different number.'],
    choices: [
      {
        id: 'count', label: 'Look for the gate that is different', skill: 'perception', need: 9,
        win: { title: 'A small flame', text: 'All of them are red, and one is a little less red. At the height of your knee there is a flame, carved with a knife. Behind that gate the hedge is not a hedge. It is a door made of leaves.', bonds: { anna: 1, emma: 1 } },
        lose: { title: 'The fox', text: 'You are sure that it is this one. You bow, you knock, you go through, and you fall into a pond. A stone fox looks at you as if it saw this every night.', turn: 'You smell of lake again.', bonds: { anna: 1, tom: 1 } },
      },
      {
        id: 'run', label: 'Run up the hill and look from the top', skill: 'athletics', need: 9,
        win: { title: 'The red line', text: 'You run until your lungs burn. From the top the gates are one red line, and it draws something in the dark: a flame. At its tip there is one small roof, with a light on.', bonds: { emma: 2 } },
        lose: { title: 'The same grandmother', text: 'You run up. An old lady with a shopping bag walks past you. You run faster. She walks past you again. At the top she gives you a mandarin, and she is not out of breath.', turn: 'Your legs are finished, and it is only the first night.', bonds: { emma: 1, ryan: 1 } },
      },
      { id: 'follow', label: 'Follow the cat', win: { title: 'Soup knows people', text: 'Soup turns left where there is no left. Three cats are waiting there. They all go up some stairs together, like people who are late for work, and you go after them.', bonds: { tom: 1, daniel: 1, jack: 1 } } },
    ],
  },
  {
    id: 'deer', title: 'The deer of Nara', art: 'deer',
    teaser: 'The house behind the gate is empty. On the door there is a note: “Gone to feed the deer.”',
    echo: {
      'count-win': 'Behind the door of leaves there is a garden, and nobody in it but a teapot, still warm.',
      'count-lose': 'You are wearing Tom’s spare trousers. There is a lot of room in them.',
      'run-win': 'You were at that roof before the sun was. The light was on, but nobody was at home.',
      'run-lose': 'You go down all the stairs backwards today. Your legs have asked for it.',
      'follow-win': 'The cats were having breakfast. Soup introduced everybody.',
    },
    text: ['There are twelve hundred deer in this park, and they bow. You bow too. That was a mistake: now they think that you have biscuits. One of them has eaten half of Inês’s message.'],
    choices: [
      {
        id: 'trade', label: 'Bargain with the deer', skill: 'persuasion', need: 9,
        win: { title: 'A fair deal', text: 'One bow, one biscuit, one bow. On the fifth biscuit it opens its mouth, and there it is: wet, but whole. “Ask Ume,” it says on the back. “She made them.”', bonds: { anna: 1, jack: 1 } },
        lose: { title: 'It has friends', text: 'The deer calls its family. They take the biscuits, the message, the map and one of Jack’s sleeves. He stands there with his arms up and says that it is fine, that it is really fine.', turn: 'No map, no message, and one cold arm.', bonds: { jack: 1, tom: 1 } },
      },
      {
        id: 'quiet', label: 'Stand completely still', skill: 'discipline', need: 9,
        win: { title: 'Like a tree', text: 'They sniff your hands, your pockets, your ears. You do not move. In the end the oldest one lies down on your feet, and an old woman under a tree starts to laugh. “Sixty years I have tried that,” she says. “I am Ume.”', bonds: { ryan: 1, daniel: 1 } },
        lose: { title: 'The left ear', text: 'You stand still until one of them licks your left ear. Then you scream, and twelve hundred deer run in every direction. Ryan is carried a little way.', turn: 'You spend the afternoon looking for Ryan.', bonds: { ryan: 2 } },
      },
      { id: 'feed', label: 'Buy biscuits for all of them', win: { title: 'Everyone eats', text: 'It takes three hours and all your coins. An old woman helps you, and shows you how to break them so that the small ones get some too. She has burn marks on her fingers, like somebody who has worked with fire all her life.', bonds: { tom: 1, anna: 1, emma: 1 } } },
    ],
  },
  {
    id: 'tea', title: 'Tea with Ume', art: 'tearoom',
    teaser: 'Ume made all the lamps. She will talk about them after tea. Tea takes four hours.',
    echo: {
      'trade-win': 'You put the wet message on her table. She dries it with her sleeve, very gently.',
      'trade-lose': '“You are the ones with the deer,” says a small old woman at the gate. The whole town knows.',
      'quiet-win': 'The old deer has followed you home. Ume gives it a cup too.',
      'quiet-lose': 'You found Ryan on a temple roof. He says that he does not want to talk about it.',
      'feed-win': 'The woman from the park opens the door. “You have no money left,” she says. “Good. Come in.”',
    },
    text: ['The room is small and there is nothing in it but a kettle, a flower and your knees, which already hurt. Emma looks for the clock. “There is no clock,” says Ume.'],
    choices: [
      {
        id: 'sit', label: 'Sit still for four hours', skill: 'discipline', need: 9,
        win: { title: 'The third hour', text: 'In the first hour you think about your knees. In the second, about dinner. In the third hour you do not think at all, and the tea is the best thing that has ever happened. “There,” says Ume. “Now we can talk.”', bonds: { emma: 1, anna: 1 } },
        lose: { title: 'Both legs', text: 'You last three hours and fifty minutes. Then you try to get up, and your legs have gone somewhere else. You leave through the paper wall. Emma has to lie down, she laughs so much.', turn: 'You have a paper wall to repair, on your knees.', bonds: { emma: 2 } },
      },
      {
        id: 'taste', label: 'Taste what is in the tea', skill: 'perception', need: 9,
        win: { title: 'Smoke', text: 'Rice, grass, rain. And smoke, very old. “She dries it over the same fire that made the lamps,” you say. Ume puts down her cup. “Six people have sat there,” she says. “Only the boy could taste that.”', bonds: { ryan: 1, daniel: 1 } },
        lose: { title: 'Notes of cheese', text: 'You say “lemon”. You say “honey”. You say “perhaps a little cheese”. Ume’s face does not move. Then she turns to Daniel and asks if you have hit your head.', turn: 'She starts the tea again, from the beginning.', bonds: { ryan: 1, tom: 1 } },
      },
      { id: 'pour', label: 'Pour the tea for her', win: { title: 'Somebody else’s hands', text: 'Your hands shake, and you spill a little. She drinks it slowly. “For seventy years I have poured,” she says. “I did not know what it tastes like when somebody does it for you.” She does not say any more until it is dark, and you do not ask.', bonds: { anna: 2, jack: 1 } } },
    ],
  },
  {
    id: 'seventh', title: 'The seventh lamp', art: 'lanterns',
    teaser: 'Six lamps, six friends. In Ume’s workshop there is a seventh, and it was never finished.',
    echo: {
      'sit-win': 'Ume opens the workshop. “For the one who can sit,” she says.',
      'sit-lose': 'The paper wall is as good as new. It has a small window now, in the shape of you.',
      'taste-win': 'You smell the fire before she opens the door. It has never been out.',
      'taste-lose': 'There was tea until midnight. You have been told that you must not say anything about cheese.',
      'pour-win': 'In the morning she is waiting for you, with an apron. It is your size.',
    },
    text: ['“They were all twenty years old, and they had one idea,” says Ume. “A light on every mountain, so that nobody is lost. They wanted seven. Then the boy went out into the snow, and I put my hammer down.” The hammer is still where she left it.'],
    choices: [
      {
        id: 'hammer', label: 'Finish it with her', skill: 'resilience', need: 9,
        win: { title: 'Ten thousand', text: '“Ten thousand times,” she says, “and not one of them angry.” At night you cannot lift your arms, and the brass has the shape of a drop. Ume turns it in the light. “It is not good,” she says. “It is much better than that.”', bonds: { daniel: 1, anna: 1, jack: 1 } },
        lose: { title: 'A very good spoon', text: 'You hit it, and it jumps. You hit it again, and it goes flat. At the end of the day you have made a spoon. Tom says that he has been looking for one like that for years, and he means it.', turn: 'Your thumb is blue, and there is brass for only one more try.', bonds: { tom: 2 } },
      },
      {
        id: 'street', label: 'Find what is missing at the market', skill: 'survival', need: 8,
        win: { title: 'A piece of glass', text: 'You need glass, thin and red. You trade it, in the end, for your watch, a dance and Tom’s recipe for burnt bread. The woman who sells it says: “I sold one just like that. To a boy. He paid with a song.”', bonds: { ryan: 1, emma: 1 } },
        lose: { title: 'Eleven octopuses', text: 'You are very good at nodding, and not so good at the language. You come back with eleven octopuses and a certificate. Everybody has dinner. The lamp has no glass.', turn: 'No money, no glass, and one of the octopuses got away.', bonds: { ryan: 1, tom: 1 } },
      },
      { id: 'ask', label: 'Ask her about the boy', win: { title: 'He sang', text: '“Badly,” she says, “and all day. He was going to carry this one home, to some hills where he was born. Green ones, he said, with coffee and a wood stove.” She gives you a photo of it. You know those hills. They are yours.', bonds: { daniel: 2, anna: 1 } } },
    ],
  },
  {
    id: 'onsen', title: 'Hot water, cold thief', art: 'onsen',
    teaser: 'A hot spring in the snow. Everyone relaxes for the first time in months. Nobody watches the bags.',
    echo: {
      'hammer-win': 'Your arms weigh more than you do. Ume sends you all to the hot spring. It is not a suggestion.',
      'hammer-lose': 'The hot water is very good for a blue thumb. Tom has brought the spoon.',
      'street-win': 'The red glass is in your bag, inside three socks.',
      'street-lose': 'The octopus is in the hot spring. It arrived before you and looks happy.',
      'ask-win': 'You keep thinking of green hills and a wood stove. The steam has the same smell as home.',
    },
    text: ['Steam, snow on your hair, a wooden cup of tea that floats by. Then a small hand comes out of the mist and takes your towel. It has fur. Behind it eleven more monkeys are leaving with your bags, the seventh lamp and Emma’s boots.'],
    choices: [
      {
        id: 'chase-monkeys', label: 'Go after them, just as you are', skill: 'athletics', need: 9,
        win: { title: 'In a towel', text: 'You run up a snowy hill in a towel and a hat, and you are magnificent. The biggest one is so impressed that it gives you the lamp. It keeps the boots. There is a photo of this now in the village shop.', bonds: { emma: 1, jack: 1 } },
        lose: { title: 'Without a towel', text: 'Halfway up the hill the towel stays behind on a branch. You go on for a moment, out of pride. Emma throws you her coat with her eyes closed, and she will tell everybody that they were closed.', turn: 'The monkeys have the lamp, and you have a cold.', bonds: { emma: 2 } },
      },
      {
        id: 'swap', label: 'Offer them something better', skill: 'persuasion', need: 9,
        win: { title: 'They like his coffee', text: 'You hold out a cup of Ryan’s coffee. The biggest one drinks it, thinks and drinks again. They give back everything, and sit down in a row. Ryan has to turn away for a moment. “Finally,” he says.', bonds: { ryan: 2, tom: 1 } },
        lose: { title: 'They want more', text: 'They take your biscuits, your hat and your offer. Then they look at Tom’s beard with great interest. Tom goes under water, and stays there for as long as he can.', turn: 'No biscuits, no hat, and Tom has a new little plait.', bonds: { ryan: 1, tom: 1 } },
      },
      { id: 'stay', label: 'Stay in the water', win: { title: 'Some things come back', text: '“They get bored after an hour,” says Daniel, and does not open his eyes. So you stay. You talk about nothing at all, for the first time in weeks. After an hour a small monkey puts the lamp down next to you, and gets in.', bonds: { jack: 1, anna: 1, daniel: 1 } } },
    ],
  },
  {
    id: 'inn', title: 'The inn with one guest too many', art: 'inn',
    teaser: 'The innkeeper sets eight places at the table. There are seven of you.',
    echo: {
      'chase-monkeys-win': 'The innkeeper has seen the photo. He bows very low, and tries not to laugh.',
      'chase-monkeys-lose': 'You got the lamp back for two melons. Nobody mentions the towel. Everybody thinks about it.',
      'swap-win': 'A small monkey has followed you to the inn. It wants coffee.',
      'swap-lose': 'Tom’s plait has a ribbon now. He says that he forgot to take it out.',
      'stay-win': 'You are all warm and soft and very sleepy when you get to the inn.',
    },
    keep: {
      Compass: 'Your compass points at the wall, and slowly, very slowly, it follows something along the corridor.',
      'Old photo': 'You put your old photo by the bed. In the morning it is standing up.',
      Harmonica: 'Somebody out there is humming. You know how it goes on.',
      'Lucky sock': 'Your lucky sock is hanging outside the door. It has been washed.',
    },
    text: ['The corridor is long, and the floor sings under your feet. It was built like that, he says, so that nobody could come in unheard. At two in the morning it sings. You count the beds. Everyone is in one.'],
    choices: [
      {
        id: 'wait-dark', label: 'Wait behind the door', skill: 'discipline', need: 9,
        win: { title: 'The eighth guest', text: 'You breathe without a sound until the steps stop in front of you. Then you open the door. It is Inês, in socks, with a tray. She was bringing back Teo’s photo. For one moment you are both terrified, and then you both nearly laugh. She runs. She leaves the tray.', bonds: { jack: 1, anna: 1 } },
        lose: { title: 'You scream first', text: 'The door opens. You scream. Jack screams. The innkeeper screams. Whoever was out there screams too and falls down the stairs. In the morning there is only a tray, and a dent.', turn: 'Nobody sleeps, and there is one more thing to pay for.', bonds: { jack: 2 } },
      },
      {
        id: 'floor', label: 'Cross the floor without a sound', skill: 'acrobatics', need: 9,
        win: { title: 'Between the notes', text: 'You learn it like a song: here, not here, here. At the end of the corridor a window is open, and there are fresh footprints in the snow. Small feet, one glove. She was standing in front of your door. She had been there for a while.', bonds: { emma: 2 } },
        lose: { title: 'The whole song', text: 'You step on every single note. By the end people are clapping behind the doors. Emma asks if you also know something slower.', turn: 'Whoever it was had plenty of time to leave.', bonds: { emma: 1, ryan: 1 } },
      },
      { id: 'eighth', label: 'Fill the eighth plate', win: { title: 'It is empty in the morning', text: 'You put rice on it, and the last of the pickles, and a blanket next to it. In the morning the plate has been washed. Daniel looks at it for a long time. “She always washed her plate,” he says.', bonds: { tom: 1, daniel: 2 } } },
    ],
  },
  {
    id: 'bamboo', title: 'The fox in the bamboo', art: 'bamboo',
    teaser: 'Somebody in a fox mask is standing in the bamboo, and wants you to follow.',
    echo: {
      'wait-dark-win': 'On the tray there were two cups. You only noticed it at breakfast.',
      'wait-dark-lose': 'Your voice is gone from all the screaming. Jack’s is a little higher than before.',
      'floor-win': 'The footprints lead to a forest that is as green as glass.',
      'floor-lose': 'The other guests ask if you will play again tonight.',
      'eighth-win': 'The blanket was folded, and in it there was a leaf of bamboo.',
    },
    text: ['The wind moves the tops, and it sounds like the sea. The fox is quick, and stops, and looks back. It is not running away. It is showing you something, and it does not want to be seen doing it.'],
    choices: [
      {
        id: 'keep-up', label: 'Keep up with the fox', skill: 'vigor', need: 9,
        win: { title: 'A grave with a view', text: 'An hour uphill, and you are never more than ten steps behind. Then the bamboo ends. There is a flat stone, a view of the great mountain and a name: Teo. The fox has gone, but the flowers are fresh.', bonds: { emma: 1, ryan: 1 } },
        lose: { title: 'Which one?', text: 'You follow the fox for an hour. Then you see that it is a real fox. It is very sorry about the confusion.', turn: 'You are a long way from anywhere, and it starts to rain.', bonds: { ryan: 1, jack: 1 } },
      },
      {
        id: 'shortcut', label: 'Guess where it is going', skill: 'perception', need: 9,
        win: { title: 'Where the wind is quiet', text: 'The leaves tell you: everything moves, except one place. You get there first. When the fox comes out of the green, you are sitting on the stone. She takes off the mask. “I brought you to the person who paid,” says Inês.', bonds: { anna: 1, daniel: 1 } },
        lose: { title: 'Everything is bamboo', text: 'You think: if I were a fox. Two hours later you still think that, and you have met the same bamboo nine times. You are sure, because Tom has given it a name.', turn: 'You find the stone in the dark, and nobody is there any more.', bonds: { anna: 1, tom: 1 } },
      },
      { id: 'sit-down', label: 'Sit down and wait', win: { title: 'The fox sits down too', text: 'You sit. So does the fox, twenty steps away. For an hour you listen to the bamboo together. Then she puts an old bundle of letters on the ground, stands up, and bows, like the deer.', bonds: { daniel: 1, anna: 1, jack: 1 } } },
    ],
  },
  {
    id: 'letters', title: 'Teo’s letters', art: 'map',
    teaser: 'A bundle of old letters, tied with a red string. The last one was never opened.',
    echo: {
      'keep-up-win': 'They were under the flowers, in a tin box, waiting for somebody who could keep up.',
      'keep-up-lose': 'The real fox was sleeping on them. You traded them for half a fish.',
      'shortcut-win': '“Read them,” said Inês, “and then tell me that it was worth it.” Then she left.',
      'shortcut-lose': 'On the stone, in the dark, your hand found the bundle. She had left it there for you.',
      'sit-down-win': 'You carry the letters home under your jacket. It has started to rain.',
    },
    text: ['They are funny. He writes about bad boots, about Marta’s dancing, about a girl who climbs faster than everybody and has a granddaughter’s face, says Emma, very low. The last envelope says: “Inês, open this one if I am late.”'],
    choices: [
      {
        id: 'secret', label: 'Leave the last one closed', skill: 'discipline', need: 9,
        win: { title: 'It is not for you', text: 'Everyone wants to know. You want to know most of all. You tie the red string again and put it next to your heart. “We will bring it to her,” you say. Daniel puts his hand on your head for a moment, as if you were twelve.', bonds: { anna: 1, emma: 1, daniel: 1 } },
        lose: { title: 'Only a corner', text: 'You only want to hold it against the light. You only want to look at one corner. The paper is old, and the corner comes off, and with it one word: “sorry”. Now nobody can sleep at all.', turn: 'You will have to tell her what you did.', bonds: { anna: 1, emma: 1 } },
      },
      {
        id: 'route', label: 'Look for the lamp in the others', skill: 'perception', need: 9,
        win: { title: 'Where he put it', text: 'In the fourth letter he draws a hut, and in the seventh a rock like a sleeping dog. Ryan puts the two on a map, one over the other. “The third lamp was never lost,” you say. “It is where he left it. At the top.”', bonds: { ryan: 1, jack: 1 } },
        lose: { title: 'A shopping list', text: 'It takes you all night, with a ruler. You have found the hidden message! It is a shopping list. He needed socks.', turn: 'You have not slept, and tomorrow is a long day.', bonds: { ryan: 1, jack: 1 } },
      },
      { id: 'aloud', label: 'Read them out loud, all of them but one', win: { title: 'Everybody knew him', text: 'You read, and Daniel does the voices. You laugh about the boots. You laugh so much about the dance that the innkeeper comes in, and stays. Around midnight you understand that you miss somebody you have never met.', bonds: { daniel: 2, emma: 1, anna: 1 } } },
    ],
  },
  {
    id: 'quake', title: 'The ground wakes up', art: 'lanterns',
    teaser: 'At four in the morning the whole street moves one step to the left.',
    echo: {
      'secret-win': 'The closed letter is under your shirt when the bed starts to walk.',
      'secret-lose': '“Sorry.” You are still thinking about that word when the bed starts to walk.',
      'route-win': 'You were dreaming of a sleeping dog. In the dream, it woke up.',
      'route-lose': 'You had been asleep for eleven minutes.',
      'aloud-win': 'The innkeeper fell asleep on the letters. He is the first one on his feet.',
    },
    text: ['It lasts for as long as one breath. Then there is dust, and dogs, and all the lights of the town are out. Nobody is badly hurt. But the bridge has fallen, and on the other side there is a school, with thirty children on a trip.'],
    choices: [
      {
        id: 'carry-kids', label: 'Bring them over, one by one', skill: 'resilience', need: 9,
        win: { title: 'Thirty', text: 'A rope, a harness, a child who is very brave, a child who is not. Thirty times. The last one holds on to your neck and tells you all about whales. When you put her down, your arms go on carrying.', bonds: { jack: 2, emma: 1 } },
        lose: { title: 'They carry you', text: 'After the ninth you cannot feel your hands. A girl looks at you, and then organises everything. They come over in pairs, singing, and two of them carry your bag.', turn: 'You cannot hold a cup until Thursday.', bonds: { jack: 1, ryan: 1 } },
      },
      {
        id: 'lights', label: 'Get light and soup to every house', skill: 'survival', need: 9,
        win: { title: 'A hundred lanterns', text: 'Tom cooks in a bathtub. Ume opens her workshop and gives away every lantern that she has. Before the sun is up, there is a light in every window, and a bowl under it. At the end of the street a woman with one glove is handing out blankets.', bonds: { tom: 2, anna: 1 } },
        lose: { title: 'The wrong tin', text: 'You cook for the whole street, in the dark. It is very blue soup. It is paint. Luckily, nobody in town can see it, and luckily, the dog knows.', turn: 'You start again, and the sun is already up.', bonds: { tom: 1, anna: 1 } },
      },
      { id: 'hold-hand', label: 'Stay with the people who are afraid', win: { title: 'Counting', text: 'A very old man, two small brothers and an accountant hold on to you. You count the shakes with them: that was a big one, that was a small one, that was only Tom. By the morning they are teaching you a card game, and they cheat.', bonds: { anna: 1, ryan: 2 } } },
    ],
  },
  {
    id: 'cedars', title: 'The voices in the cedars', art: 'fog',
    teaser: 'The path to the mountain goes through an old forest. It talks, and it uses your voices.',
    echo: {
      'carry-kids-win': 'Thirty children drew you. In all the pictures you have eight arms.',
      'carry-kids-lose': 'Jack holds your cup for you. He has got very good at it.',
      'lights-win': 'The town gave you food for a month. Nobody will take it back.',
      'lights-lose': 'Your hands are still blue. So is the dog.',
      'hold-hand-win': 'You have lost forty yen and a button to a man of ninety-three.',
    },
    text: ['The trees are wider than houses, and the fog stands between them. “This way,” says Jack, on your left. Jack is on your right, and his mouth is closed. “This way,” says your own voice.'],
    choices: [
      {
        id: 'truth', label: 'Find out what makes the voices', skill: 'perception', need: 10,
        win: { title: 'The trees remember', text: 'You put your ear on the bark. The old trunks are hollow, and they hold a sound for a long time and give it back when the fog is right. You listen a little more. Under all your voices there is one that sings, badly. It is Teo.', bonds: { anna: 1, ryan: 1 } },
        lose: { title: 'A long talk with a tree', text: 'You talk to Ryan for an hour, about life, about being alone, about coffee. He is an excellent listener. The fog lifts. He is a tree. The real one is sitting behind it, very moved.', turn: 'It is getting dark, and you have gone in a circle.', bonds: { ryan: 2 } },
      },
      {
        id: 'rope-line', label: 'Tie everyone together and do not answer', skill: 'discipline', need: 9,
        win: { title: 'Seven knots', text: 'It calls you by the name only your family uses. It asks if you are cold. You hold the rope, and count the knots, and do not answer. When the last tree is behind you, nobody speaks for a while, and nobody lets go.', bonds: { emma: 1, jack: 1, tom: 1 } },
        lose: { title: '“Yes?”', text: '“Tom,” says the forest. “Yes?” says Tom. After that there is no stopping it. The trees know the goat joke now. They will tell it for two hundred years.', turn: 'You all come out in different places, and it takes until night.', bonds: { tom: 1, jack: 1 } },
      },
      { id: 'sing-back', label: 'Sing something for it to keep', win: { title: 'For the next ones', text: 'If it keeps what it hears, you think, it should have something good. You sing, all seven, and in three keys. The forest is silent, and then it tries it, very carefully. Somebody who is lost here one day will not feel so alone.', bonds: { daniel: 1, anna: 1, ryan: 1 } } },
    ],
  },
  {
    id: 'ines-truth', title: 'What it cost', art: 'ridge',
    teaser: 'Halfway up the volcano, on the black ridge, Inês is waiting. She has stopped running.',
    echo: {
      'truth-win': 'You can still hear his voice. You do not know how to tell her.',
      'truth-lose': 'Ryan has not said much since the forest. He holds your sleeve.',
      'rope-line-win': 'You are all still tied together. Somehow nobody has said anything about it.',
      'rope-line-lose': 'Far below you, when the wind is right, a forest is laughing about a goat.',
      'sing-back-win': 'Far below, very softly, the forest is still practising your song.',
    },
    text: ['“He heard one voice down there,” she says. “One. He took the lamp and went, and I held the door open until the morning.” The wind takes her words, and she lets it. “Every light you hang up there tells somebody to go out into the dark. Do you understand that?”'],
    choices: [
      {
        id: 'tell', label: 'Tell her what you saw this year', skill: 'persuasion', need: 10,
        win: { title: 'The wall of names', text: 'You tell her about Daniel’s wall. Hundreds of names, all of them people who came home. She did not know. Nobody had told her. “Hundreds?” she says. Daniel nods, and he cannot speak. She sits down on the ground, slowly, like somebody who puts down something heavy.', bonds: { daniel: 1, emma: 1, anna: 1 } },
        lose: { title: 'You start crying', text: 'You have it all ready in your head. Then you look at her hands, and you cannot say one word of it. You cry like a child. She has not had to comfort anyone for a long time. She turns out to be very good at it.', turn: 'You have no voice and no plan. But she has not left.', bonds: { daniel: 1, jack: 1 } },
      },
      {
        id: 'wind', label: 'Stand with her against the wind', skill: 'resilience', need: 9,
        win: { title: 'Without a word', text: 'You do not have an answer, so you do not give one. You stand next to her, on the side where the wind comes from. After a while there are eight of you in a row. Her shoulder leans on yours, and stays.', bonds: { jack: 1, emma: 1, ryan: 1 } },
        lose: { title: 'The hat again', text: 'You stand up straight to say something important. The wind takes your hat, your scarf and the important thing. Inês catches the hat. She looks at it. It has a small cat on it. “All right,” she says. “Sit down before you fly away.”', turn: 'Your ears freeze, and you forgot what it was.', bonds: { ryan: 1, tom: 1 } },
      },
      { id: 'letter', label: 'Give her the last letter', win: { title: '“If I am late”', text: 'She reads it standing up. Then she reads it again, and then aloud. “If I am late, somebody was colder than me. Keep some soup. And do not be angry with the lamp, little sister. It is only a window.” You hear Daniel breathe in. It was his sentence, and he did not know from whom he had it.', bonds: { daniel: 2, anna: 1 } } },
    ],
  },
  {
    id: 'fuji-night', title: 'The hut above the clouds', art: 'stars',
    teaser: 'One last hut, above the clouds. It has eight mats for eight people, and all of them are too small.',
    echo: {
      'tell-win': 'Inês asks about the names, one after the other. Daniel knows every one of them.',
      'tell-lose': 'Your eyes are red and your nose is redder. Inês gives you her other glove.',
      'wind-win': 'Eight people walk in behind one another, like ducks, and close the door on the wind.',
      'wind-lose': 'Inês wears your hat. Nobody dares to say anything about the cat on it.',
      'letter-win': 'Inês has folded the letter very small. She is making soup. She has made too much, on purpose.',
    },
    text: ['Below you the clouds are a white sea, with the moon on it. At three you will all get up. Until then there is one window, and it is just big enough for two.'],
    choices: [
      { id: 'jack', label: 'At the window with Jack', win: { title: 'Bread and everything', text: '“I have been thinking about after,” he says. “A small house. A rope by the door, that we do not use much.” He draws it on the glass with his finger. You add a second chair. He adds a cat bed. Then he looks at you, and you both know that it was a question, and that it was a yes.', bonds: { jack: 3 } } },
      { id: 'emma', label: 'At the window with Emma', win: { title: 'A tie', text: '“My grandmother always wrote that she was the first one up here,” she says. “In Teo’s letter it was a tie.” She thinks about it for a long time. “She never told me that she had held somebody’s hand.” She takes yours. “I am going to tell everybody.”', bonds: { emma: 3 } } },
      { id: 'anna', label: 'At the window with Anna', win: { title: 'The middle of the book', text: '“I have a problem,” says Anna. “Old stories stop when people find each other. I have never read what comes next.” She leans her head on yours. “I think it is mostly breakfast.” “I like breakfast,” you say. She writes that down, and underlines it.', bonds: { anna: 3 } } },
      { id: 'ryan', label: 'At the window with Ryan', win: { title: 'Four years, one minute', text: '“I used to talk to the radio at this hour,” he says. “I told it what I would say if somebody came.” “What was it?” He is quiet for a full minute, and he turns quite red. “It was a list. You have already done all of it.” He kisses your hand, and spills the coffee.', bonds: { ryan: 3 } } },
      { id: 'ines', label: 'At the window with Inês', win: { title: 'The open door', text: '“I have not looked at this mountain for a very long time,” she says. “I only looked at the door.” You bring her soup. She eats it, slowly, and washes the bowl, and dries it. Then she opens the door of the hut, just a little, and leaves it like that.', bonds: { daniel: 2, tom: 1 } } },
    ],
  },
  {
    id: 'flame', title: 'The third light', art: 'fuji',
    teaser: 'Three in the morning. Eight lights go up the volcano in the dark, one behind the other.',
    echo: {
      'jack-win': 'The drawing is still on the window. Tom has added a room for himself.',
      'emma-win': 'Emma has told everybody. She has also told the innkeeper, the cook and a goat.',
      'anna-win': 'There was breakfast. Anna says that it was a very good chapter.',
      'ryan-win': 'There is coffee on your sleeve. You are not going to wash it.',
      'ines-win': 'Inês goes first today. Nobody has said that she should.',
    },
    text: ['Next to a rock like a sleeping dog there is a small iron door in the mountain. The lamp behind it is clean and full of oil. He had left everything ready. Inês holds a match, and her hand will not do it.'],
    choices: [
      {
        id: 'shield', label: 'Hold the wind off for her', skill: 'resilience', need: 10,
        win: { title: 'The oldest wind', text: 'You stand with your back to all the wind of the Pacific, and it does not get past you. Behind you a match scratches. Then there is a warm light on the snow, and your shadow is ten metres long. The sun comes up to see what it is.', bonds: { jack: 1, emma: 1, daniel: 1 } },
        lose: { title: 'Nine matches', text: 'The wind blows out nine matches. There are ten in the box. Everybody takes off their jackets and builds a tent out of sleeves, with you in the middle as the pole. The tenth one burns. It smells terribly of Tom in there.', turn: 'You are all blue with cold, and nobody wants to go in yet.', bonds: { tom: 1, jack: 1, ryan: 1 } },
      },
      {
        id: 'together-match', label: 'Put your hand on hers', skill: 'persuasion', need: 9,
        win: { title: 'Two hands', text: '“At the same time,” you say. It takes a very long moment. Then it burns, small and yellow, and she laughs and cries, and it is the same sound. “It is late,” she says to the mountain. “But I kept some soup.”', bonds: { daniel: 2, anna: 1 } },
        lose: { title: 'The wrong end', text: 'You hold her hand, and the match, and you light the wrong end of it, and then your glove. Inês puts you out with snow. She is laughing. Then, as if it were nothing at all, she turns around and lights the lamp.', turn: 'One glove less. She says that she knows the feeling.', bonds: { daniel: 1, anna: 1 } },
      },
      { id: 'seventh-lamp', label: 'Light the seventh lamp from his', win: { title: 'One more', text: 'When his is burning, you hold out the seventh, the one that Ume never finished. The flame goes over as if it had been waiting. “He wanted that one to go home,” says Inês. She looks at you. “Where is home?” You tell her: green hills, coffee, a wood stove. She has to sit down again. “Then we are from the same place,” she says.', bonds: { daniel: 1, anna: 1, emma: 1, ryan: 1 } } },
    ],
  },
];
