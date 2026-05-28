export const BUILDINGS = [
  { id: 'mine',    name: 'Gold Mine',       icon: '⛏️', description: 'Miners extract gold from the depths.',             baseCost: 15,     production: { gold: 0.1 },   costMultiplier: 1.15, color: '#c9a227', unlockGold: 0 },
  { id: 'farm',    name: 'Golden Farm',     icon: '🌾', description: 'Enchanted fields grow golden crops.',              baseCost: 100,    production: { gold: 0.5 },   costMultiplier: 1.15, color: '#7cb518', unlockGold: 50 },
  { id: 'market',  name: 'Arcane Market',   icon: '🏪', description: 'Trade routes bring wealth and trace mana.',        baseCost: 500,    production: { gold: 3, mana: 0.01 }, costMultiplier: 1.15, color: '#e07a5f', unlockGold: 200 },
  { id: 'tower',   name: 'Wizard Tower',    icon: '🗼', description: 'Wizards channel mana from the ley lines.',         baseCost: 2000,   production: { gold: 10, mana: 0.5 }, costMultiplier: 1.15, color: '#9b72cf', unlockGold: 800 },
  { id: 'well',    name: 'Mana Well',       icon: '🌀', description: 'Ancient wells tap into pure mana springs.',        baseCost: 8000,   production: { gold: 20, mana: 2 },   costMultiplier: 1.15, color: '#3d7ebf', unlockGold: 4000 },
  { id: 'library', name: 'Arcane Library',  icon: '📚', description: 'Ancient tomes generate knowledge and mana.',       baseCost: 25000,  production: { gold: 50, mana: 5 },   costMultiplier: 1.15, color: '#8b5e3c', unlockGold: 12000 },
  { id: 'forge',   name: 'Crystal Forge',   icon: '💎', description: 'Magical crystals amplify all production.',         baseCost: 100000, production: { gold: 150, mana: 15 }, costMultiplier: 1.15, color: '#00b4d8', unlockGold: 50000 },
  { id: 'lair',    name: 'Dragon Lair',     icon: '🐉', description: 'Ancient dragons hoard and generate vast wealth.',  baseCost: 500000, production: { gold: 500, mana: 50 }, costMultiplier: 1.15, color: '#e63946', unlockGold: 250000 },
];

export const RESEARCH_TREE = [
  { id: 'basic_mining',   name: 'Basic Mining',     icon: '⛏️', tier: 1, cost: { mana: 10 }, requires: [], description: 'Mine production ×1.5',               affects: { building: 'mine', multiplier: 1.5 } },
  { id: 'mana_basics',    name: 'Mana Basics',      icon: '🔮', tier: 1, cost: { mana: 10 }, requires: [], description: 'All mana buildings ×1.25',            affects: { allMana: 1.25 } },
  { id: 'sharp_fingers',  name: 'Sharp Fingers',    icon: '👆', tier: 1, cost: { mana: 15 }, requires: [], description: 'Click power ×1.5',                    affects: { click: 1.5 } },
  { id: 'enchanted_soil', name: 'Enchanted Soil',   icon: '🌱', tier: 1, cost: { mana: 20 }, requires: [], description: 'Farm production ×1.5',                affects: { building: 'farm', multiplier: 1.5 } },
  { id: 'deep_drilling',  name: 'Deep Drilling',    icon: '🪨', tier: 2, cost: { mana: 50 }, requires: ['basic_mining'],   description: 'All gold buildings ×1.25', affects: { allGold: 1.25 } },
  { id: 'mana_channeling',name: 'Mana Channeling',  icon: '✨', tier: 2, cost: { mana: 50 }, requires: ['mana_basics'],    description: 'All mana buildings ×1.5',  affects: { allMana: 1.5 } },
  { id: 'golden_touch',   name: 'Golden Touch',     icon: '🤚', tier: 2, cost: { mana: 75 }, requires: ['sharp_fingers'],  description: 'Click power ×2',           affects: { click: 2.0 } },
  { id: 'trade_empire',   name: 'Trade Empire',     icon: '💰', tier: 2, cost: { mana: 60 }, requires: ['enchanted_soil'], description: 'Market production ×2',     affects: { building: 'market', multiplier: 2.0 } },
  { id: 'arcane_mastery', name: 'Arcane Mastery',   icon: '🌟', tier: 3, cost: { mana: 200 }, requires: ['deep_drilling', 'mana_channeling'], description: 'All production ×1.5', affects: { all: 1.5 } },
  { id: 'essence_extraction', name: 'Essence Extraction', icon: '💠', tier: 3, cost: { mana: 300 }, requires: ['arcane_mastery'], description: 'Unlock the Prestige system', affects: { unlock: 'prestige' } },
  { id: 'transcendence',  name: 'Transcendence',    icon: '🌀', tier: 3, cost: { mana: 400 }, requires: ['golden_touch', 'trade_empire'], description: 'Click = 1% of income/s', affects: { clickIncomePercent: 0.01 } },
];

