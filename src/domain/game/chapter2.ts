import type { StoryEvent } from './story';

/** The Alps: the lake that went dark, and who puts out the lamps. */
export const CHAPTER_2: readonly StoryEvent[] = [
  {
    id: 'night-train', title: 'The night train', art: 'train',
    teaser: 'Daniel’s map leads to the Alps. So does a slow train, with one ticket missing.',
    echo: {
      'go-win': 'The note from the tin box is in your pocket. On the back, somebody drew a mountain that is not Fitz Roy.',
      'go-lose': 'Your back still hurts from landing on the summit. The bed on this train does not help.',
      'breathe-win': 'The next map was in the tin box, folded around one word: “Alps.”',
      'breathe-lose': 'They woke you up in time for this sunrise, as they promised. It is outside the window of a train.',
      'together-win': 'Daniel’s lamp hangs over your bed and swings with the train. It has not gone out once.',
    },
    love: {
      jack: 'Under the blanket, where nobody can see it, Jack’s hand has found yours.',
      emma: 'There is room for one in the top bed. Emma says that she measured, and that there is room for two.',
      anna: 'Anna is reading to you, very low. She has read the same page three times, and so have you.',
      ryan: 'Ryan has told you the weather in nine countries. He is saving the best one for when you are both awake.',
    },
    text: ['Seven people, seven tickets, one cat. Emma has the top bed, because she got there first. Then the door opens, and the ticket inspector looks at a grey tail that comes out of Jack’s jacket.'],
    choices: [
      {
        id: 'inspector', label: 'Explain the cat to the inspector', skill: 'persuasion', need: 8,
        win: { title: 'First class', text: 'You tell him the whole story, from the cheese to the storm. He sits down in the middle of it. At the end he writes a ticket: “Soup, one, mountain guide.” Soup gets a better seat than you.', bonds: { jack: 1, tom: 1 } },
        lose: { title: 'It is a hat', text: '“It is a hat,” you say. The hat yawns. The inspector looks at the hat, and at you, and writes for a very long time.', turn: 'The whole team gets off three stations early, in the dark.', bonds: { jack: 1, tom: 1 } },
      },
      {
        id: 'corridor', label: 'Look at the person behind him', skill: 'perception', need: 8,
        win: { title: 'Grey gloves', text: 'At the end of the corridor somebody in grey gloves looks at Daniel’s lamp, not at the cat. When you blink, there is only a door that is still moving.', bonds: { anna: 1, daniel: 1 } },
        lose: { title: 'Your own face', text: 'You stare at the stranger in the corridor. The stranger stares back. After a minute, Anna tells you softly that it is a mirror.', turn: 'In the morning, all the matches of the team are gone.', bonds: { anna: 1, ryan: 1 } },
      },
      { id: 'window', label: 'Share the window with Daniel', win: { title: 'Lights in the dark', text: 'He has not been on a train for thirty years. He counts the lit windows that go by, and gives each one a name. “That is all a lamp is,” he says. “A window that waits for somebody.”', bonds: { daniel: 3 } } },
    ],
  },
  {
    id: 'cable-car', title: 'Between two towers', art: 'cable',
    teaser: 'The cable car stops halfway, four hundred metres above the ice. Tom starts to tell jokes.',
    echo: {
      'inspector-win': 'Soup shows its ticket to everyone in Chamonix. It has not paid for a fish since.',
      'inspector-lose': 'You walked half the night beside the rails. Now, finally, something is going to carry you.',
      'corridor-win': 'You look at every pair of gloves in Chamonix. Nobody else is wearing grey.',
      'corridor-lose': 'Nobody has a match. Ryan’s coffee is cold today, and it is still not the worst he has made.',
      'window-win': 'Daniel still names the windows. The small red cabin on the cable, he says, is called Tom.',
    },
    text: ['It swings. Far below, the glacier shows its teeth. The radio says “five minutes”, and it said so an hour ago. Tom has reached the joke about the goat.'],
    choices: [
      {
        id: 'roof', label: 'Climb onto the roof', skill: 'acrobatics', need: 8,
        win: { title: 'A blue rag', text: 'The wind is loud up there. Somebody has pushed a rag into the wheel, carefully, with both hands. You pull it out, and the cabin jumps forward. It was no accident.', bonds: { emma: 2 } },
        lose: { title: 'One boot less', text: 'Half of you is on the roof when it starts to move. The other half has a very bad minute. Emma holds on to your boot, until it is only a boot.', turn: 'Your boot lives on the glacier now.', bonds: { emma: 1, jack: 1 } },
      },
      {
        id: 'calm', label: 'Keep everybody calm', skill: 'discipline', need: 8,
        win: { title: 'Four in, six out', text: '“Breathe in for four,” you say, “and out for six.” After a while the cabin breathes with you. Ryan falls asleep standing up. When it moves again, nobody notices.', bonds: { tom: 2, ryan: 1 } },
        lose: { title: 'The word “fall”', text: '“There is no reason to think about falling,” you say. Until then, nobody had been thinking about it.', turn: 'It takes two hours, and everyone gets out green.', bonds: { tom: 1, ryan: 1 } },
      },
      { id: 'goat', label: 'Ask Tom to finish the joke', win: { title: 'The goat', text: 'It takes twenty minutes and has no end. You laugh so much that the cabin swings. “I tell them because I am afraid of heights,” Tom says, only to you. “I run a hut on a mountain. Tell nobody.”', bonds: { tom: 3 } } },
    ],
  },
  {
    id: 'cheese', title: 'The village that does not talk', art: 'village',
    teaser: 'A village of wood and flowers. Ask about the lamp, and every window closes.',
    echo: {
      'roof-win': 'The blue rag is in your pocket. It smells of smoke and lavender.',
      'roof-lose': 'You arrive with one boot and one bag tied around your foot. People look, but not at the foot.',
      'calm-win': 'Ryan wakes up in the village square, still standing. “Did I miss anything?”',
      'calm-lose': 'Everyone is still a little green. The village is having a cheese festival.',
      'goat-win': 'Tom holds your arm on the way down, and tells the goat joke to a goat.',
    },
    text: ['“There is no lamp,” says the baker. “There was never a lamp,” says the mayor, who was not asked. On the church door there is an old wave, carved in wood, and somebody has tried to sand it away.'],
    choices: [
      {
        id: 'contest', label: 'Win them over at the cheese contest', skill: 'survival', need: 8,
        win: { title: 'The people’s cheese', text: 'You and Tom melt everything you own in one pot. The village goes silent, then asks for bread. After the third plate the baker leans in: “It was in the lake. Before it was a lake.”', bonds: { tom: 2, emma: 1 } },
        lose: { title: 'It moves', text: 'Your cheese will not leave the pot. Then it leaves all at once, with the pot. It takes four men and a cow to get it off the mayor.', turn: 'You are now the most famous people in the village, and it is not good.', bonds: { tom: 2 } },
      },
      {
        id: 'carving', label: 'Study the wave on the door', skill: 'perception', need: 8,
        win: { title: 'Under the paint', text: 'You wash it with snow. Under the wave there are roofs, very small, and a tower with a bell. Anna holds her breath. “It is not a picture of the sea,” she says. “It is a village under water.”', bonds: { anna: 2 } },
        lose: { title: 'Mass at eleven', text: 'You are on your knees with your nose on the door when it opens, and the whole village walks out over you, one by one, saying good morning.', turn: 'You have a footprint on your back, and it is the mayor’s.', bonds: { anna: 1, jack: 1 } },
      },
      { id: 'bench', label: 'Sit on the bench with the oldest woman', win: { title: 'She asks first', text: 'She says nothing for an hour, and you do not either. Then she puts something in your hand: a small brass wick. “If the bells ring tonight,” she says, “do not listen from the bed. Go.”', bonds: { anna: 1, daniel: 1, jack: 1 } } },
    ],
  },
  {
    id: 'bells', title: 'Bells under the lake', art: 'lake',
    teaser: 'At midnight a bell rings, and the only church in the village has none.',
    echo: {
      'contest-win': 'You all go to bed full of cheese. It is not cheese that wakes you up.',
      'contest-lose': 'You sleep in a barn, far from the mayor. At night the cow lifts its head, and listens.',
      'carving-win': 'Anna has drawn the drowned village from memory. She has not slept yet when it starts.',
      'carving-lose': 'Your back hurts too much to sleep, and so you are the first to hear it.',
      'bench-win': 'You sleep in your boots, just in case. The brass wick is in your hand when it starts.',
    },
    keep: {
      Compass: 'Your compass has made up its mind. It points at the tower.',
      'Old photo': 'In your old photo there is a village behind the six people. You had always thought it was a painting.',
      Harmonica: 'The bell has three notes. You can play the fourth.',
      'Lucky sock': 'Your lucky sock is wet. You have not stepped in anything.',
    },
    text: ['The lake is black and does not move. Out of the ice in the middle comes the top of a stone tower, no taller than a chair. The bell is under it, and it rings again. “That is the wave,” says Daniel. “The second lamp.”'],
    choices: [
      {
        id: 'ice', label: 'Walk out over the ice', skill: 'acrobatics', need: 9,
        win: { title: 'One ear on the stone', text: 'You slide more than you walk. When you put your ear on the tower, it is not only the bell: far down, water is running somewhere. There is air down there, and a way in.', bonds: { jack: 1, daniel: 1 } },
        lose: { title: 'Very fresh', text: 'The ice says “crack”, politely. Then it stops being polite. Jack pulls you out by the hood, wraps you in every jacket there is, and does not talk to you until your teeth are quiet.', turn: 'You sneeze at every step, and the lake knows that you are here.', bonds: { jack: 2 } },
      },
      {
        id: 'shore', label: 'Look for who is ringing it', skill: 'perception', need: 8,
        win: { title: 'A rope in the reeds', text: 'There is a rope in the reeds, still shaking. Next to it lies a grey glove. Someone rang the bell and ran, and wanted you to come here tonight.', bonds: { emma: 1, anna: 1 } },
        lose: { title: 'Two frogs', text: 'You hide in the reeds for three hours, wet up to the knees. You catch two frogs and Ryan.', turn: 'Your boots are full of lake.', bonds: { emma: 1, ryan: 1 } },
      },
      { id: 'answer', label: 'Hold up Daniel’s lamp', win: { title: 'An answer', text: 'You lift it as high as you can. The bell stops. On the other shore a window lights up, goes dark, lights up again. “She is alive,” says Daniel, and he has to sit down. “Marta is still alive.”', bonds: { daniel: 2, anna: 1 } } },
    ],
  },
  {
    id: 'crevasse', title: 'The blue mouth', art: 'glacier',
    teaser: 'The short way to the other shore crosses the glacier. Emma goes first, as always. Then she is gone.',
    echo: {
      'ice-win': 'You walk in a line. You still hear the water, far down, when the snow opens.',
      'ice-lose': 'You sneeze. You will say sorry for that sneeze for the rest of your life.',
      'shore-win': 'You are thinking about the grey glove, and not about the snow. So is Emma.',
      'shore-lose': 'Your boots make a sound like soup. Then there is another sound, under Emma.',
      'answer-win': 'Daniel wants to run to that window. You are all walking too fast.',
    },
    love: {
      emma: 'You have never heard her be afraid. She says your name, only once, and very low.',
    },
    text: ['A hole, as wide as a door and blue all the way down. For a moment there is nothing. Then a voice: “I am fine. I am on a shelf. The shelf is not fine.”'],
    choices: [
      {
        id: 'down', label: 'Go down to her', skill: 'vigor', need: 9,
        win: { title: 'Second again', text: 'You climb down into the blue and tie her to you. The shelf falls as you leave it, and you never hear it land. “You are late,” she says into your neck, and does not let go at the top.', bonds: { emma: 3 } },
        lose: { title: 'Two on the shelf', text: 'Now you are both on the shelf. “Good plan,” says Emma. It takes the others until dark to pull you up. You know every freckle on her face by then, and she knows all your songs.', turn: 'A whole day lost, and a rope that nobody trusts any more.', bonds: { emma: 2, jack: 1 } },
      },
      {
        id: 'pull', label: 'Pull with all you have', skill: 'resilience', need: 8,
        win: { title: 'Heavier than she says', text: 'Your heels dig into the ice, and the rope burns, and you do not let go. Her hat comes up, then her face, very white. “I was going to climb out,” she says. Her hands shake until night. You hold one of them.', bonds: { emma: 1, jack: 1, ryan: 1 } },
        lose: { title: 'All together now', text: 'You slide towards the hole on your stomach, slowly, like a seal. Daniel steps on your jacket. Then everyone steps on everyone, and somehow Emma is standing next to you, looking at the pile.', turn: 'Your shoulder hurts, and you lost the tent poles.', bonds: { emma: 1, daniel: 1 } },
      },
      { id: 'talk', label: 'Talk to her while the others get the ropes', win: { title: 'Things you say in a hole', text: '“My grandmother came home from the mountain,” she says from below, “and never ran again. I always thought that if I was fast enough, it could not catch me.” You ask what. “I do not know,” she says. “It is quite slow, really.”', bonds: { emma: 3 } } },
    ],
  },
  {
    id: 'grey-tent', title: 'A guest in the fog', art: 'fog',
    teaser: 'The fog comes up from the lake. Somebody inside it is asking for help.',
    echo: {
      'down-win': 'Emma walks behind you today. She says that it is for the view.',
      'down-lose': 'You both hum the same song all day, and nobody asks.',
      'pull-win': 'Emma’s hand is still in yours when the fog comes.',
      'pull-lose': 'Without poles, the tent is only a big blanket. In the fog, nobody can find even that.',
      'talk-win': 'Emma is slow today, on purpose. “I am trying it,” she says.',
    },
    text: ['A woman with grey hair sits on a stone with a twisted foot. She is called Inês. She has good bread, a quiet voice and one glove. She looks at the lamp for a long time before she looks at any of you.'],
    choices: [
      {
        id: 'foot', label: 'Bandage her foot', skill: 'survival', need: 8,
        win: { title: 'A healthy foot', text: 'You have seen many bad feet this year. This is not one of them. You say nothing and make a beautiful bandage. She looks at you, and she knows that you know.', bonds: { anna: 1, daniel: 1 } },
        lose: { title: 'The wrong foot', text: 'You bandage it so well that nobody can get it off. Then Inês says, kindly, that it was the other one.', turn: 'No more bandages, and she smiles as if she had learnt something.', bonds: { anna: 1, tom: 1 } },
      },
      {
        id: 'question', label: 'Ask about the other glove', skill: 'persuasion', need: 8,
        win: { title: 'Half an answer', text: '“I lost it by the water,” she says. “I lose things by the water.” For a second her face is not calm at all. Then she cuts more bread, and gives you the biggest piece.', bonds: { emma: 1, jack: 1 } },
        lose: { title: 'She asks better', text: 'You start with the glove. An hour later you have told her about your childhood, the lamp, the map and your shoe size. She has told you that she likes bread.', turn: 'Now she knows everything, and you know about bread.', bonds: { ryan: 1, tom: 1 } },
      },
      { id: 'share', label: 'Share your blanket with her', win: { title: 'Teo', text: 'In the night she talks in her sleep: a name, “Teo”, four times. In the morning the blanket is folded on your backpack, with the last of her bread on top. She walks with you, and does not limp.', bonds: { daniel: 1, anna: 2 } } },
    ],
  },
  {
    id: 'marta', title: 'The other shore', art: 'keeper',
    teaser: 'Behind the window that answered lives a woman of eighty-six. She has a boat, and an axe.',
    echo: {
      'foot-win': 'Inês walks behind everybody. You keep one eye on the bandage.',
      'foot-lose': 'Inês walks very well with a foot like a snowball.',
      'question-win': '“By the water,” you think, as you reach the water. Inês has stopped at the trees.',
      'question-lose': 'Inês tells everyone your shoe size. She is really very nice.',
      'share-win': 'You think about that name. When Daniel hears it, he drops his cup.',
    },
    text: ['“You are late, Daniel,” says Marta. “Forty years.” Then she hits him with a towel, and then she holds him. On her table stands a lamp, green and dead. “They needed a dam,” she says. “So they gave us a lake, and took the village. The lamp drowned with it. The fire is still down there, I say. Nobody believes me.”'],
    choices: [
      {
        id: 'wood', label: 'Chop her wood for the winter', skill: 'resilience', need: 8,
        win: { title: 'A mountain of wood', text: 'You chop until the pile is higher than the house. Marta counts it, twice. Then she takes a key from her neck and gives it to you. “For the mine,” she says. “It goes under the water, if your arms are as good as that.”', bonds: { daniel: 1, tom: 1 } },
        lose: { title: 'The chair', text: 'You chop eleven logs, one table leg and the good chair. Marta looks at the chair. “My husband made that,” she says. “I never liked it. Sit on the floor.”', turn: 'Your hands are full of blisters, and dinner is on the floor.', bonds: { tom: 1, emma: 1 } },
      },
      {
        id: 'photo', label: 'Look at the photo over the fire', skill: 'perception', need: 9,
        win: { title: 'Six friends', text: 'Six young people and a lamp each, with an arm around each other. Marta. Daniel. Emma’s grandmother. And a girl with grey eyes, next to a boy who has the same face. You have seen those eyes. They were in the fog.', bonds: { anna: 2, daniel: 1 } },
        lose: { title: 'Down it comes', text: 'You lean in to see better. The photo comes down, and the shelf, and forty years of cups. Marta does not even turn around. “The broom is behind you.”', turn: 'You broke the one thing that you needed to see. Anna will glue it tonight.', bonds: { anna: 1, daniel: 1 } },
      },
      { id: 'believe', label: 'Tell Marta that you believe her', win: { title: 'Somebody does', text: 'She has to look for her handkerchief for a while. “Well,” she says. “Then we need a boat, a rope and somebody who is not afraid of the dark.” She looks at Tom. Tom looks at you.', bonds: { daniel: 2, ryan: 1 } } },
    ],
  },
  {
    id: 'mine', title: 'The mine under the lake', art: 'tunnel',
    teaser: 'The old mine goes under the water. The roof drips, and the map ends at the first corner.',
    echo: {
      'wood-win': 'Marta’s key turns as if it had been waiting.',
      'wood-lose': 'You cannot close your hands. Jack carries your lamp, and complains about it, so that you laugh.',
      'photo-win': 'You tell nobody about the grey eyes yet. Inês walks right in front of you.',
      'photo-lose': 'Anna glued the photo. One face is missing, and it was not missing before.',
      'believe-win': 'Tom is not afraid of the dark, he says, for the ninth time.',
    },
    text: ['Four tunnels, all the same. Water runs behind the walls like somebody who cannot sleep. Daniel’s lamp gets small and blue. “Bad air,” says Ryan. “We have an hour. It could also be less.”'],
    choices: [
      {
        id: 'listen', label: 'Close your eyes and listen', skill: 'perception', need: 9,
        win: { title: 'The third one hums', text: 'Three of the tunnels are silent. The third hums one low note, like a bell that has just been touched. You walk towards it with your hand on the wall, and there are roof tiles in the mud. You are under the village.', bonds: { ryan: 1, anna: 1 } },
        lose: { title: 'Ryan’s stomach', text: 'You follow the low sound through the dark for half an hour. It is Ryan’s stomach. He is terribly sorry. He had thought that it was a train.', turn: 'Half of the good air is gone.', bonds: { ryan: 2 } },
      },
      {
        id: 'crawl', label: 'Go through the narrow one', skill: 'acrobatics', need: 8,
        win: { title: 'Head first', text: 'One arm, one shoulder, breathe out. Behind you Tom says the names of all his soups. Then your hand finds nothing, and it is a room: a kitchen, with the plates still on the wall.', bonds: { emma: 1, tom: 1 } },
        lose: { title: 'Like a cork', text: 'You are stuck. Tom pulls your feet and tells you about the goat, and you have nowhere to go. You laugh, you get smaller, and you come out like a cork, without your trousers.', turn: 'It is cold in the mine without trousers.', bonds: { tom: 2, jack: 1 } },
      },
      { id: 'hand', label: 'Take Tom’s hand in the dark', win: { title: 'Not a word', text: 'You say nothing about it, and neither does he. It is a big hand, and it shakes a little less at every corner. Soup goes ahead with its tail up. In the end it is the cat that finds the kitchen.', bonds: { tom: 3 } } },
    ],
  },
  {
    id: 'drowned', title: 'The room with air', art: 'drowned',
    teaser: 'Under the lake there is a tower, in the tower there is a bell, and in the bell there is a light.',
    echo: {
      'listen-win': 'The note gets louder. It comes from above you, from inside the stone.',
      'listen-lose': 'Ryan has eaten all the bread, to be safe. Now you can hear the real one.',
      'crawl-win': 'Behind the kitchen there are stairs, and the stairs go up, into the tower.',
      'crawl-lose': 'Anna has made you a skirt out of an old curtain. It is actually quite nice.',
      'hand-win': 'Tom is the first one up the stairs. He looks back to see if you saw it.',
    },
    love: {
      anna: 'Anna does not write anything down. She is looking at your face in that light, as if she wanted to learn it by heart.',
      ryan: 'Ryan whispers that in forty years nobody has ever forecast this. Then he puts his forehead on your shoulder.',
    },
    text: ['The water stops at your waist, and above it, inside the great bell, there is air. And in the air, a flame. It is as small as a fingernail, and it has burned here for forty years with nobody to see it.'],
    choices: [
      {
        id: 'carry', label: 'Carry the flame out in your hands', skill: 'discipline', need: 9,
        win: { title: 'Do not sneeze', text: 'You put it on the brass wick and hold it in both hands, like a bird. You do not run. You do not talk. You do not even think loudly. An hour later the wind of the shore touches your face, and it is still burning.', bonds: { daniel: 1, anna: 1, jack: 1 } },
        lose: { title: 'A drop', text: 'A single drop falls from the roof. Tss. For a moment it is the darkest place in the world. Then, very low, somebody blows: there is still a red point on the wick. Ryan breathes on it all the way out.', turn: 'It is almost out, and Ryan is dizzy.', bonds: { daniel: 1, ryan: 1 } },
      },
      {
        id: 'water', label: 'Hold the water back while they go', skill: 'vigor', need: 9,
        win: { title: 'The door holds', text: 'The old wall opens, and you put your back against the door. The water climbs to your chest, to your neck. “Now!” calls Emma, and you swim out with the bell ringing behind you, for the last time.', bonds: { jack: 1, emma: 1, tom: 1 } },
        lose: { title: 'Out with the furniture', text: 'The door does not hold. You leave the mine on a wave, together with two chairs, a wardrobe and Jack, who is holding the lamp over his head and shouting your name.', turn: 'You swallowed a good part of the lake.', bonds: { jack: 2 } },
      },
      { id: 'bell', label: 'Ring the bell first', win: { title: 'For everyone who left', text: 'You ring it once for every house. On the shore, windows open. The baker comes out, and the mayor in his pyjamas, and nobody says that there was never a lamp. They are crying, and they are counting.', bonds: { anna: 1, daniel: 2 } } },
    ],
  },
  {
    id: 'stolen', title: 'What Inês came for', art: 'fog',
    teaser: 'You wake up in the dark. Both lamps are gone, and so is Inês.',
    echo: {
      'carry-win': 'You fell asleep with your hands still in the shape of a bird. They are empty.',
      'carry-lose': 'Ryan slept with his face next to the flame. He wakes up cold.',
      'water-win': 'You were too tired to dream. It is the quiet that wakes you up.',
      'water-lose': 'You cough up a little more lake, and open your eyes. It is too dark.',
      'bell-win': 'The village danced until three. Nobody was watching the lamps.',
    },
    text: ['On Daniel’s bag there is a grey glove, and it is folded, so it is not lost. Up on the ridge two small lights are moving away. “She was one of the six,” says Daniel. He looks a hundred years old. “She was the best of us.”'],
    choices: [
      {
        id: 'chase', label: 'Run after her', skill: 'athletics', need: 9,
        win: { title: 'At the edge', text: 'You catch her where the ridge ends. She holds both lamps over the drop. “Every one of these has cost somebody their life,” she says. “Teo’s was the first.” Then she puts one of them down at your feet, turns, and goes.', bonds: { emma: 2 } },
        lose: { title: 'The cut rope', text: 'The bridge is made of rope, and she has cut one side of it. You cross half of it running and the other half hanging. When you look up, she has stopped. She waits until Emma has your hand. Then she goes.', turn: 'Both lamps are gone, and your knees do not stop shaking.', bonds: { emma: 1, jack: 1 } },
      },
      {
        id: 'call', label: 'Call out the name you know', skill: 'persuasion', need: 9,
        win: { title: 'It stops her', text: '“Teo!” It goes around the whole valley and comes back. The lights stand still. For a long time nobody moves. In the morning you find Daniel’s lamp on the path, lit, with a stone around it against the wind.', bonds: { daniel: 1, anna: 1 } },
        lose: { title: 'The echo', text: 'You shout “Teo!”, and the mountain shouts something else back, and a good deal of snow comes with it. When it is quiet again, the lights are gone. Daniel digs you out with his hands.', turn: 'You have snow in places that you did not know.', bonds: { daniel: 2 } },
      },
      { id: 'daniel', label: 'Stay with Daniel', win: { title: 'The boy with her face', text: '“Teo was her brother,” he says. “Somebody called from the dark, and he went out with the lamp. He found them. They came home, and he did not.” He folds the grey glove. “So I scratched out my name and took his place. She never forgave the lamp.”', bonds: { daniel: 3 } } },
    ],
  },
  {
    id: 'split', title: 'Nobody agrees', art: 'village',
    teaser: 'Half of the team wants to go after her. The other half wants to go home.',
    echo: {
      'chase-win': 'One lamp is back on Marta’s table. Nobody can stop looking at the empty place next to it.',
      'chase-lose': 'There is no lamp on Marta’s table. She has put a potato there, so that it is not empty.',
      'call-win': 'Daniel’s lamp burns in the middle of the table. It does not make anybody friendlier.',
      'call-lose': 'You are drying by the fire when Emma hits the table.',
      'daniel-win': 'Daniel tells it again, to everyone. When he ends, it is quiet, and then it is very loud.',
    },
    text: ['“She lied to us,” says Emma. “She is sad,” says Anna. “She is both,” says Jack, “and I am tired.” Tom misses his hut. Ryan offers coffee, and that makes it worse. Then everyone looks at you.'],
    choices: [
      {
        id: 'speak', label: 'Say what you really think', skill: 'persuasion', need: 9,
        win: { title: 'The short version', text: '“I am afraid too,” you say. “I still want to know how it ends, and I want to know it with you.” It is not a great speech. Emma pushes the bread over to Anna. Anna cuts it in seven.', bonds: { jack: 1, emma: 1, anna: 1, tom: 1 } },
        lose: { title: 'It comes out in the wrong order', text: 'You wanted to start with something kind and end with the truth. You start with the truth. Three doors close, one after the other, and Marta says that these are good doors.', turn: 'Tonight everybody sleeps in a different corner.', bonds: { anna: 1, jack: 1 } },
      },
      {
        id: 'walk', label: 'Say nothing yet, and go for a walk', skill: 'discipline', need: 8,
        win: { title: 'One by one', text: 'You walk around the lake, slowly. After a while Emma is next to you, then Ryan, then the others. Nobody says sorry. By the end you are all throwing stones at the same piece of ice.', bonds: { ryan: 1, emma: 2 } },
        lose: { title: 'They thought you had left', text: 'You walk for so long that they come looking for you, shouting, with torches and the mayor. You are very sorry. You were only looking at a duck.', turn: 'The whole village has a cold now.', bonds: { ryan: 1, tom: 1 } },
      },
      { id: 'cook', label: 'Cook for everybody', win: { title: 'Marta’s big pot', text: 'You put seven things in the pot, one from each of them. It should not work. They eat out of it standing up, all at once, and Tom says that his hut can wait. “It is a hut,” he says. “It is very good at waiting.”', bonds: { tom: 2, ryan: 1, anna: 1 } } },
    ],
  },
  {
    id: 'lake-night', title: 'The night on the ice', art: 'stars',
    teaser: 'Tomorrow the village lights the lake. Tonight the ice is a mirror, and there are blankets.',
    echo: {
      'speak-win': 'Everyone is kind today, and a bit shy about it.',
      'speak-lose': 'The doors opened again, one by one. Somebody had put a biscuit in front of yours.',
      'walk-win': 'Seven sets of footprints go around the lake. By now they are frozen, and they will stay all winter.',
      'walk-lose': 'Everybody has a scarf and a red nose. The duck is fine.',
      'cook-win': 'The pot is empty. Marta has asked for the recipe, and nobody can remember it.',
    },
    text: ['You lie on the ice with stars over you and stars under you. It is so quiet that you can hear the lake think. Who do you lie next to?'],
    choices: [
      { id: 'jack', label: 'Next to Jack', win: { title: 'The end of the sentence', text: '“I had a sentence,” he says, “on that other mountain, and I forgot the end of it.” He turns his head. “It was that I would like to go wherever you go. Also when it is only to buy bread.” You kiss him, and he forgets it again.', bonds: { jack: 3 } } },
      { id: 'emma', label: 'Next to Emma', win: { title: 'Slowly', text: '“I timed it,” she says. “From here to the shore takes eleven minutes, if I run.” She does not move. Her cold nose finds your neck. “Let us see how long it takes if we do not go at all.”', bonds: { emma: 3 } } },
      { id: 'anna', label: 'Next to Anna', win: { title: 'No name for it', text: 'She shows you the stars her grandmother knew: the boat, the crocodile, the three sisters. “And that one?” you ask. “That one has no story yet,” she says. She moves closer. “I am working on it.”', bonds: { anna: 3 } } },
      { id: 'ryan', label: 'Next to Ryan', win: { title: 'The forecast', text: '“Tonight, minus nine,” he says to the sky. “No wind. Light snow after three. And a very high chance,” and here his voice gets small, “that I am in love.” You ask him how sure he is. “Ninety-eight per cent,” he says. “I have checked the instruments.”', bonds: { ryan: 3 } } },
      { id: 'daniel', label: 'Next to Daniel and Marta', win: { title: 'Two old friends', text: 'They argue about a dance in 1979. Then they stop, and he hums, and she knows the words. Soup is asleep on your feet. When the song ends, Marta says: “Again.” You think that forty years is not so long, if somebody remembers the song.', bonds: { daniel: 3 } } },
    ],
  },
  {
    id: 'wave', title: 'The lake lights up', art: 'lakelight',
    teaser: 'The whole village is standing on the shore, and everyone is holding something that can burn.',
    echo: {
      'jack-win': 'Jack has bought bread. You went with him.',
      'emma-win': 'Emma arrives last this evening. She is so proud that she tells everybody.',
      'anna-win': 'Anna has given the star a name. She says that you will have to earn it.',
      'ryan-win': '“Ninety-nine,” says Ryan, when he sees you.',
      'daniel-win': 'Marta is wearing the dress from 1979. Daniel has walked into a door.',
    },
    text: ['Marta’s lamp needs a flame, and it needs somebody to bring it to the top of the drowned tower. The ice is thin now. Spring is very close. She holds it out to you. “You believed me,” she says.'],
    choices: [
      {
        id: 'cross', label: 'Cross the thin ice', skill: 'acrobatics', need: 9,
        win: { title: 'One light, then all', text: 'You put your feet down like a cat. At the tower you set the lamp on the stone, and behind you, one by one, two hundred lights go on along the shore, and all of them again in the lake. Marta’s village is there, under your feet, lit up.', bonds: { jack: 1, daniel: 1, emma: 1 } },
        lose: { title: 'By boat, then', text: 'You go through at the third step. So the whole village breaks the ice with spoons, chairs and the mayor’s sledge, and you arrive by boat, soaked, with everybody singing. Marta says that it is much better like this.', turn: 'You will smell of lake until summer.', bonds: { jack: 1, tom: 1, ryan: 1 } },
      },
      {
        id: 'fire', label: 'Build a fire big enough to see from the ridge', skill: 'survival', need: 9,
        win: { title: 'Somebody sees it', text: 'It burns until morning. When only the embers are left, there is a letter under a stone, and nobody saw who put it there. Inside there is a photo of a volcano covered in snow, and one line: “If you must light them all, come and see what it cost.”', bonds: { anna: 1, emma: 1, daniel: 1 } },
        lose: { title: 'The mayor’s hat', text: 'The fire is very big. It takes the bench, the fence and the mayor’s hat. In the ashes, where the hat was, you find a postcard that did not burn: a volcano, and one line. “Come and see what it cost.”', turn: 'You owe this village a bench, a fence and a hat.', bonds: { anna: 1, tom: 1 } },
      },
      { id: 'marta', label: 'Go with Marta', win: { title: 'Home', text: 'She has not been out there since the water came. You row, and she tells you who lived where: the baker, her sister, the man who only played one song. At the tower she lights the lamp herself. “There,” she says to the lake. “Now you can find the door.”', bonds: { daniel: 1, anna: 1, ryan: 1 } } },
    ],
  },
];
