export const RARITIES = {
  common:    { name: 'Common',    color: '#9ca3af', glow: '#9ca3af40', weight: 50, scale: 1.0,  sacrificeMana: 20,   sacrificeEssence: 0 },
  uncommon:  { name: 'Uncommon',  color: '#22c55e', glow: '#22c55e40', weight: 28, scale: 1.8,  sacrificeMana: 60,   sacrificeEssence: 0 },
  rare:      { name: 'Rare',      color: '#3b82f6', glow: '#3b82f640', weight: 15, scale: 3.0,  sacrificeMana: 200,  sacrificeEssence: 0 },
  epic:      { name: 'Epic',      color: '#a855f7', glow: '#a855f740', weight: 6,  scale: 5.0,  sacrificeMana: 800,  sacrificeEssence: 1 },
  legendary: { name: 'Legendary', color: '#f59e0b', glow: '#f59e0b50', weight: 1,  scale: 9.0,  sacrificeMana: 3000, sacrificeEssence: 5 },
};

// Base stat ranges (multiplied by rarity scale)
const B = {
  goldBonus:    [0.04, 0.08],
  manaBonus:    [0.04, 0.08],
  clickBonus:   [0.06, 0.12],
  allBonus:     [0.015, 0.03],
  buildingGold: [0.08, 0.15],
  buildingMana: [0.08, 0.15],
};

export const ARTIFACT_TEMPLATES = [
  // Pure Gold
  { id: 'golden_ring',    name: 'Golden Ring',        icon: '💍', minRarity: 'common',    primaryStat: 'goldBonus',    range: B.goldBonus },
  { id: 'ancient_coin',   name: 'Ancient Coin',        icon: '🪙', minRarity: 'common',    primaryStat: 'goldBonus',    range: B.goldBonus },
  { id: 'miners_sigil',   name: "Miner's Sigil",       icon: '⛏️', minRarity: 'uncommon',  primaryStat: 'goldBonus',    range: B.goldBonus, secondary: { stat: 'buildingGold', target: 'mine' } },
  // Pure Mana
  { id: 'mana_crystal',   name: 'Mana Crystal',        icon: '🔮', minRarity: 'common',    primaryStat: 'manaBonus',    range: B.manaBonus },
  { id: 'void_gem',       name: 'Void Gem',             icon: '💎', minRarity: 'uncommon',  primaryStat: 'manaBonus',    range: B.manaBonus },
  { id: 'moon_stone',     name: 'Moon Stone',           icon: '🌙', minRarity: 'rare',      primaryStat: 'manaBonus',    range: B.manaBonus, secondary: { stat: 'manaBonus', range: B.manaBonus } },
  // Click
  { id: 'arcane_tome',    name: 'Arcane Tome',          icon: '📖', minRarity: 'common',    primaryStat: 'clickBonus',   range: B.clickBonus },
  { id: 'mage_staff',     name: 'Mage Staff',           icon: '🪄', minRarity: 'uncommon',  primaryStat: 'clickBonus',   range: B.clickBonus },
  { id: 'thunder_amulet', name: 'Thunder Amulet',       icon: '⚡', minRarity: 'rare',      primaryStat: 'clickBonus',   range: B.clickBonus, secondary: { stat: 'goldBonus', range: B.goldBonus } },
  // All bonus
  { id: 'dragon_scale',   name: 'Dragon Scale',         icon: '🐉', minRarity: 'rare',      primaryStat: 'allBonus',     range: B.allBonus },
  { id: 'phoenix_feather',name: 'Phoenix Feather',      icon: '🔥', minRarity: 'rare',      primaryStat: 'allBonus',     range: B.allBonus },
  // Hybrid / building specific
  { id: 'market_seal',    name: 'Market Seal',          icon: '🏪', minRarity: 'uncommon',  primaryStat: 'goldBonus',    range: B.goldBonus, secondary: { stat: 'buildingGold', target: 'market' } },
  { id: 'tower_shard',    name: 'Tower Shard',          icon: '🗼', minRarity: 'uncommon',  primaryStat: 'manaBonus',    range: B.manaBonus, secondary: { stat: 'buildingMana', target: 'tower' } },
  { id: 'library_quill',  name: 'Library Quill',        icon: '🖊️', minRarity: 'rare',      primaryStat: 'manaBonus',    range: B.manaBonus, secondary: { stat: 'clickBonus',  range: B.clickBonus } },
  // Epic+
  { id: 'chaos_orb',      name: 'Chaos Orb',            icon: '🌀', minRarity: 'epic',      primaryStat: 'allBonus',     range: B.allBonus },
  { id: 'arcane_heart',   name: 'Arcane Heart',         icon: '❤️', minRarity: 'epic',      primaryStat: 'allBonus',     range: B.allBonus, secondary: { stat: 'clickBonus', range: B.clickBonus } },
  // Legendary only
  { id: 'time_crystal',   name: 'Hourglass of Ages',    icon: '⏳', minRarity: 'legendary', primaryStat: 'allBonus',     range: B.allBonus },
  { id: 'divine_crown',   name: 'Divine Crown',         icon: '👑', minRarity: 'legendary', primaryStat: 'allBonus',     range: B.allBonus, secondary: { stat: 'goldBonus',  range: B.goldBonus } },
  { id: 'void_heart',     name: 'Void Heart',           icon: '🖤', minRarity: 'legendary', primaryStat: 'allBonus',     range: B.allBonus, secondary: { stat: 'manaBonus',  range: B.manaBonus } },
];