// ── In-run upgrades (reset on prestige) ─────────────────────
export const UPGRADES = [
  // Click
  { id: 'up_click1', name: 'Enchanted Fingers', icon: '✋', cat: 'click',  desc: 'Click power ×2',          cost: { gold: 500 },    effect: { clickMulti: 2 },   unlock: { clicks: 50 } },
  { id: 'up_click2', name: 'Arcane Gauntlets',  icon: '🥊', cat: 'click',  desc: 'Click power ×3',          cost: { gold: 15000 },  effect: { clickMulti: 3 },   unlock: { clicks: 500 } },
  { id: 'up_click3', name: "God's Touch",        icon: '⚡', cat: 'click',  desc: 'Click power ×5',          cost: { gold: 500000 }, effect: { clickMulti: 5 },   unlock: { clicks: 5000 } },
  // Mine
  { id: 'up_mine1',  name: 'Steel Pickaxes',    icon: '⛏️', cat: 'gold',   desc: 'Mine production ×2',      cost: { gold: 300 },    effect: { buildingBonus: { mine: 2 } },    unlock: { building: { mine: 5 } } },
  { id: 'up_mine2',  name: 'Mithril Drills',    icon: '🔩', cat: 'gold',   desc: 'Mine production ×3',      cost: { gold: 8000 },   effect: { buildingBonus: { mine: 3 } },    unlock: { building: { mine: 25 } } },
  { id: 'up_mine3',  name: 'Runic Excavators',  icon: '💠', cat: 'gold',   desc: 'Mine production ×5',      cost: { gold: 500000 }, effect: { buildingBonus: { mine: 5 } },    unlock: { building: { mine: 50 } } },
  // Farm
  { id: 'up_farm1',  name: 'Fertile Soil',      icon: '🌱', cat: 'gold',   desc: 'Farm production ×2',      cost: { gold: 2000 },   effect: { buildingBonus: { farm: 2 } },    unlock: { building: { farm: 5 } } },
  { id: 'up_farm2',  name: 'Enchanted Seeds',   icon: '🌾', cat: 'gold',   desc: 'Farm production ×3',      cost: { gold: 40000 },  effect: { buildingBonus: { farm: 3 } },    unlock: { building: { farm: 25 } } },
  // Market
  { id: 'up_market1',name: 'Trade Guilds',      icon: '🏪', cat: 'gold',   desc: 'Market production ×2',    cost: { gold: 8000 },   effect: { buildingBonus: { market: 2 } },  unlock: { building: { market: 5 } } },
  { id: 'up_market2',name: 'Merchant Empire',   icon: '👑', cat: 'gold',   desc: 'Market production ×3',    cost: { gold: 100000 }, effect: { buildingBonus: { market: 3 } },  unlock: { building: { market: 20 } } },
  // Tower / Mana
  { id: 'up_tower1', name: 'Ley Line Tap',      icon: '🗼', cat: 'mana',   desc: 'Wizard Tower ×2',         cost: { gold: 30000 },  effect: { buildingBonus: { tower: 2 } },   unlock: { building: { tower: 5 } } },
  { id: 'up_well1',  name: 'Deep Springs',      icon: '🌊', cat: 'mana',   desc: 'Mana Well ×2',            cost: { gold: 100000 }, effect: { buildingBonus: { well: 2 } },    unlock: { building: { well: 5 } } },
  { id: 'up_library1',name: 'Ancient Tomes',    icon: '📖', cat: 'mana',   desc: 'Library ×2, Mana ×1.5',   cost: { mana: 100 },    effect: { buildingBonus: { library: 2 }, manaMulti: 1.5 }, unlock: { building: { library: 5 } } },
  { id: 'up_forge1', name: 'Crystal Resonance', icon: '💎', cat: 'special',desc: 'Crystal Forge ×3',         cost: { mana: 300 },    effect: { buildingBonus: { forge: 3 } },   unlock: { building: { forge: 5 } } },
  { id: 'up_lair1',  name: 'Dragon Pact',       icon: '🐉', cat: 'special',desc: 'Dragon Lair ×3',           cost: { mana: 500 },    effect: { buildingBonus: { lair: 3 } },    unlock: { building: { lair: 5 } } },
  // Global
  { id: 'up_global1',name: "Alchemist's Touch", icon: '⚗️', cat: 'special',desc: 'All gold buildings ×1.5',  cost: { gold: 50000 },  effect: { goldMulti: 1.5 },  unlock: { totalBuildings: 30 } },
  { id: 'up_global2',name: 'Arcane Convergence',icon: '🌟', cat: 'special',desc: 'All production ×1.5',      cost: { mana: 200 },    effect: { all: 1.5 },        unlock: { totalBuildings: 60 } },
  { id: 'up_global3',name: "Philosopher's Stone",icon:'💫', cat: 'special',desc: 'All production ×2',         cost: { mana: 1000 },   effect: { all: 2 },          unlock: { totalBuildings: 100 } },
];

