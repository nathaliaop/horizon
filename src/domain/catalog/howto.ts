import type { Id } from '../types';

export type Muscle = 'Chest' | 'Front shoulders' | 'Side shoulders' | 'Rear shoulders' | 'Triceps' | 'Biceps' | 'Lats' | 'Upper back' | 'Lower back' | 'Core' | 'Quads' | 'Glutes' | 'Hamstrings' | 'Calves';
/** Something to adjust before the first set. `mine` parts have a number worth remembering. */
export interface Part { name: string; how: string; mine?: true }
export interface HowTo {
  /** The side of the body the picture shows. */
  view: 'front' | 'back';
  main: readonly Muscle[];
  also: readonly Muscle[];
  /** In order: get in place, move, come back. The second one is repeated while they rest. */
  cues: readonly [string, string, string];
  /** What often goes wrong, and what to do about it. */
  fix: readonly [string, string];
  machine?: true;
  setup: readonly Part[];
}

/** A short demonstration for each move, checked to be the right one. Theirs replaces it when they paste a link. */
export const VIDEOS: Readonly<Record<Id, { id: string; by: string }>> = {
  u1a: { id: 'b_r_LW4HEcM', by: 'Andrew Kwong' },
  u1b: { id: 'a9vQ_hwIksU', by: 'Andrew Kwong' },
  u2a: { id: '8hzVLzu-RJk', by: 'nutritioneering' },
  u2b: { id: 'qLZU6Fl2sI4', by: 'KevTheTrainer' },
  u3a: { id: 'l4rYJJH22Mk', by: 'KevTheTrainer' },
  u3b: { id: 'rPsb1mbyr1o', by: 'Mike P' },
  u4a: { id: '9jDBuGN5Qn4', by: 'Vie Athletics' },
  u4b: { id: 'EENOW49g804', by: 'Vivian Ngo' },
  l1a: { id: 'Tae3aeJe5Ks', by: 'Andrew Kwong' },
  l1b: { id: 'wqMYwk_-P14', by: 'Christina Dorner' },
  l2a: { id: 'xdbEG3xGLI8', by: 'Andrew Kwong' },
  l2b: { id: '67OkMb6Vwo0', by: 'Academia Fits Club' },
  l3a: { id: 'niCncaxgs-U', by: 'The Setup' },
  l3b: { id: 'hglQExHCM9Q', by: 'Vivian Ngo' },
  l4: { id: 'jqWq3OKtkQo', by: 'Rasta Coach' },
  deadbug: { id: 'o4GKiEoYClI', by: 'Pursuit Physical Therapy' },
  plank: { id: 'iNbH7_edNI8', by: 'Runna' },
  birddog: { id: '_1j_HWknGLg', by: 'AARP Answers' },
  balance: { id: '7SF7AYh2_Yw', by: 'Coury & Buehler Physical Therapy' },
  hip: { id: 'm51AZSXMvEA', by: 'The Active Life' },
  openbook: { id: 'EHZJns1bXPM', by: 'The Active Life' },
  chest: { id: 'YAtrTy1C2Fs', by: 'Melissa Cormier' },
  lat: { id: '4GC-AxmODCw', by: 'James Kohler' },
  flexor: { id: 'F55tzqJggAY', by: 'Cara Giusti, PT, DPT' },
  ham: { id: 'F0-NWILvl_g', by: 'Orillia Sports Medicine And Rehabilitation' },
  glute: { id: 'hY9p4v3LZ-4', by: 'Axon Health' },
  calf: { id: 'V1BIsor93LQ', by: 'YST Exercises' },
};