const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

function rollRarity() {
  const total = Object.values(RARITIES).reduce((a, r) => a + r.weight, 0);
  let roll = Math.random() * total;
  for (const [key, r] of Object.entries(RARITIES)) {
    roll -= r.weight;
    if (roll <= 0) return key;
  }
  return 'common';
}

function lerp(a, b, t) { return a + (b - a) * t; }

function rollStat(range, scale) {
  const t = Math.random();
  return Math.round(lerp(range[0], range[1], t) * scale * 100) / 100;
}

export function generateArtifact(rarityOverride) {
  const rarity = rarityOverride || rollRarity();
  const rarityIdx = RARITY_ORDER.indexOf(rarity);
  const scale = RARITIES[rarity].scale;

  // Filter templates valid for this rarity
  const valid = ARTIFACT_TEMPLATES.filter(t =>
    RARITY_ORDER.indexOf(t.minRarity) <= rarityIdx
  );
  const template = valid[Math.floor(Math.random() * valid.length)];

  const stats = {};
  stats[template.primaryStat] = rollStat(template.range, scale);

  // Secondary stat for higher rarities or if template defines it
  if (template.secondary && rarityIdx >= 1) {
    if (template.secondary.target) {
      // Building-specific bonus
      stats['buildingBonus'] = {
        ...(stats.buildingBonus || {}),
        [template.secondary.target]: rollStat(B.buildingGold, scale * 0.6),
      };
    } else {
      stats[template.secondary.stat] = (stats[template.secondary.stat] || 0) +
        rollStat(template.secondary.range, scale * 0.6);
    }
  }

  // Legendary gets an extra stat
  if (rarity === 'legendary') {
    const extraStats = ['goldBonus', 'manaBonus', 'clickBonus'].filter(s => !stats[s]);
    if (extraStats.length) {
      const pick = extraStats[Math.floor(Math.random() * extraStats.length)];
      stats[pick] = rollStat(B.goldBonus, scale * 0.5);
    }
  }

  return {
    id: `art_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    templateId: template.id,
    name: template.name,
    icon: template.icon,
    rarity,
    stats,
  };
}

export function getArtifactDescription(art) {
  const parts = [];
  if (art.stats.allBonus)   parts.push(`+${Math.round(art.stats.allBonus * 100)}% All`);
  if (art.stats.goldBonus)  parts.push(`+${Math.round(art.stats.goldBonus * 100)}% Gold`);
  if (art.stats.manaBonus)  parts.push(`+${Math.round(art.stats.manaBonus * 100)}% Mana`);
  if (art.stats.clickBonus) parts.push(`+${Math.round(art.stats.clickBonus * 100)}% Click`);
  if (art.stats.buildingBonus) {
    for (const [id, v] of Object.entries(art.stats.buildingBonus)) {
      parts.push(`+${Math.round(v * 100)}% ${id[0].toUpperCase() + id.slice(1)}`);
    }
  }
  return parts.join(' · ');
}

export const FORGE_COST_MANA = 200;