// ── Prestige Skill Tree ──────────────────────────────────────
// col 0 = Gold, col 1 = Click, col 2 = Core/Hybrid, col 3 = Mana, col 4 = Essence
export const PRESTIGE_TREE = [
  // Row 0 — Root
  { id: 'pt_core',      col: 2, row: 0, name: 'Arcane Foundation',  icon: '🏛️', cost: 1,  branch: 'core',
    desc: 'All production ×1.1 — the seed of eternal power.',
    effect: { all: 1.1 }, requires: [] },

  // Row 1
  { id: 'pt_gold1',     col: 0, row: 1, name: 'Golden Veins',       icon: '⛏️', cost: 1,  branch: 'gold',
    desc: 'Gold production ×1.3.',
    effect: { goldMulti: 1.3 }, requires: ['pt_core'] },
  { id: 'pt_click1',    col: 1, row: 1, name: 'Nimble Fingers',     icon: '👆', cost: 1,  branch: 'click',
    desc: 'Click power ×1.5.',
    effect: { clickMulti: 1.5 }, requires: ['pt_core'] },
  { id: 'pt_mana1',     col: 3, row: 1, name: 'Mana Attunement',    icon: '🔮', cost: 1,  branch: 'mana',
    desc: 'Mana production ×1.3.',
    effect: { manaMulti: 1.3 }, requires: ['pt_core'] },
  { id: 'pt_ess1',      col: 4, row: 1, name: 'Essence Sense',      icon: '💠', cost: 1,  branch: 'essence',
    desc: 'Prestige Essence gain ×1.5.',
    effect: { essenceMulti: 1.5 }, requires: ['pt_core'] },

  // Row 2
  { id: 'pt_gold2',     col: 0, row: 2, name: 'Rich Deposits',      icon: '💰', cost: 2,  branch: 'gold',
    desc: 'Gold production ×1.5.',
    effect: { goldMulti: 1.5 }, requires: ['pt_gold1'] },
  { id: 'pt_click2',    col: 1, row: 2, name: 'Power Strike',       icon: '⚡', cost: 2,  branch: 'click',
    desc: 'Click power ×2.',
    effect: { clickMulti: 2 }, requires: ['pt_click1'] },
  { id: 'pt_synergy',   col: 2, row: 2, name: 'Arcane Synergy',     icon: '⚗️', cost: 3,  branch: 'core',
    desc: 'Gold ×1.2 and Mana ×1.2 — where paths converge.',
    effect: { goldMulti: 1.2, manaMulti: 1.2 }, requires: ['pt_gold1', 'pt_mana1'] },
  { id: 'pt_mana2',     col: 3, row: 2, name: 'Ley Lines',          icon: '🌐', cost: 2,  branch: 'mana',
    desc: 'Mana production ×1.5.',
    effect: { manaMulti: 1.5 }, requires: ['pt_mana1'] },
  { id: 'pt_ess2',      col: 4, row: 2, name: 'Void Resonance',     icon: '🌟', cost: 3,  branch: 'essence',
    desc: 'Essence gain ×2. Carry 10% mana through prestige.',
    effect: { essenceMulti: 2, carryMana: 0.1 }, requires: ['pt_ess1'] },

  // Row 3
  { id: 'pt_gold3',     col: 0, row: 3, name: 'Midas Touch',        icon: '✋', cost: 4,  branch: 'gold',
    desc: 'Gold production ×2.',
    effect: { goldMulti: 2 }, requires: ['pt_gold2'] },
  { id: 'pt_click3',    col: 1, row: 3, name: 'Critical Strike',    icon: '🎯', cost: 4,  branch: 'click',
    desc: '20% chance to deal ×5 click damage.',
    effect: { critChance: 0.2, critMulti: 5 }, requires: ['pt_click2'] },
  { id: 'pt_economy',   col: 2, row: 3, name: 'Grand Economy',      icon: '🏪', cost: 4,  branch: 'core',
    desc: 'All buildings cost 20% less.',
    effect: { buildingDiscount: 0.2 }, requires: ['pt_synergy'] },
  { id: 'pt_mana3',     col: 3, row: 3, name: 'Arcane Nexus',       icon: '✨', cost: 4,  branch: 'mana',
    desc: 'Mana production ×2.',
    effect: { manaMulti: 2 }, requires: ['pt_mana2'] },
  { id: 'pt_ess3',      col: 4, row: 3, name: 'Essence Mastery',    icon: '🔄', cost: 4,  branch: 'essence',
    desc: 'Essence gain ×2 again (total ×4 with previous). Research costs -25%.',
    effect: { essenceMulti: 2, researchDiscount: 0.25 }, requires: ['pt_ess2'] },

  // Row 4
  { id: 'pt_gold4',     col: 0, row: 4, name: "Dragon's Hoard",     icon: '🐉', cost: 8,  branch: 'gold',
    desc: 'Gold ×3. Dragon Lairs produce ×2.',
    effect: { goldMulti: 3, buildingBonus: { lair: 2 } }, requires: ['pt_gold3'] },
  { id: 'pt_autoclick', col: 1, row: 4, name: 'Storm of Blows',     icon: '🌪️', cost: 8,  branch: 'click',
    desc: 'Auto-click 2 times per second.',
    effect: { autoClick: 2 }, requires: ['pt_click3'] },
  { id: 'pt_timedil',   col: 2, row: 4, name: 'Time Dilation',      icon: '⏳', cost: 5,  branch: 'core',
    desc: 'Offline progress efficiency: 50% → 80%.',
    effect: { offlineEfficiency: 0.8 }, requires: ['pt_economy'] },
  { id: 'pt_mana4',     col: 3, row: 4, name: 'Void Tap',           icon: '🌀', cost: 8,  branch: 'mana',
    desc: 'Mana ×3. Research costs -25% more.',
    effect: { manaMulti: 3, researchDiscount: 0.25 }, requires: ['pt_mana3'] },
  { id: 'pt_omni',      col: 4, row: 4, name: 'Ancient Knowledge',  icon: '📖', cost: 6,  branch: 'essence',
    desc: 'Start each run with all Tier 1 research completed.',
    effect: { startResearchTier: 1 }, requires: ['pt_ess3'] },

  // Row 5
  { id: 'pt_abundance', col: 1, row: 5, name: 'Cosmic Abundance',   icon: '🌌', cost: 15, branch: 'gold',
    desc: 'ALL production ×2. The realm overflows with power.',
    effect: { all: 2 }, requires: ['pt_gold4', 'pt_autoclick'] },
  { id: 'pt_omniscience',col:3, row: 5, name: 'Omniscience',        icon: '👁️', cost: 15, branch: 'mana',
    desc: 'Start with Tier 2 research done. Research costs halved.',
    effect: { startResearchTier: 2, researchDiscount: 0.5 }, requires: ['pt_mana4', 'pt_omni'] },

  // Row 6 — Final
  { id: 'pt_transcend',  col: 2, row: 6, name: 'Transcendent Form', icon: '☀️', cost: 25, branch: 'core',
    desc: 'ALL production ×3. Click = 5% of income/s. You have become the Arcane Realm.',
    effect: { all: 3, clickIncomePct: 0.05 }, requires: ['pt_abundance', 'pt_timedil', 'pt_omniscience'] },

  // ── Artifact Branch (col 5) ─────────────────────────────
  { id: 'pt_relic0',   col: 5, row: 1, name: 'Relic Sense',      icon: '🔍', cost: 2,  branch: 'artifact',
    desc: 'Unlock the Artifact system. Ancient relics hold immense power.',
    effect: { unlockArtifacts: true }, requires: ['pt_core'] },
  { id: 'pt_relic1',   col: 5, row: 2, name: 'Artifact Slot I',  icon: '💍', cost: 3,  branch: 'artifact',
    desc: 'Equip 1 Artifact at a time for permanent stat bonuses.',
    effect: { artifactSlots: 1 }, requires: ['pt_relic0'] },
  { id: 'pt_relic2',   col: 5, row: 3, name: 'Artifact Forge',   icon: '⚒️', cost: 5,  branch: 'artifact',
    desc: 'Forge new artifacts by spending Mana. Rarity is random.',
    effect: { artifactForge: true }, requires: ['pt_relic1'] },
  { id: 'pt_relic3',   col: 5, row: 4, name: 'Artifact Slot II', icon: '💍', cost: 8,  branch: 'artifact',
    desc: 'Equip a second Artifact simultaneously.',
    effect: { artifactSlots: 1 }, requires: ['pt_relic2'] },
  { id: 'pt_relic4',   col: 5, row: 5, name: 'Relic Mastery',    icon: '✨', cost: 12, branch: 'artifact',
    desc: 'All equipped Artifacts are 50% more effective. Unlock 3rd Artifact Slot.',
    effect: { artifactPower: 0.5, artifactSlots: 1 }, requires: ['pt_relic3'] },
];