export const HOW_TO: Readonly<Record<Id, HowTo>> = {
  chest: { view: 'front', main: ['Chest'], also: ['Front shoulders'],
    cues: ['Forearm on the door frame, elbow at shoulder height.', 'Step through until the front of your chest pulls, and breathe slowly.', 'Step back, then switch sides.'],
    fix: ['Pinching in the shoulder?', 'Put your elbow a little lower and lean in less.'],
    setup: [] },
  lat: { view: 'back', main: ['Lats'], also: ['Upper back'],
    cues: ['Hold a post at hip height with one hand, arm straight.', 'Sit your hips back and away until your side pulls.', 'Come up slowly, then switch sides.'],
    fix: ['Feel it only in your arm?', 'Turn your chest a little toward the floor and push your hips further back.'],
    setup: [] },
  flexor: { view: 'front', main: ['Quads'], also: ['Core'],
    cues: ['One knee on something soft, the other foot in front.', 'Squeeze the glute of the back leg, then move your hips forward a little.', 'Hold still, then switch legs.'],
    fix: ['Lower back arching?', 'Tuck your hips under first. A small move is enough.'],
    setup: [] },
  ham: { view: 'back', main: ['Hamstrings'], also: ['Calves'],
    cues: ['Heel on a bench or a step, knee almost straight.', 'Lean forward from your hips with a long back.', 'Come up slowly, then switch legs.'],
    fix: ['Feel it behind the knee?', 'Bend the knee a little, or use a lower step.'],
    setup: [] },
  glute: { view: 'back', main: ['Glutes'], also: ['Lower back'],
    cues: ['On your back, one ankle over the other knee.', 'Hold the lower thigh and bring it toward you.', 'Let go slowly, then switch legs.'],
    fix: ['Shoulders lifting?', 'Rest your head on a cushion, or hold a towel around the thigh.'],
    setup: [] },
  calf: { view: 'back', main: ['Calves'], also: [],
    cues: ['Hands on the wall, one foot well behind you.', 'Back knee straight, heel down, and lean in.', 'Hold still, then switch legs.'],
    fix: ['Heel coming up?', 'Bring the back foot a little closer to the wall.'],
    setup: [] },
  deadbug: { view: 'front', main: ['Core'], also: [],
    cues: ['On your back, arms up, knees over your hips.', 'Lower the opposite arm and leg slowly, breathing out.', 'Come back, then switch sides.'],
    fix: ['Lower back lifting?', 'Do not lower your leg so far. Your back stays flat on the floor.'],
    setup: [] },
  plank: { view: 'front', main: ['Core'], also: ['Glutes', 'Side shoulders'],
    cues: ['Elbow under your shoulder, feet together.', 'Lift your hips into a straight line from head to feet.', 'Keep breathing, and do not roll forward or back.'],
    fix: ['Hips dropping?', 'Bend your knees and hold from there.'],
    setup: [] },
  birddog: { view: 'back', main: ['Core', 'Glutes'], also: ['Lower back', 'Upper back'],
    cues: ['Hands under your shoulders, knees under your hips.', 'Reach out the opposite arm and leg, no higher than your back. Hold 2 seconds.', 'Come back slowly, then switch sides.'],
    fix: ['Feel it in your lower back?', 'Keep your leg lower and look at the floor.'],
    setup: [] },
  balance: { view: 'front', main: ['Glutes'], also: ['Quads'],
    cues: ['Stand tall on one foot, close to a wall.', 'Knee soft, hips level, eyes on one point.', 'Hold, then switch legs.'],
    fix: ['Too easy?', 'Close your eyes, with the wall in reach.'],
    setup: [] },
  hip: { view: 'back', main: ['Glutes'], also: [],
    cues: ['Sit with both knees bent at 90 degrees, one in front and one to the side.', 'Sit tall and swing both knees to the other side.', 'Go slowly, and stop if anything pinches.'],
    fix: ['Hard to sit tall?', 'Lean on your hands behind you.'],
    setup: [] },
  openbook: { view: 'back', main: ['Upper back'], also: [],
    cues: ['On your side, knees bent and stacked, arms straight in front.', 'Open the top arm to the other side and follow it with your eyes.', 'Breathe out, then close again.'],
    fix: ['Hips rolling too?', 'Open less. Your knees stay where they are.'],
    setup: [] },
  u1a: { view: 'back', main: ['Triceps'], also: ['Core'],
    cues: ['One dumbbell in both hands, straight up over your head.', 'Bend only your elbows and lower it behind your head.', 'Stretch, then push back up until your arms are straight.'],
    fix: ['Elbows opening?', 'Point them at the ceiling and forward. Go lighter if needed.'],
    setup: [] },
  u1b: { view: 'front', main: ['Chest'], also: ['Front shoulders'], machine: true,
    cues: ['Back on the pad, chest up, elbows at shoulder height.', 'Bring your arms together in front of you and squeeze for 1 second.', 'Open slowly, until your hands are in line with your chest.'],
    fix: ['Feel it only in your shoulders?', 'Lower the seat or do not open so far.'],
    setup: [{ name: 'Seat', how: 'Handles at the height of your chest.', mine: true }, { name: 'Arms', how: 'The starting hole that stretches without pulling on your shoulders.', mine: true }] },
  u2a: { view: 'back', main: ['Lats'], also: ['Upper back', 'Biceps'], machine: true,
    cues: ['Chest up, lean back only a little.', 'Drive your elbows down and pull the bar to your upper chest.', 'Let the bar rise slowly until your arms are long.'],
    fix: ['Feel it only in your arms?', 'Loosen your grip and think of your elbows. Go lighter if needed.'],
    setup: [{ name: 'Thigh pad', how: 'Snug on your legs, so you do not lift off.', mine: true }, { name: 'Seat', how: 'Feet flat on the floor.', mine: true }, { name: 'Bar', how: 'Hands about shoulder width, or a little closer.' }] },
  u2b: { view: 'front', main: ['Front shoulders'], also: ['Side shoulders', 'Triceps', 'Core'],
    cues: ['Feet hip width, belly and glutes tight.', 'Press up until your arms are almost straight.', 'Lower until the dumbbells are at ear height.'],
    fix: ['Lower back arching?', 'Squeeze your glutes and pull your ribs down. Go lighter if needed.'],
    setup: [] },
  u3a: { view: 'front', main: ['Biceps'], also: [], machine: true,
    cues: ['Stand close to the machine, elbows by your sides.', 'Curl the bar up without moving your elbows.', 'Lower for 3 seconds, until your arms are long.'],
    fix: ['Swinging your body?', 'Go lighter, and keep your shoulders still.'],
    setup: [{ name: 'Pulley', how: 'All the way down.', mine: true }, { name: 'Bar', how: 'Straight bar, hands shoulder width, palms up.' }] },
  u3b: { view: 'front', main: ['Side shoulders'], also: ['Front shoulders', 'Biceps'], machine: true,
    cues: ['Stand close, bar in front of your thighs.', 'Lead with your elbows and pull up to the middle of your chest.', 'Lower slowly, keeping the bar close to your body.'],
    fix: ['Shoulders pinching?', 'Hold the bar wider and stop lower, with your elbows under your shoulders.'],
    setup: [{ name: 'Pulley', how: 'All the way down.', mine: true }, { name: 'Bar', how: 'Palms facing you, hands shoulder width.' }] },
  u4a: { view: 'back', main: ['Lats', 'Upper back'], also: ['Rear shoulders', 'Lower back'],
    cues: ['Hold the plate with both hands, hips back, back flat.', 'Pull it to your belly, elbows close to your body.', 'Lower it until your arms are long, without rounding your back.'],
    fix: ['Feel it in your lower back?', 'Bend your knees more and stand a little taller.'],
    setup: [] },
  u4b: { view: 'front', main: ['Core'], also: [], machine: true,
    cues: ['Lie down, hold the handles, lower back on the pad.', 'Breathe out and curl your ribs towards your hips.', 'Come back slowly, without letting the weight rest.'],
    fix: ['Neck pulling?', 'Look at the ceiling. Your belly does the work, not your arms.'],
    setup: [{ name: 'Legs', how: 'Knees bent, feet or shins firm on the support.', mine: true }, { name: 'Handles', how: 'Close to your head, without stretching for them.', mine: true }] },
  l1a: { view: 'front', main: ['Quads'], also: [], machine: true,
    cues: ['Back on the pad, hold the handles.', 'Straighten your legs and squeeze for 1 second.', 'Lower for 3 seconds, without letting the weight rest.'],
    fix: ['Knees complaining?', 'Do not bend them so far at the bottom, and go lighter.'],
    setup: [{ name: 'Backrest', how: 'Knees in line with the round joint of the machine.', mine: true }, { name: 'Ankle pad', how: 'Just above your feet.', mine: true }] },
  l1b: { view: 'back', main: ['Hamstrings', 'Glutes'], also: ['Lower back'],
    cues: ['Soft knees, dumbbells touching your thighs.', 'Push your hips back and slide the dumbbells down your legs.', 'Stop when your legs pull, then squeeze your glutes to stand.'],
    fix: ['Feel it in your lower back?', 'Keep the dumbbells on your legs and do not go so low.'],
    setup: [] },
  l2a: { view: 'back', main: ['Hamstrings'], also: [], machine: true,
    cues: ['Back against the pad, hold the handles.', 'Curl your heels down and under the seat.', 'Come back slowly until your legs are almost straight.'],
    fix: ['Hips lifting?', 'Tighten the thigh pad and go lighter.'],
    setup: [{ name: 'Backrest', how: 'Knees in line with the round joint of the machine.', mine: true }, { name: 'Ankle pad', how: 'Just above your heels.', mine: true }, { name: 'Thigh pad', how: 'Snug, just above your knees.', mine: true }] },
  l2b: { view: 'front', main: ['Quads', 'Glutes'], also: ['Core'],
    cues: ['Dumbbell at your chest, feet shoulder width.', 'Go down, come up a little, go down again.', 'Only then stand up. That is one rep.'],
    fix: ['Heels lifting?', 'Turn your feet out a little and do not go so low.'],
    setup: [] },
  l3a: { view: 'back', main: ['Calves'], also: [], machine: true,
    cues: ['Shoulders under the pads, balls of your feet on the edge.', 'Rise as high as you can and hold for 1 second.', 'Lower slowly until your calves stretch.'],
    fix: ['Knees bending?', 'Keep them straight but soft. Only your ankles move.'],
    setup: [{ name: 'Feet', how: 'Hip width, heels off the edge of the platform.' }, { name: 'Safety stops', how: 'Unlock before the first rep, lock after the last.' }] },
  l3b: { view: 'front', main: ['Quads', 'Glutes'], also: ['Hamstrings'], machine: true,
    cues: ['Back and hips flat on the pad, shoulders under the supports.', 'Sit down until your knees reach about 90 degrees.', 'Push through the middle of your feet, without locking your knees.'],
    fix: ['Knees complaining?', 'Move your feet higher on the platform.'],
    setup: [{ name: 'Feet', how: 'Shoulder width, in the middle of the platform.' }, { name: 'Safety stops', how: 'Just past your lowest point.', mine: true }] },
  l4: { view: 'front', main: ['Core'], also: ['Quads', 'Front shoulders'],
    cues: ['Hands on a step or box, body in a straight line.', 'Bring one knee to your chest, then switch legs.', 'Keep your hips low and your belly tight.'],
    fix: ['Hips going up?', 'Slow down, or use a higher box.'],
    setup: [{ name: 'Box', how: 'Knee height. Higher is easier.', mine: true }] },
};

/** The part of a YouTube address that names the video. Null for anything else. */
export const youtubeId = (link: string): string | null => {
  try {
    const u = new URL(link);
    const host = u.hostname.replace(/^(www|m)\./, '');
    const id = host === 'youtu.be' ? u.pathname.slice(1) : host === 'youtube.com' ? u.searchParams.get('v') ?? /^\/(?:shorts|embed|live)\/([^/]+)/.exec(u.pathname)?.[1] : null;
    return id && /^[\w-]{6,20}$/.test(id) ? id : null;
  } catch { return null; }
};
/** What they pasted as a web address, or null. Only http and https get through. */
export const webLink = (text: string): string | null => {
  const raw = text.trim();
  if (!raw || /\s/.test(raw)) return null;
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : null;
  } catch { return null; }
};
/** The parts of the machine they set with a number of their own. */
export const adjustable = (how: HowTo) => how.setup.filter((p) => p.mine);
