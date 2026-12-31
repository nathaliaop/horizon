import type { StoryEvent } from './story';

/** Home, in the hills of Minas: the seventh light, and eighteen kilometres around the lagoon. */
export const CHAPTER_4: readonly StoryEvent[] = [
  {
    id: 'bus', title: 'Green, finally', art: 'hills',
    teaser: 'A slow bus, a hundred curves, and at the end of them a smell that you know.',
    echo: {
      'shield-win': 'You slept for two days on the way home. Your shadow is its normal size again.',
      'shield-lose': 'After nine matches and all that cold, thirty degrees feel like a present.',
      'together-match-win': 'Inês sits by the window of the bus with her hand flat on the glass.',
      'together-match-lose': 'You have one glove, Inês has one glove, and it is thirty degrees. You both keep them on.',
      'seventh-lamp-win': 'The seventh lamp has its own seat on the bus. Soup is on guard.',
    },
    love: {
      jack: 'He is looking at the hills, but he is counting houses. Small ones.',
      emma: 'Emma has not asked once how much longer it is.',
      anna: 'Anna has closed her book. “This one I want to see first,” she says, and gives you her hand.',
      ryan: '“Warm,” says Ryan, with his eyes closed and his face in the sun and his hand in yours. That is the whole forecast.',
    },
    text: ['Green hills behind green hills, red earth, a dog asleep in the middle of the road. The driver waits until it is done. “This is it?” asks Jack, very quietly. “This is where you are from, and you went to look for mountains?”'],
    choices: [
      {
        id: 'dog', label: 'Talk to the dog', skill: 'persuasion', need: 9,
        win: { title: 'Caramel', text: 'You tell it that you have been to three volcanoes, two lakes and a mine, and that you would like to go home now. It gets up, and gets on the bus. Its name is Caramel. It has decided to come too.', bonds: { jack: 1, tom: 1 } },
        lose: { title: 'It goes on for a while', text: 'The dog opens one eye. Then it rolls over, so that you can do the other side. Forty minutes later the driver turns off the engine and gets out his lunch.', turn: 'You miss the last bus of the day, and walk the rest.', bonds: { tom: 1, ryan: 1 } },
      },
      {
        id: 'walk-home', label: 'Get out and walk over the hills', skill: 'vigor', need: 9,
        win: { title: 'The view from the pass', text: 'It is longer and it is worth it. From the pass you can see the whole valley, and above it a round hill, higher than all the others, with something small and square at the top. “Lume Peak,” says Inês. “We used to fly kites there. There is a chapel. Teo wanted to put it in the window.”', bonds: { emma: 1, anna: 1, daniel: 1 } },
        lose: { title: 'Shortcut', text: 'You know a shortcut. You knew it when you were nine. Since then somebody has put a river in it, and a bull.', turn: 'You arrive at night, wet, and with a new respect for bulls.', bonds: { emma: 1, daniel: 1 } },
      },
      { id: 'driver', label: 'Have lunch with the driver', win: { title: 'News of the valley', text: 'Rice, beans, an egg, and he cuts it in nine. “Lume Peak? Nobody goes up there now,” he says. “The path is closed. The chapel is for sale. My grandmother used to say that there was a light coming. For fifty years she looked at that window.”', bonds: { ryan: 1, jack: 1, tom: 1 } } },
    ],
  },
  {
    id: 'stove', title: 'Aunt Dalva’s kitchen', art: 'stove',
    teaser: 'A wood stove, eleven pans and a very small woman who tells all of you to sit down.',
    echo: {
      'dog-win': 'Caramel opens the gate with his nose. It seems that he lives here.',
      'dog-lose': 'You smell the coffee two kilometres before the house. It gives you your legs back.',
      'walk-home-win': 'You come down from the pass straight into a yard full of chickens.',
      'walk-home-lose': 'A small woman stands at the gate with a lantern. “The bull called,” she says.',
      'driver-win': 'The driver leaves you right at the door. He gets a bag of oranges for it, as always.',
    },
    text: ['She was the little cousin. She is seventy now. She looks at Inês for one second and goes on cutting cheese. “Your room is made up,” she says. “It has been made up since 1980.” Then she has to go outside, because of the onions. There are no onions.'],
    choices: [
      {
        id: 'bread', label: 'Make the cheese bread with Tom', skill: 'survival', need: 9,
        win: { title: 'Not burnt', text: 'You stand behind him, and every time that he reaches for more fire, you hold his hand. They come out gold. He looks at them as if they were his children. Aunt Dalva eats one, and then she takes off her own apron and puts it on him.', bonds: { tom: 3 } },
        lose: { title: 'Coal', text: 'There were forty of them, and they are forty small pieces of coal. Aunt Dalva bites into one, slowly, looking Tom in the eye. “My husband made them like this,” she says. “I was married for thirty years.” Tom asks for her hand.', turn: 'The kitchen will be black until the weekend, and so will you.', bonds: { tom: 2 } },
      },
      {
        id: 'coffee', label: 'Say no to the fourth coffee', skill: 'discipline', need: 9,
        win: { title: 'It can be done', text: '“Just a drop,” she says. “I would love to, tomorrow,” you say. The whole kitchen stops. Nobody has ever done this. She puts the pot down, and there is respect in her eyes. “This one,” she tells Inês, “can go up Lume Peak.”', bonds: { ryan: 1, emma: 1 } },
        lose: { title: 'The seventh coffee', text: 'After the fourth comes the fifth. After the seventh you can hear colours. At three in the morning you and Ryan paint her fence, and then her neighbour’s.', turn: 'You sleep eleven minutes, and the neighbour liked it as it was.', bonds: { ryan: 2 } },
      },
      { id: 'dishes', label: 'Do the dishes with Aunt Dalva', win: { title: 'What she kept', text: 'You wash, she dries. “He was going to bring a light,” she says. “I was a child. I promised to keep the path open. I did it until my knees said no.” On the last plate there is a peak, a wave and a flame. And a fourth mark, that you have never seen: a small house.', bonds: { daniel: 1, anna: 1, jack: 1 } } },
    ],
  },
  {
    id: 'soapstone', title: 'The church on the hill', art: 'church',
    teaser: 'The fourth mark is on a plate, and also on an old church in Ouro Preto, where all streets go up.',
    echo: {
      'bread-win': 'Tom has brought forty of them for the road. There are twelve left at the corner.',
      'bread-lose': 'Tom is engaged, he says. Aunt Dalva says that she will think about it.',
      'coffee-win': 'The whole valley knows about the fourth coffee. People look at you in the street.',
      'coffee-lose': 'You have paint in your hair, and Ryan has paint in his coffee.',
      'dishes-win': 'The plate is in your backpack, inside your jumper.',
    },
    text: ['White walls, gold inside, and over the door an angel of soapstone with a very serious face. In its hand there is a tiny house. The hand points at something, and in three hundred years nobody has looked where.'],
    choices: [
      {
        id: 'angle', label: 'See where the angel points', skill: 'perception', need: 10,
        win: { title: 'A line across the hills', text: 'At four o’clock the shadow of the hand falls on the wall of the square, on the tile with the house. You look along the arm: over the roofs, over the river, to one round hill far away. “It is older than us,” says Inês. “The light. We only thought that we had invented it.”', bonds: { anna: 2, daniel: 1 } },
        lose: { title: 'At the bakery', text: 'The angel points at the bakery. You go to the bakery. It is a very good bakery. You stay for two hours, in case it is a clue.', turn: 'The church is closed now, and it opens on Tuesday.', bonds: { anna: 1, tom: 1 } },
      },
      {
        id: 'climb-church', label: 'Climb up to look at its hand', skill: 'acrobatics', need: 9,
        win: { title: 'In the palm', text: 'A window, a ledge, a very patient saint. In the stone palm somebody has cut some words, no bigger than rice: “Whoever comes home brings the light.” When you look down, a class of schoolchildren is applauding.', bonds: { emma: 1, jack: 1 } },
        lose: { title: 'The priest', text: 'You are hanging from the angel’s foot when the priest comes out. He looks at you. He has seen things in thirty years. “It is open on the inside too,” he says, and brings a ladder.', turn: 'You have to clean all the candlesticks. There are ninety.', bonds: { jack: 1, emma: 1 } },
      },
      { id: 'bench-square', label: 'Sit in the square with Inês', win: { title: 'She shows you', text: '“There he broke his arm. There he sang at the wrong window. There we shared a popsicle, and he got the bigger half.” She has not been here since she was twenty. In front of each place she stops, and says good afternoon.', bonds: { daniel: 1, anna: 1, tom: 1 } } },
    ],
  },
  {
    id: 'gold', title: 'The old gold mine', art: 'tunnel',
    teaser: 'The key to the chapel was hidden in a gold mine. Teo thought that this was very funny.',
    echo: {
      'angle-win': 'You have drawn the line on Ryan’s map. It goes straight through a mountain, and through an old mine.',
      'angle-lose': 'On Tuesday the church was open. The priest had a note for you: “Key. Mine. Sorry. Teo.”',
      'climb-church-win': 'Under the words, even smaller, there was a T, and an arrow pointing down.',
      'climb-church-lose': 'Behind the ninetieth candlestick there was a piece of paper. “Key. Mine. Sorry. Teo.”',
      'bench-square-win': '“And there,” says Inês, “he told me where he hid the key. I was so angry.”',
    },
    text: ['It is dark and warm, and full of small paths. Men and women were brought here in chains to dig, and the guide says their names, as many as are known. Nobody makes jokes for a while. Then, on a wall, very low, you see a child’s drawing of a goat.'],
    choices: [
      {
        id: 'small', label: 'Crawl where a child would crawl', skill: 'acrobatics', need: 10,
        win: { title: 'Behind the goat', text: 'It is exactly as wide as you, if you do not breathe. At the end your fingers find a tin, and in it a key as long as your hand, and a toy car. You leave the car. Tom has heard about the goat, and he needs a minute.', bonds: { tom: 2, emma: 1 } },
        lose: { title: 'It was for a child', text: 'You get in up to your belt. You do not get out. The guide has a bucket of soap for this. It happens every week, she says, mostly to men with beards.', turn: 'You got the key, but you will make bubbles for days.', bonds: { tom: 1, jack: 1 } },
      },
      {
        id: 'names-mine', label: 'Learn the names with the guide', skill: 'discipline', need: 9,
        win: { title: 'All of them', text: 'There are eighty-one. You say them until you know them without the paper. Daniel writes them down, each one, for his wall. At the end the guide gives you a key. “A singing boy left it with my mother,” she says. “He said: for somebody who listens.”', bonds: { anna: 1, daniel: 2 } },
        lose: { title: 'Again', text: 'You mix up the thirtieth and the thirty-first. “Again,” says the guide. You go back to the first one. It gets dark outside. Nobody complains, and nobody leaves.', turn: 'You come back tomorrow for the key, and you know them all by then.', bonds: { anna: 1, daniel: 1 } },
      },
      { id: 'turn-off', label: 'Turn off the lamps for a minute', win: { title: 'For them', text: 'It is a darkness that you can touch. Nobody speaks. Then Inês lights the seventh lamp, and in the new light something shines on a ledge over your heads. It is not gold. It is a key.', bonds: { daniel: 1, anna: 1, ryan: 1 } } },
    ],
  },
  {
    id: 'falls', title: 'The long way through the water', art: 'waterfall',
    teaser: 'The first part of the old path goes behind a waterfall. The second part goes through it.',
    echo: {
      'small-win': 'Tom has written to the mine. They will put up a sign for the goat.',
      'small-lose': 'You leave a line of small bubbles behind you all morning. The children love it.',
      'names-mine-win': 'You say the names to yourself as you walk. They keep a good rhythm.',
      'names-mine-lose': 'You did not miss one, the second time. The key hangs from your neck.',
      'turn-off-win': 'Everyone is quiet today, and walks a little closer together.',
    },
    text: ['The water comes down from sixty metres and turns the whole forest into rain. It is the colour of tea. Emma takes off her boots. Caramel is already in. On the other side, under ferns, there are steps in the rock.'],
    choices: [
      {
        id: 'jump', label: 'Jump from the rock', skill: 'athletics', need: 9,
        win: { title: 'Three seconds', text: 'One, two, three seconds, and in the middle of the second one there is nothing at all in your head. Then cold, and gold, and up. Everyone is shouting. You shout too, and climb back up at once to do it again.', bonds: { emma: 2, jack: 1 } },
        lose: { title: 'On your stomach', text: 'It is a perfect jump, up to the last metre. The sound comes back from the other side of the valley. Somebody up there claps. For the rest of the day you are red on one side.', turn: 'You lost the lunch to the river. The fish are happy.', bonds: { emma: 1, tom: 1 } },
      },
      {
        id: 'current', label: 'Swim across with the rope', skill: 'vigor', need: 9,
        win: { title: 'One line for all', text: 'The river wants you to go somewhere else. You go where you wanted, metre by metre. When the rope is tied, they come over with their bags on their heads. Ryan cannot swim. He has told only you. You go back for him.', bonds: { jack: 1, ryan: 1, anna: 1 } },
        lose: { title: 'Somewhere else, then', text: 'The river wins. It leaves you on a small beach half a kilometre further down, next to a fisherman. He gives you a coffee and points at a bridge.', turn: 'There was a bridge.', bonds: { jack: 1, ryan: 1 } },
      },
      { id: 'afternoon', label: 'Spend the whole afternoon here', win: { title: 'No hurry', text: 'The path has waited for fifty years, and it will wait until five o’clock. Inês teaches Emma to float. Daniel sits under the smallest part of the waterfall with his hat on. You lie on a warm stone, and for a while you are only a warm stone.', bonds: { emma: 1, anna: 1, daniel: 1, ryan: 1 } } },
    ],
  },
  {
    id: 'overgrown', title: 'The path that closed', art: 'hills',
    teaser: 'Six kilometres of path, and forty years of forest on top of it.',
    echo: {
      'jump-win': 'You can still feel those three seconds. You would like to have them on a chain.',
      'jump-lose': 'The person who clapped was Aunt Dalva. She heard it from her kitchen.',
      'current-win': 'Ryan is having swimming lessons from Inês. He has bought a very small rubber duck.',
      'current-lose': 'You take the bridge from now on. The fisherman waves every time.',
      'afternoon-win': 'You all have the same line of sunburn on your noses.',
    },
    text: ['After the steps there is only green. Ferns as tall as Jack, vines, a tree that has fallen on another tree. Aunt Dalva has sent nine hoes, nine straw hats and a note: “It was never one person’s work.”'],
    choices: [
      {
        id: 'clear', label: 'Clear it, metre by metre', skill: 'resilience', need: 10,
        win: { title: 'By the third day', text: 'The first day you are alone, all nine of you. On the second somebody from the village brings water, and stays. On the third there are thirty people, a radio and a pot of beans, and in the evening your feet are on stones that somebody laid there two hundred years ago.', bonds: { jack: 1, emma: 1, tom: 1, ryan: 1 } },
        lose: { title: 'A lovely path', text: 'You work like a tractor for two days, and in the end you have made a beautiful path. It goes to a cow. She is delighted, she never gets visitors.', turn: 'Two days lost, and the real one is on the other side of the stream.', bonds: { jack: 1, tom: 1 } },
      },
      {
        id: 'invite', label: 'Go from door to door and ask for help', skill: 'persuasion', need: 9,
        win: { title: 'They remember', text: '“Lume Peak? My father proposed up there.” “I lost a shoe there in 1968.” At every door there is a story, a coffee and somebody who takes a hat from a nail. On Saturday the whole valley is on the hill, and a woman finds a very old shoe.', bonds: { anna: 1, tom: 1, daniel: 1 } },
        lose: { title: 'Eleven cakes', text: 'Nobody lets you leave without cake. After eleven houses you cannot bend down any more, and you have not yet asked your question.', turn: 'You have to start again tomorrow, slowly, and on foot.', bonds: { anna: 1, tom: 1 } },
      },
      { id: 'plant', label: 'Plant something at every turn', win: { title: 'Quaresmeiras', text: 'The others cut, and you plant: one small purple tree at every turn, so that nobody misses the way. “They need five years,” says Inês. She waters the first one. “I will be here,” she says. She looks as surprised as you are.', bonds: { daniel: 1, anna: 1, ryan: 1, emma: 1 } } },
    ],
  },
  {
    id: 'blackout', title: 'The night without light', art: 'storm',
    teaser: 'The rain has not stopped for four days. At nine in the evening the whole valley goes dark.',
    echo: {
      'clear-win': 'The new path holds. You can hear the stones washing themselves.',
      'clear-lose': 'You found the real path in the end. You still say hello to the cow.',
      'invite-win': 'Everyone went home happy, and muddy, just before the first drop.',
      'invite-lose': 'You are never going to eat cake again. You are eating cake when it happens.',
      'plant-win': 'You are thinking about your little trees when the lamp over the table goes out.',
    },
    text: ['The river has a new voice. Then there is a small sound under it: people, on the road to the bridge, and they cannot see where the road ends. Aunt Dalva looks at the seventh lamp on the shelf. Then she looks at Inês. Nobody breathes.'],
    choices: [
      {
        id: 'go-lamp', label: 'Take the lamp and go', skill: 'vigor', need: 10,
        win: { title: 'Eleven people and a goat', text: 'You run, and the light runs in front of you. At the bridge you stand on the wall and hold it up, and out of the rain they come, holding hands: eleven people, and a goat. When you look around, Inês is next to you. She has soup. She came with you all the way.', bonds: { jack: 2, daniel: 1 } },
        lose: { title: 'You need finding too', text: 'You slip, and the river takes your legs. For a moment there is only noise. Then there are lights, not one but twenty, all along the bank. The whole village has come out for you, with candles in jars. Inês is the first one in the water.', turn: 'You are all right. She does not let go of your sleeve until the morning.', bonds: { jack: 2, daniel: 1 } },
      },
      {
        id: 'candle', label: 'Put a light in every window', skill: 'survival', need: 9,
        win: { title: 'The road of windows', text: 'Jars, candles, cooking oil, a sock. In twenty minutes every house on the road has a light, and the road is there again, drawn in yellow. They walk in along it as if it were a ribbon. “A window,” says Inês. “That idiot. He was right.”', bonds: { tom: 1, anna: 1, emma: 1 } },
        lose: { title: 'The curtains', text: 'The third window is a bit too bright. It is the curtains. Tom carries a burning curtain through the village, shouting, and it is, everybody says later, by far the best light of the night.', turn: 'Everyone got home. You owe Aunt Dalva curtains.', bonds: { tom: 2, ryan: 1 } },
      },
      { id: 'with-ines', label: 'Ask Inês to carry it', win: { title: 'She goes', text: 'You do not say it with words. You take it down, and hold it out. Her hand is shaking when it closes. “If I am late,” she says. “We will keep some soup,” says Dalva. She is not late. She comes back at midnight with eleven people, all of them wet, all of them talking.', bonds: { daniel: 2, anna: 1, jack: 1 } } },
    ],
  },
  {
    id: 'offers', title: 'Four letters', art: 'stove',
    teaser: 'The sun is back, and so is the post. There are four letters on the table, and nobody opens theirs.',
    echo: {
      'go-lamp-win': 'The goat has stayed. Tom has named her, and will not say after whom.',
      'go-lamp-lose': 'You have been put in bed with nine blankets, by order. You are allowed to come down for breakfast.',
      'candle-win': 'There are still jars in all the windows. Nobody has taken them down.',
      'candle-lose': 'Aunt Dalva has chosen new curtains. They are the colour of fire.',
      'with-ines-win': 'Inês slept until noon. Dalva sat next to the door, just in case, and pretended to knit.',
    },
    love: {
      jack: 'Jack got no letter. “I have nowhere to be,” he says. He is looking at you. “It is a very nice feeling.”',
      emma: 'Emma has turned her letter over. On the back she is writing a list, and your name is on it four times.',
      anna: 'Under the table, Anna’s foot finds yours. “I will write wherever you are,” it says.',
      ryan: 'Ryan reads his letter twice. Then he uses it to dry the coffee that he has spilled. “It was a very good job,” he says.',
    },
    text: ['The hut wants Tom back. The weather station wants Ryan. A famous expedition wants Emma, and it leaves next week. Daniel’s letter is from Marta, and he is the only one who smiles. The coffee gets cold. You had all forgotten that this would end.'],
    choices: [
      {
        id: 'honest', label: 'Tell them that you want them to stay', skill: 'persuasion', need: 10,
        win: { title: 'Until the race', text: '“I know that you all have to go,” you say. “I would like it very much if it was not yet.” Nobody moves. Then Emma folds her letter into a small boat. “There is a race in December,” she says. “Eighteen kilometres, around a lagoon. Nobody goes home before that.”', bonds: { emma: 1, ryan: 1, tom: 1, anna: 1 } },
        lose: { title: '“Go, then”', text: 'It comes out as “Go, then, I do not mind”. The chair falls over. Two hours later you find all of them in the yard, on the wall, in a row, and each one has the same sentence ready. It takes some time until everybody has said sorry.', turn: 'It will hurt for some days. But they stay until December.', bonds: { tom: 1, emma: 1 } },
      },
      {
        id: 'alone', label: 'Let each of them decide alone', skill: 'discipline', need: 9,
        win: { title: 'Four answers', text: 'You say nothing, and it is the hardest thing you have done all year. You go and feed the chickens. In the evening there are four envelopes by the door, ready for the post, and Tom has drawn a small goat on his. They all say: “In January.”', bonds: { jack: 1, ryan: 1, anna: 1 } },
        lose: { title: 'The chickens know', text: 'You go outside and tell the chickens everything, loudly. The kitchen window is open. When you come back in, they are all very busy with their cups, and Ryan is crying into his.', turn: 'Everybody knows how you feel now. So do the chickens.', bonds: { ryan: 1, jack: 1 } },
      },
      { id: 'toast', label: 'Drink to the ones who are here', win: { title: 'Nine cups', text: 'You do not talk about January. You put nine cups on the table, the good ones, and Dalva brings something from behind the flour. “To everybody who is here,” you say. That is all of it. Later nobody remembers who said the thing about the race.', bonds: { tom: 1, daniel: 1, emma: 1, ryan: 1 } } },
    ],
  },
  {
    id: 'lagoon', title: 'Once around the lagoon', art: 'lagoon',
    teaser: 'Eighteen kilometres around the water. Emma has made a plan. The capybaras have not read it.',
    echo: {
      'honest-win': 'The little paper boat is on the kitchen shelf. It says “December” on the side.',
      'honest-lose': 'Emma has made you a training plan. It is how she says sorry.',
      'alone-win': '“In January” has become a joke. Who does the dishes? In January.',
      'alone-lose': 'One of the chickens has started to follow you. It looks at you with understanding.',
      'toast-win': 'The bottle from behind the flour is empty, and so are your heads. Emma knocks at six.',
    },
    text: ['The city, the wide water, a small church with a roof like waves. “Look,” says Anna. It is the second mark, as big as a house. In the middle of the path a capybara is lying on its side, and behind it there are fourteen more.'],
    choices: [
      {
        id: 'pace-lap', label: 'Run slowly, and stay slow', skill: 'discipline', need: 10,
        win: { title: 'The slowest runner in town', text: 'Everybody passes you: students, a man with a pram, a very old couple. You can talk the whole way, and you do. At kilometre fifteen you pass the students. At seventeen, the pram. “Who taught you that?” asks Emma, who is out of breath.', bonds: { emma: 2, ryan: 1 } },
        lose: { title: 'The first two kilometres', text: 'You feel wonderful, so you run like the wind. That is kilometre one, and two. At kilometre three you meet a coconut seller, and you become friends. He takes you round the rest of the lagoon on his cart.', turn: 'Tomorrow you have to go down the stairs sitting.', bonds: { emma: 1, tom: 1 } },
      },
      {
        id: 'capybara', label: 'Ask the capybaras to let you pass', skill: 'persuasion', need: 9,
        win: { title: 'An escort', text: 'You bow, as you did with the deer. The big one looks at you for a long time. Then it gets up, and all of them get up, and for three kilometres you run in the middle of fifteen capybaras. The city stops its cars.', bonds: { anna: 1, jack: 1 } },
        lose: { title: 'They like it here', text: 'They do not move. More of them come, to see why you are talking. One puts its head on your foot and falls asleep, and you know by now that you cannot move after that.', turn: 'You did one kilometre today. It took four hours.', bonds: { anna: 1, tom: 1 } },
      },
      { id: 'walk-lap', label: 'Walk all of it with everyone', win: { title: 'Coconut water', text: 'It takes the whole day. Daniel names the boats, Tom names the herons, Ryan tells you exactly when it will rain, and it does. When you come back to the church with the waves the lights are going on, all around the water. You look at them, and then you all have the same idea.', bonds: { tom: 1, daniel: 1, anna: 1, ryan: 1 } } },
    ],
  },
  {
    id: 'last-peak', title: 'Lume Peak', art: 'ridge',
    teaser: 'The path is open, the key is in your pocket, and there is a FOR SALE sign on the chapel door.',
    echo: {
      'pace-lap-win': 'You go up slowly, so slowly that you could sing. You do not stop once.',
      'pace-lap-lose': 'The coconut seller has come too. His name is Jair, and he brought coconuts.',
      'capybara-win': 'You were in the newspaper. In the photo you are the one without fur.',
      'capybara-lose': 'There is still a warm place on your foot, in the shape of a chin.',
      'walk-lap-win': 'The idea has not gone away in the night. It has become bigger.',
    },
    text: ['It is no volcano. It is only the highest hill of the place that you are from. A man in a suit is waiting at the top with a folder. He is sweating, and he is not a bad man. “It is sold on Monday,” he says. “For the stone. Unless somebody still uses it.”'],
    choices: [
      {
        id: 'paper', label: 'Read the folder, all of it', skill: 'perception', need: 10,
        win: { title: 'Page forty', text: 'On page forty there is a line from 1791. “The chapel belongs to whoever keeps the light in it, for as long as it burns.” The man reads it. He reads it again. Slowly he takes off his tie. “My great-grandfather was found by that light,” he says. “I think that I would like to see it.”', bonds: { anna: 2, daniel: 1 } },
        lose: { title: 'The wind reads faster', text: 'The wind takes page one, and then all the others. For an hour all of you, and the man in the suit, run over the hill after his papers. When you have the last one, he is laughing, and he has grass in his hair. “I have not been up here since I was a child,” he says.', turn: 'Page forty is missing. He promises to look for it by Monday.', bonds: { anna: 1, tom: 1 } },
      },
      {
        id: 'everyone', label: 'Send for the whole valley, with lunch', skill: 'survival', need: 9,
        win: { title: 'Somebody uses it', text: 'They come up the path from noon on, with pots and chairs and grandmothers. The woman with the shoe is there, and the bus driver, and the priest. By four there are two hundred people on the hill. The man looks at his folder. Then he writes “In use”, and signs it, and somebody gives him a plate.', bonds: { tom: 2, emma: 1, ryan: 1 } },
        lose: { title: 'The wrong day', text: 'The message was “lunch on Lume Peak”. It did not say when. Nobody comes. On the way down you meet all two hundred of them, on the way up. They thought that it was dinner.', turn: 'The man has gone home. He must come back on Monday.', bonds: { tom: 1, ryan: 1 } },
      },
      { id: 'open-door', label: 'Open the door and let him look', win: { title: 'A window with a view', text: 'The key turns. Dust, a bench, a window with a wide stone sill. On the wall, very small, there is a list of children who flew kites here: Dalva, Inês, Teo. And under it, in other writing, his. He had forgotten. He sits down on the bench and closes the folder.', bonds: { daniel: 1, anna: 1, jack: 1 } } },
    ],
  },
  {
    id: 'party', title: 'The party in the yard', art: 'party',
    teaser: 'The chapel is saved, or nearly. In Minas there is only one way to deal with that.',
    echo: {
      'paper-win': 'Page forty hangs in a frame in the kitchen, between two saints.',
      'paper-lose': 'A goat had eaten page forty. But he remembered it word for word, and wrote it again.',
      'everyone-win': 'Nobody has really gone home since that lunch.',
      'everyone-lose': 'On Monday two hundred people were on the hill at seven in the morning, to be safe.',
      'open-door-win': 'The man from the folder has brought his accordion. His name is Osvaldo.',
    },
    text: ['Paper flags from tree to tree, corn, a fire that Tom is not allowed to touch. There is a letter from Marta, and a parcel from Ume with nine small lanterns. The accordion starts. Everybody looks at the empty middle of the yard, and then at you.'],
    choices: [
      {
        id: 'dance', label: 'Dance first', skill: 'athletics', need: 9,
        win: { title: 'Until the shoes give up', text: 'You do not know the steps. After one minute nobody knows them, and there are eighty people in the yard. You dance with all of them, with Osvaldo’s mother, with the goat. At four in the morning the accordion is tired, and you are not.', bonds: { emma: 1, jack: 1, anna: 1, ryan: 1 } },
        lose: { title: 'Into the corn', text: 'One turn, two turns, and you go into the corn, with the table. There is a silence. Then Aunt Dalva does exactly the same, on purpose. It becomes a dance. They do it every year now.', turn: 'There is corn in your ears, and there are three weeks to the race.', bonds: { emma: 1, tom: 1 } },
      },
      {
        id: 'speech', label: 'Say a few words', skill: 'persuasion', need: 10,
        win: { title: 'Ninety-one words', text: 'You thank them, and you say what the plan is: on the night of the race, a light in every window, all the way around the water, and one on the hill. There is silence. Then a voice at the back asks if they can bring the ones in the jars.', bonds: { daniel: 1, tom: 1, ryan: 1 } },
        lose: { title: 'A few more words', text: 'You had a few words. Then you find some more. Somewhere in the middle, the fire goes out, and two people have got engaged. When you stop, they clap for a very long time, to be sure that it is the end.', turn: 'Nobody knows what the plan is. But they are for it.', bonds: { ryan: 1, tom: 1 } },
      },
      { id: 'hang', label: 'Hang up Ume’s lanterns with Inês', win: { title: 'Nine names', text: 'There is a name on each: Tom, Emma, Jack, Anna, Ryan, Daniel, Inês, yours. The ninth says Teo. Inês hangs it in the middle, where the music is loudest. “He would have sung all night,” she says. “It would have been awful.” She wipes her eyes, and goes to dance.', bonds: { daniel: 2, anna: 1 } } },
    ],
  },
  {
    id: 'porch', title: 'The night before', art: 'stars',
    teaser: 'Tomorrow you run. Tonight there is a porch, a hammock and a sky full of stars.',
    echo: {
      'dance-win': 'Your legs remember that dance better than you do.',
      'dance-lose': 'Aunt Dalva still finds corn in the strangest places.',
      'speech-win': 'In every window of the road there is a jar, ready, with a new candle.',
      'speech-lose': 'Anna has explained the plan to everybody, one house at a time. It took her a week.',
      'hang-win': 'The nine lanterns are still up. Nobody wants to be the one who takes them down.',
    },
    text: ['A year ago you slept in a hut that smelled of soup, and somebody asked you why you climb. You did not really know. The crickets are loud. Your shoes are by the door. Who comes out to sit with you?'],
    choices: [
      { id: 'jack', label: 'Jack', win: { title: 'The small house', text: 'He has a key in his hand, and he turns it over and over. “It is the yellow one,” he says, “by the bridge. It needs a roof. And doors.” He checks your laces three times. “I climb better when you talk. I think I do everything better.” You take the key. You talk until the fire is almost out.', bonds: { jack: 3 } } },
      { id: 'emma', label: 'Emma', win: { title: 'The expedition', text: '“I wrote back to them,” she says. “I said that I need two places, or none.” She is not looking at you, and she talks very fast. “It is only for spring. There is a lot of ice. You do not have to.” Then she stops. She never stops. You say yes, and for once you get there first.', bonds: { emma: 3 } } },
      { id: 'anna', label: 'Anna', win: { title: 'The last page', text: 'She gives you the book. It is full. On the last page there are only two names, the ones that you wrote on that other mountain, and an empty line. “I do not know how it ends,” she says. “I bought another book.” It is a big one. She has written “1” on it.', bonds: { anna: 3 } } },
      { id: 'ryan', label: 'Ryan', win: { title: 'Tomorrow’s weather', text: '“Twenty-two degrees at the start. A little wind at kilometre twelve, and I have spoken to it.” He has made you coffee, without caffeine, because it is late, and he has been thinking about that. “And after that?” you ask. “After that,” he says, and puts his head on your shoulder, “fine. For years. I have checked.”', bonds: { ryan: 3 } } },
      { id: 'all', label: 'Everyone, as always', win: { title: 'Why you climb', text: 'They come one by one, with a chair, with a blanket, with bread. In the end there is no porch left, only people. “So,” says Tom, “why do you climb?” You look at them. The cat is on your lap, the dog is on your feet, and somebody has burnt something. “This,” you say.', bonds: { tom: 2, daniel: 1, anna: 1, emma: 1 } } },
    ],
  },
  {
    id: 'finish', title: 'Eighteen kilometres of light', art: 'finish',
    teaser: 'The start is in ten minutes. You have a number on your chest, and the seventh lamp in your hand.',
    echo: {
      'jack-win': 'There is a key on a string around your neck. It taps against your number.',
      'emma-win': 'Emma is in the second row, next to you. “I like it here,” she says.',
      'anna-win': 'Anna has written the date on the first page. The rest is still white.',
      'ryan-win': 'Twenty-two degrees. Ryan winks at you from the side of the road.',
      'all-win': 'You slept four hours, in a heap, and you have never felt so awake.',
    },
    keep: {
      Compass: 'Your compass has stopped moving. It points at your own feet.',
      'Old photo': 'Your old photo is on the shelf at home. Next to it there is a new one, with nine people, a cat, a dog and a goat.',
      Harmonica: 'Osvaldo has the accordion, and Tom has your harmonica. God help this city.',
      'Lucky sock': 'You are wearing your lucky sock. It has eighteen kilometres left in it, exactly.',
    },
    text: ['Daniel’s radio crackles. “Here is the hut,” says a voice from Patagonia. “The lamp is lit.” “Here is the lake,” says Marta. “Lit.” “Here is Ume. I walked up myself.” Then there is silence, and all of them are listening. On a dark hill far away, Inês is waiting for your flame.'],
    choices: [
      {
        id: 'run-it', label: 'Run all of it', skill: 'vigor', need: 10,
        win: { title: 'The last kilometre', text: 'At every window that you pass, a light goes on. By kilometre ten the whole lagoon has a golden edge. By seventeen you have no legs, only that light. Then the line, and arms, a great many arms. Far away on the hill, a small window lights up. On the radio nobody speaks. Then you hear Inês, very clearly: “Lit.”', bonds: { jack: 1, emma: 1, anna: 1, ryan: 1 } },
        lose: { title: 'Hand to hand', text: 'At kilometre fourteen your leg says no. You sit down on the kerb, and the lamp is still burning. Then Emma is there, and Jack, and a man with a pram. They take you under the arms, and they carry the lamp, and you all cross the line together, last, at midnight. The whole city is still there. On the hill a window lights up.', turn: 'You came last, and it is the best place that you have ever had.', bonds: { jack: 1, emma: 1, tom: 1, ryan: 1 } },
      },
      {
        id: 'calm-run', label: 'Run your own race', skill: 'discipline', need: 10,
        win: { title: 'Nobody behind, nobody ahead', text: 'You do not look at the clock. You look at the water, the windows, the faces. You drink where you said you would drink, and walk where you said you would walk. When you cross the line, the lamp has not even flickered. Up on the hill, Inês lights hers. Nobody on that hill is lost tonight.', bonds: { daniel: 1, anna: 1, tom: 1, emma: 1 } },
        lose: { title: 'A longer race', text: 'You are so calm that you follow the wrong runner, and he is on his way home. It becomes twenty-one kilometres. He gives you water, and his family comes along with candles. You reach the line from the other side. They turn the ribbon around for you. On the hill, a light goes on.', turn: 'Three kilometres more than everybody else. You will talk about it for years.', bonds: { tom: 1, anna: 1, ryan: 1 } },
      },
      { id: 'give-lamp', label: 'Run it together, and pass the lamp around', win: { title: 'Two kilometres each', text: 'Two kilometres each, and the rest of the time you run next to the one who has it. Tom does his in an apron. Daniel does his very slowly, and nobody hurries him. The last two are yours. When you reach the hill, all the windows are lit, and Inês holds the door of the chapel open. “You are late,” she says. “I kept some soup.”', bonds: { jack: 1, tom: 1, emma: 1, anna: 1, ryan: 1, daniel: 1 } } },
    ],
  },
];
