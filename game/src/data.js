// data.js — facts and tuning for Mochi and the Midnight Pantry.
// Only constants live here: layout, dialogue lines, puzzle steps and the
// fixed seed, so every run paints the same kitchen and the screenshots
// stay reproducible.

export const GAME_TITLE = 'Mochi and the Midnight Pantry';
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const SEED = 7;
export const WALK_SPEED = 230; // pixels per second
export const TOTAL_STEPS = 5;

// Fixed-seed RNG (mulberry32) so star twinkle and dust motes are stable.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Hotspot layout. walkX/walkY is where Mochi stops to use the hotspot.
export const HOTSPOTS = [
  { id: 'yarn', label: 'Yarn Ball', verb: 'take', x: 380, y: 618, r: 42, walkX: 430, walkY: 622 },
  { id: 'kiko', label: 'Kiko the Kitten', verb: 'talk', x: 500, y: 606, r: 52, walkX: 560, walkY: 622 },
  { id: 'suki', label: 'Suki the Old Cat', verb: 'talk', x: 872, y: 528, r: 56, walkX: 800, walkY: 622 },
  { id: 'pantry', label: 'Pantry Door', verb: 'use', x: 1052, y: 330, r: 78, walkX: 950, walkY: 622 },
  { id: 'milk', label: 'Milk Bottle', verb: 'take', x: 640, y: 392, r: 36, walkX: 640, walkY: 622 },
  { id: 'bowl', label: 'Milk Bowl', verb: 'use', x: 758, y: 648, r: 40, walkX: 700, walkY: 640 },
  { id: 'fish', label: 'Golden Fish', verb: 'take', x: 1052, y: 208, r: 44, walkX: 950, walkY: 622 },
  { id: 'window', label: 'Moonlit Window', verb: 'look', x: 196, y: 196, r: 80, walkX: 300, walkY: 622 },
];

export const VERB_CURSORS = {
  look: 'help',
  talk: 'pointer',
  take: 'grab',
  use: 'crosshair',
};

// What Suki says. She remembers what Mochi has done: the line changes
// after every step of the puzzle chain.
export const SUKI_LINES = {
  start: 'Suki: "Midnight already, little one? The pantry holds the Golden Fish — but my old bones guard it."',
  yarn: 'Suki: "A ball of yarn? Kiko has been chasing that all evening. He sits on something shiny, you know."',
  key: 'Suki: "The Brass Key! So Kiko was hiding it. The pantry door will open now — but not the top shelf."',
  pantry: 'Suki: "The pantry stands open. The Golden Fish gleams up there... but first, a drop of Moon Milk for an old cat?"',
  milk: 'Suki: "Ahh, Moon Milk, still cold from the bottle. You are a kind kitten, Mochi. The shelf is yours."',
  done: 'Suki: "The Golden Fish is yours, Mochi. Dawn will find us both well fed."',
};

export const KIKO_LINES = {
  idle: 'Kiko: "Mew! Mew! I am the fastest kitten in the kitchen!"',
  yarn: 'Kiko: "YARN! Mine mine mine! ...oh. Something shiny fell out from under me. Take it!"',
  after: 'Kiko: "Wheee! The yarn is the best toy ever! Go on, Mochi, get the fish!"',
};

export const NARRATION = {
  yarnTaken: 'You take the soft red Yarn Ball. Kiko watches it with wide eyes.',
  keyFound: 'Kiko bats the yarn away — and a Brass Key clatters out from under his paws!',
  pantryOpen: 'The Brass Key turns with a soft click. The pantry door swings open!',
  pantryLocked: 'The pantry door is locked tight. Suki watches you from her cushion.',
  milkTaken: 'You take the cold Milk Bottle from the counter.',
  bowlFilled: 'You pour Moon Milk into the bowl. It glows faintly blue in the dark.',
  sukiDrinks: 'Suki laps up the Moon Milk and purrs. "The top shelf is yours, little one."',
  fishTaken: 'You take the Golden Fish! It smells of the sea and of victory.',
  windowLook: 'The moon is high and round. Dawn is still hours away — plenty of time.',
  needYarn: 'Kiko is too quick to catch. Something soft and red might slow him down...',
  needKey: 'Locked. A small brass keyhole glints in the dark.',
  needMilk: 'Suki guards the top shelf. An old cat can always be tempted by Moon Milk.',
  bowlEmpty: 'The bowl is empty. It needs milk — cold milk, from the bottle on the counter.',
  fishGuarded: 'Suki is still watching the shelf. She wants her Moon Milk first.',
  wrongItem: 'That does not work here. The story wants something else.',
};

export const OBJECTIVE_TEXT = 'Steal the Golden Fish from the pantry before dawn';
export const WIN_TITLE = 'The Golden Fish is yours!';
export const WIN_TEXT = 'Mochi pads home with the Golden Fish, Suki purring behind him and Kiko tangled happily in yarn. Dawn will find three full cats and one very proud one.';
