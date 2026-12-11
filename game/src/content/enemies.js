// Foes, their move sets, and the intent each move shows on the comb above their heads.
// A move is pure data the combat engine resolves: damage, block, statuses, healing.
// `pattern` is the turn-by-turn plan; `pattern2` replaces it once a boss drops below half HP.

export const ENEMIES = {
  // ---------- Act 1: The Lower Comb ----------
  'comb-grub': {
    name: 'Comb Grub', maxHp: [22, 27], kind: 'basic', art: 'grub', act: 1,
    pattern: ['gnaw', 'curl', 'gnaw'],
    moves: {
      gnaw: { name: 'Gnaw', intent: 'attack', dmg: 5 },
      curl: { name: 'Curl Up', intent: 'defend', wax: 6 },
    },
  },
  'wax-mite': {
    name: 'Wax Mite', maxHp: [12, 16], kind: 'basic', art: 'mite', act: 1,
    pattern: ['nibble', 'nibble', 'swarm'],
    moves: {
      nibble: { name: 'Nibble', intent: 'attack', dmg: 3 },
      swarm: { name: 'Swarm', intent: 'attack', dmg: 2, times: 3 },
    },
  },
  'stinging-drone': {
    name: 'Stinging Drone', maxHp: [26, 32], kind: 'basic', art: 'wasp', act: 1,
    pattern: ['sting', 'buzz', 'sting', 'fury'],
    moves: {
      sting: { name: 'Sting', intent: 'attack', dmg: 7 },
      buzz: { name: 'Buzz', intent: 'buff', selfStatus: { fervor: 2 } },
      fury: { name: 'Fury', intent: 'attack', dmg: 4, times: 2 },
    },
  },
  'nurse-beetle': {
    name: 'Nurse Beetle', maxHp: [30, 36], kind: 'basic', art: 'beetle', act: 1,
    pattern: ['tend', 'ram', 'tend'],
    moves: {
      tend: { name: 'Tend', intent: 'heal', heal: 6, selfStatus: { nurse: 2 } },
      ram: { name: 'Ram', intent: 'attack', dmg: 9 },
    },
  },
  'glutton-larva': {
    name: 'The Glutton Larva', maxHp: [64, 64], kind: 'elite', art: 'larva', act: 1,
    pattern: ['gorge', 'crush', 'gorge', 'spit-up'],
    moves: {
      gorge: { name: 'Gorge', intent: 'buff', selfStatus: { fervor: 3 }, heal: 8 },
      crush: { name: 'Crush', intent: 'attack', dmg: 13 },
      'spit-up': { name: 'Spit Up', intent: 'attack_debuff', dmg: 6, foeStatus: { waxed: 3 } },
    },
  },
  salka: {
    name: 'Grubmother Salka', maxHp: [150, 150], kind: 'boss', art: 'salka', act: 1,
    pattern: ['brood', 'gnash', 'spit', 'gnash'],
    pattern2: ['frenzy', 'gnash', 'frenzy', 'spit'],
    moves: {
      brood: { name: 'Brood', intent: 'defend', wax: 14, selfStatus: { nurse: 3 } },
      gnash: { name: 'Gnash', intent: 'attack', dmg: 11 },
      spit: { name: 'Acid Spit', intent: 'attack_debuff', dmg: 7, foeStatus: { cracked: 2 } },
      frenzy: { name: 'Frenzy', intent: 'attack', dmg: 5, times: 3 },
    },
  },

  // ---------- Act 2: The Glass Frame ----------
  'pollen-moth': {
    name: 'Pollen Moth', maxHp: [30, 36], kind: 'basic', art: 'moth', act: 2,
    pattern: ['dust', 'flutter', 'dust'],
    moves: {
      dust: { name: 'Dust', intent: 'debuff', foeStatus: { pollen: 3 } },
      flutter: { name: 'Flutter', intent: 'attack', dmg: 6, times: 2 },
    },
  },
  'mantis-cutter': {
    name: 'Mantis Cutter', maxHp: [40, 46], kind: 'basic', art: 'mantis', act: 2,
    pattern: ['cleave', 'whet', 'cleave', 'cleave'],
    moves: {
      cleave: { name: 'Cleave', intent: 'attack', dmg: 8, times: 2 },
      whet: { name: 'Whet', intent: 'buff', selfStatus: { fervor: 2 } },
    },
  },
  'hive-guard': {
    name: 'Hive Guard', maxHp: [52, 58], kind: 'basic', art: 'guard', act: 2,
    pattern: ['shield-bash', 'wall', 'shield-bash'],
    moves: {
      'shield-bash': { name: 'Shield Bash', intent: 'attack_defend', dmg: 8, wax: 8 },
      wall: { name: 'Wall', intent: 'defend', wax: 16, selfStatus: { barbs: 2 } },
    },
  },
  'silk-weaver': {
    name: 'Silk Weaver', maxHp: [54, 54], kind: 'elite', art: 'weaver', act: 2,
    pattern: ['web', 'pierce', 'web', 'pierce'],
    moves: {
      web: { name: 'Web', intent: 'debuff', foeStatus: { waxed: 3, cracked: 2 } },
      pierce: { name: 'Pierce', intent: 'attack', dmg: 10, times: 2 },
    },
  },
  'hornet-captain': {
    name: 'Hornet Captain', maxHp: [60, 60], kind: 'elite', art: 'hornet', act: 2,
    pattern: ['drill', 'call', 'drill', 'drill'],
    moves: {
      drill: { name: 'Drill', intent: 'attack', dmg: 6, times: 3 },
      call: { name: 'Call the Swarm', intent: 'buff', selfStatus: { fervor: 3, barbs: 3 } },
    },
  },
  prince: {
    name: 'The Glasswing Prince', maxHp: [210, 210], kind: 'boss', art: 'prince', act: 2,
    pattern: ['glimmer', 'cascade', 'cut', 'cut'],
    pattern2: ['cascade', 'glimmer', 'cut', 'cut'],
    moves: {
      glimmer: { name: 'Glimmer', intent: 'defend', wax: 18, selfStatus: { fervor: 2 } },
      cascade: { name: 'Cascade', intent: 'attack_debuff', dmg: 9, times: 2, foeStatus: { waxed: 2 } },
      cut: { name: 'Glass Cut', intent: 'attack', dmg: 17 },
    },
  },

  // ---------- Act 3: The Crown Comb ----------
  'chitin-soldier': {
    name: 'Chitin Soldier', maxHp: [58, 64], kind: 'basic', art: 'soldier', act: 3,
    pattern: ['thrust', 'brace', 'thrust'],
    moves: {
      thrust: { name: 'Thrust', intent: 'attack', dmg: 13 },
      brace: { name: 'Brace', intent: 'attack_defend', dmg: 5, wax: 12 },
    },
  },
  'royal-nurse': {
    name: 'Royal Nurse', maxHp: [50, 56], kind: 'basic', art: 'nurse', act: 3,
    pattern: ['salve', 'dose', 'salve'],
    moves: {
      salve: { name: 'Salve', intent: 'defend', wax: 10, selfStatus: { nurse: 4 } },
      dose: { name: 'Dose', intent: 'debuff', foeStatus: { pollen: 4 } },
    },
  },
  'amber-warden': {
    name: 'Amber Warden', maxHp: [70, 76], kind: 'basic', art: 'warden', act: 3,
    pattern: ['seal', 'crush', 'seal'],
    moves: {
      seal: { name: 'Seal', intent: 'defend', wax: 20, selfStatus: { barbs: 3 } },
      crush: { name: 'Crush', intent: 'attack', dmg: 16 },
    },
  },
  'queens-hand': {
    name: "Queen's Hand", maxHp: [78, 78], kind: 'elite', art: 'hand', act: 3,
    pattern: ['sentence', 'guard', 'sentence'],
    moves: {
      sentence: { name: 'Sentence', intent: 'attack_debuff', dmg: 16, foeStatus: { cracked: 3 } },
      guard: { name: 'Guard', intent: 'defend', wax: 22, selfStatus: { fervor: 2 } },
    },
  },
  'wax-revenant': {
    name: 'Wax Revenant', maxHp: [84, 84], kind: 'elite', art: 'revenant', act: 3,
    pattern: ['melt', 'grasp', 'melt'],
    moves: {
      melt: { name: 'Melt', intent: 'attack', dmg: 9, times: 2 },
      grasp: { name: 'Grasp', intent: 'attack_debuff', dmg: 7, foeStatus: { waxed: 4 } },
    },
  },
  vesper: {
    name: 'QUEEN VESPER', maxHp: [340, 340], kind: 'boss', art: 'vesper', act: 3,
    pattern: ['decree', 'sceptre', 'hymn', 'sceptre'],
    pattern2: ['hymn', 'sceptre', 'decree', 'sceptre'],
    moves: {
      decree: { name: 'Decree', intent: 'debuff', foeStatus: { waxed: 3, cracked: 2 }, selfStatus: { fervor: 2 } },
      sceptre: { name: 'Sceptre', intent: 'attack', dmg: 12, times: 2 },
      hymn: { name: 'Hive Hymn', intent: 'attack_defend', dmg: 14, wax: 24, selfStatus: { nurse: 4 } },
    },
  },
};

/** Which foes can appear in a fight, by act and weight. Elites and bosses are drawn separately. */
export const ENCOUNTERS = {
  1: { basic: ['comb-grub', 'wax-mite', 'stinging-drone', 'nurse-beetle'], elite: ['glutton-larva'], boss: 'salka' },
  2: { basic: ['pollen-moth', 'mantis-cutter', 'hive-guard'], elite: ['silk-weaver', 'hornet-captain'], boss: 'prince' },
  3: { basic: ['chitin-soldier', 'royal-nurse', 'amber-warden'], elite: ['queens-hand', 'wax-revenant'], boss: 'vesper' },
};

export const enemyDef = (id) => ENEMIES[id];