export const EVENTS = [
  { id: 'mana_surge',      name: 'Mana Surge!',       icon: '🌊', color: '#9b72cf', duration: 30, description: 'All mana production ×3!',    effect: { manaMulti: 3 } },
  { id: 'gold_rush',       name: 'Gold Rush!',         icon: '🪙', color: '#c9a227', duration: 30, description: 'All gold production ×3!',    effect: { goldMulti: 3 } },
  { id: 'ancient_blessing',name: 'Ancient Blessing',  icon: '🙏', color: '#7cb518', duration: 20, description: 'Click power ×5!',            effect: { clickMulti: 5 } },
  { id: 'arcane_storm',    name: 'Arcane Storm',       icon: '⛈️', color: '#e63946', duration: 15, description: 'All production ×0.5!',       effect: { all: 0.5 } },
  { id: 'dragon_blessing', name: "Dragon's Favor",     icon: '🐉', color: '#e07a5f', duration: 25, description: 'All production ×2!',         effect: { all: 2 } },
];

// Branch colors for the skill tree
export const BRANCH_COLORS = {
  gold:     '#c9a227',
  click:    '#e07a5f',
  core:     '#9b72cf',
  mana:     '#3d7ebf',
  essence:  '#00d4ff',
  artifact: '#ff9f43',
};
