// The Moonpetal card pool: fifteen familiars and six spells, all original.
// A card definition is pure data; battle.js turns definitions into live
// minions and resolves spell effects by the `effect` tag.

export const RARITY_FRAME = {
  common: '#b8c4d8',
  rare: '#4db2ff',
  epic: '#c86bff',
  legend: '#ffb52e',
};

// kind: 'minion' | 'spell'. For spells, `effect` names the resolver and
// `target` says what the player must click: 'enemy' (minion or duelist),
// 'enemyMinion', 'allyMinion', or 'none' (resolves the moment it is cast).
export const CARDS = [
  { id: 'magma-pup',    name: 'Magma Pup',    kind: 'minion', element: 'fire',   cost: 1, atk: 2, hp: 1, rarity: 'common', art: 'pup',     text: 'Rush. Barks embers.',            keyword: 'rush' },
  { id: 'ember-fox',    name: 'Ember Fox',    kind: 'minion', element: 'fire',   cost: 2, atk: 3, hp: 2, rarity: 'rare',   art: 'fox',     text: 'Rush. Nine warm tails.',         keyword: 'rush' },
  { id: 'cinder-drake', name: 'Cinder Drake', kind: 'minion', element: 'fire',   cost: 6, atk: 7, hp: 6, rarity: 'legend', art: 'dragon',  text: 'The festival finale.',           keyword: null },
  { id: 'bubble-cat',   name: 'Bubble Cat',   kind: 'minion', element: 'water',  cost: 2, atk: 2, hp: 3, rarity: 'common', art: 'cat',     text: 'On play: draw a card.',          keyword: 'draw' },
  { id: 'frost-owl',    name: 'Frost Owl',    kind: 'minion', element: 'water',  cost: 3, atk: 3, hp: 3, rarity: 'rare',   art: 'owl',     text: 'On play: Freeze a foe.',         keyword: 'freeze' },
  { id: 'tide-serpent', name: 'Tide Serpent', kind: 'minion', element: 'water',  cost: 4, atk: 4, hp: 6, rarity: 'epic',   art: 'serpent', text: 'Guard. Coils like a tide.',      keyword: 'guard' },
  { id: 'sprout-slime', name: 'Sprout Slime', kind: 'minion', element: 'leaf',   cost: 1, atk: 1, hp: 3, rarity: 'common', art: 'slime',   text: 'Guard. Mostly jelly.',           keyword: 'guard' },
  { id: 'sakura-dryad', name: 'Sakura Dryad', kind: 'minion', element: 'leaf',   cost: 3, atk: 2, hp: 5, rarity: 'rare',   art: 'dryad',   text: 'On play: heal 4.',               keyword: 'heal' },
  { id: 'thorn-bear',   name: 'Thorn Bear',   kind: 'minion', element: 'leaf',   cost: 4, atk: 5, hp: 5, rarity: 'epic',   art: 'bear',    text: 'Guard. Hugs are thorny.',        keyword: 'guard' },
  { id: 'moon-rabbit',  name: 'Moon Rabbit',  kind: 'minion', element: 'light',  cost: 2, atk: 3, hp: 2, rarity: 'common', art: 'rabbit',  text: 'Pounds mochi at dawn.',          keyword: null },
  { id: 'dawn-knight',  name: 'Dawn Knight',  kind: 'minion', element: 'light',  cost: 4, atk: 4, hp: 4, rarity: 'rare',   art: 'knight',  text: 'Shield. First hit negated.',     keyword: 'shield' },
  { id: 'star-phoenix', name: 'Star Phoenix', kind: 'minion', element: 'light',  cost: 5, atk: 5, hp: 4, rarity: 'legend', art: 'phoenix', text: 'Rush. Shield. Reborn bright.',   keyword: 'rushShield' },
  { id: 'void-bat',     name: 'Void Bat',     kind: 'minion', element: 'shadow', cost: 2, atk: 2, hp: 2, rarity: 'common', art: 'bat',     text: 'Lifesteal. Sips moonlight.',     keyword: 'lifesteal' },
  { id: 'gloom-wolf',   name: 'Gloom Wolf',   kind: 'minion', element: 'shadow', cost: 3, atk: 4, hp: 2, rarity: 'rare',   art: 'wolf',    text: 'Howls at the wrong moon.',       keyword: null },
  { id: 'night-witch',  name: 'Night Witch',  kind: 'minion', element: 'shadow', cost: 5, atk: 6, hp: 4, rarity: 'epic',   art: 'witch',   text: 'On play: deal 2 to a foe.',      keyword: 'zap' },

  { id: 'meteor-kiss',   name: 'Meteor Kiss',   kind: 'spell', element: 'fire',   cost: 3, rarity: 'rare',   art: 'meteor',  effect: 'damage', amount: 4, target: 'enemy',       text: 'Deal 4 damage.' },
  { id: 'healing-rain',  name: 'Healing Rain',  kind: 'spell', element: 'water',  cost: 2, rarity: 'common', art: 'rain',    effect: 'healDraw', amount: 6, target: 'none',      text: 'Heal 6. Draw a card.' },
  { id: 'petal-storm',   name: 'Petal Storm',   kind: 'spell', element: 'leaf',   cost: 4, rarity: 'epic',   art: 'storm',   effect: 'aoe', amount: 2, target: 'none',           text: 'Deal 2 to all enemy familiars.' },
  { id: 'star-blessing', name: 'Star Blessing', kind: 'spell', element: 'light',  cost: 2, rarity: 'rare',   art: 'blessing', effect: 'buff', amount: 2, target: 'allyMinion', text: 'Give a familiar +2/+2 and Shield.' },
  { id: 'frozen-lullaby', name: 'Frozen Lullaby', kind: 'spell', element: 'water', cost: 3, rarity: 'rare',  art: 'lullaby', effect: 'freeze', amount: 0, target: 'enemyMinion', text: 'Freeze a familiar. Draw a card.' },
  { id: 'moonlit-draw',  name: 'Moonlit Draw',  kind: 'spell', element: 'shadow', cost: 2, rarity: 'common', art: 'draw',    effect: 'draw', amount: 2, target: 'none',         text: 'Draw 2 cards.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// The player's festival deck: two copies of the staples, one of the legends.
export const PLAYER_DECK = [
  'magma-pup', 'magma-pup', 'ember-fox', 'ember-fox', 'cinder-drake',
  'bubble-cat', 'bubble-cat', 'frost-owl', 'tide-serpent',
  'sprout-slime', 'sprout-slime', 'sakura-dryad', 'thorn-bear',
  'moon-rabbit', 'moon-rabbit', 'dawn-knight', 'star-phoenix',
  'void-bat', 'void-bat', 'gloom-wolf', 'night-witch',
  'meteor-kiss', 'healing-rain', 'petal-storm', 'star-blessing',
  'frozen-lullaby', 'moonlit-draw',
];

// Three duels up the circuit ladder. Each rival leans on different elements,
// so the counter ring matters more the higher you climb.
export const RIVALS = [
  {
    name: 'Pippa', title: 'Pondside Rookie', hp: 24, smart: 0,
    look: { hair: '#3fa7d6', hairStyle: 'twintails', accessory: 'drop', skin: '#ffe3d0', outfit: '#2b7fb8' },
    taunt: 'The pond always wins in the end!',
    deck: ['bubble-cat', 'bubble-cat', 'sprout-slime', 'sprout-slime', 'frost-owl', 'moon-rabbit',
      'void-bat', 'magma-pup', 'tide-serpent', 'healing-rain', 'frozen-lullaby', 'sakura-dryad',
      'bubble-cat', 'gloom-wolf', 'thorn-bear', 'moonlit-draw', 'dawn-knight', 'ember-fox'],
  },
  {
    name: 'Renji', title: 'Ember Dojo Ace', hp: 30, smart: 1,
    look: { hair: '#e8503a', hairStyle: 'spiky', accessory: 'band', skin: '#ffd9bd', outfit: '#a8321f' },
    taunt: 'Feel the heat of the dojo!',
    deck: ['magma-pup', 'magma-pup', 'ember-fox', 'ember-fox', 'gloom-wolf', 'gloom-wolf',
      'meteor-kiss', 'meteor-kiss', 'thorn-bear', 'dawn-knight', 'night-witch', 'cinder-drake',
      'moon-rabbit', 'void-bat', 'petal-storm', 'sakura-dryad', 'star-blessing', 'frost-owl',
      'ember-fox', 'magma-pup'],
  },
  {
    name: 'Lady Nocturne', title: 'Champion of the Circuit', hp: 36, smart: 2,
    look: { hair: '#5b3a9e', hairStyle: 'long', accessory: 'moon', skin: '#f3e2ff', outfit: '#33215e' },
    taunt: 'The moon has already decided.',
    deck: ['void-bat', 'void-bat', 'gloom-wolf', 'gloom-wolf', 'night-witch', 'night-witch',
      'star-phoenix', 'dawn-knight', 'dawn-knight', 'meteor-kiss', 'frozen-lullaby', 'moonlit-draw',
      'tide-serpent', 'thorn-bear', 'cinder-drake', 'petal-storm', 'healing-rain', 'star-blessing',
      'ember-fox', 'frost-owl', 'sakura-dryad', 'moon-rabbit'],
  },
];

export const HERO_LOOK = { hair: '#ff8fb3', hairStyle: 'long', accessory: 'sakura', skin: '#ffe9dc', outfit: '#c94f7c' };
export const HERO_NAME = 'Hana';
