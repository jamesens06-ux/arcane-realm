import { create } from 'zustand';
import { BUILDINGS, RESEARCH_TREE, UPGRADES, PRESTIGE_TREE, EVENTS } from '../config/gameConfig';
import { generateArtifact, RARITIES, FORGE_COST_MANA } from '../config/artifacts';

const SAVE_KEY = 'arcane_realm_v2';

function randEventDelay() { return 30 + Math.random() * 60; }

// ── Effect accumulator ───────────────────────────────────────
function blankMults() {
  return {
    goldMulti: 1, manaMulti: 1, clickMulti: 1,
    buildingMulti: {},
    buildingDiscount: 0,
    researchDiscount: 0,
    critChance: 0, critMulti: 2,
    autoClickPerSec: 0,
    essenceMulti: 1,
    carryMana: 0,
    offlineEfficiency: 0.5,
    startResearchTier: 0,
    clickIncomePct: 0,
    artifactSlots: 0,
    artifactPower: 0,
    artifactsUnlocked: false,
    forgeUnlocked: false,
  };
}

function applyEffect(eff, m) {
  if (!eff) return;
  if (eff.all)       { m.goldMulti *= eff.all; m.manaMulti *= eff.all; }
  if (eff.goldMulti) m.goldMulti *= eff.goldMulti;
  if (eff.manaMulti) m.manaMulti *= eff.manaMulti;
  if (eff.clickMulti) m.clickMulti *= eff.clickMulti;
  if (eff.buildingBonus) {
    for (const [id, v] of Object.entries(eff.buildingBonus)) {
      m.buildingMulti[id] = (m.buildingMulti[id] || 1) * v;
    }
  }
  if (eff.buildingDiscount)  m.buildingDiscount  = Math.min(0.8, m.buildingDiscount + eff.buildingDiscount);
  if (eff.researchDiscount)  m.researchDiscount  = Math.min(0.8, m.researchDiscount + eff.researchDiscount);
  if (eff.critChance)        m.critChance        = Math.min(0.9, m.critChance + eff.critChance);
  if (eff.critMulti)         m.critMulti         = Math.max(m.critMulti, eff.critMulti);
  if (eff.autoClick)         m.autoClickPerSec  += eff.autoClick;
  if (eff.essenceMulti)      m.essenceMulti     *= eff.essenceMulti;
  if (eff.carryMana)         m.carryMana         = Math.min(1, m.carryMana + eff.carryMana);
  if (eff.offlineEfficiency) m.offlineEfficiency = Math.max(m.offlineEfficiency, eff.offlineEfficiency);
  if (eff.startResearchTier) m.startResearchTier = Math.max(m.startResearchTier, eff.startResearchTier);
  if (eff.clickIncomePct)    m.clickIncomePct    = Math.max(m.clickIncomePct, eff.clickIncomePct);
  if (eff.artifactSlots)     m.artifactSlots    += eff.artifactSlots;
  if (eff.artifactPower)     m.artifactPower    += eff.artifactPower;
  if (eff.unlockArtifacts)   m.artifactsUnlocked = true;
  if (eff.artifactForge)     m.forgeUnlocked     = true;
}

function applyArtifactBonuses(equippedArtifacts, allArtifacts, powerBonus, m) {
  const pm = 1 + powerBonus;
  for (const id of equippedArtifacts) {
    const art = allArtifacts.find(a => a.id === id);
    if (!art) continue;
    const s = art.stats;
    if (s.allBonus)   { m.goldMulti *= 1 + s.allBonus * pm; m.manaMulti *= 1 + s.allBonus * pm; }
    if (s.goldBonus)  m.goldMulti  *= 1 + s.goldBonus  * pm;
    if (s.manaBonus)  m.manaMulti  *= 1 + s.manaBonus  * pm;
    if (s.clickBonus) m.clickMulti *= 1 + s.clickBonus  * pm;
    if (s.buildingBonus) {
      for (const [bid, v] of Object.entries(s.buildingBonus)) {
        m.buildingMulti[bid] = (m.buildingMulti[bid] || 1) * (1 + v * pm);
      }
    }
  }
}

// Research affects use a slightly different shape — normalise them
function researchEffect(affects) {
  const e = {};
  if (affects.all)      e.all = affects.all;
  if (affects.allGold)  e.goldMulti = affects.allGold;
  if (affects.allMana)  e.manaMulti = affects.allMana;
  if (affects.click)    e.clickMulti = affects.click;
  if (affects.building) e.buildingBonus = { [affects.building]: affects.multiplier };
  if (affects.clickIncomePercent) e.clickIncomePct = affects.clickIncomePercent;
  return e;
}

export function computeMultipliers(research, prestigeTree, upgrades, activeEvent, equippedArtifacts = [], allArtifacts = [], achievementBonuses = INITIAL_ACH_BONUSES) {
  const m = blankMults();

  // Achievement bonuses (additive pool → single multiplier)
  if (achievementBonuses.allBonus)   { m.goldMulti *= 1 + achievementBonuses.allBonus;   m.manaMulti  *= 1 + achievementBonuses.allBonus; }
  if (achievementBonuses.goldBonus)  m.goldMulti  *= 1 + achievementBonuses.goldBonus;
  if (achievementBonuses.manaBonus)  m.manaMulti  *= 1 + achievementBonuses.manaBonus;
  if (achievementBonuses.clickBonus) m.clickMulti *= 1 + achievementBonuses.clickBonus;

  for (const id of research) {
    const def = RESEARCH_TREE.find(r => r.id === id);
    if (def) applyEffect(researchEffect(def.affects), m);
  }
  for (const id of prestigeTree) {
    const def = PRESTIGE_TREE.find(n => n.id === id);
    if (def) applyEffect(def.effect, m);
  }
  for (const id of upgrades) {
    const def = UPGRADES.find(u => u.id === id);
    if (def) applyEffect(def.effect, m);
  }
  if (activeEvent) applyEffect(activeEvent.effect, m);

  // Artifacts applied after all other multipliers
  applyArtifactBonuses(equippedArtifacts, allArtifacts, m.artifactPower, m);

  return m;
}

export function computeProduction(buildings, research, prestigeTree, upgrades, activeEvent) {
  const m = computeMultipliers(research, prestigeTree, upgrades, activeEvent);
  let goldPerSec = 0, manaPerSec = 0;
  for (const b of BUILDINGS) {
    const count = buildings[b.id] || 0;
    if (!count) continue;
    const bm = (m.buildingMulti[b.id] || 1);
    goldPerSec += (b.production.gold || 0) * count * bm * m.goldMulti;
    manaPerSec += (b.production.mana || 0) * count * bm * m.manaMulti;
  }
  return { goldPerSec, manaPerSec };
}

export function getRawBuildingCost(id, count) {
  const b = BUILDINGS.find(x => x.id === id);
  return Math.ceil(b.baseCost * Math.pow(b.costMultiplier, count));
}

function computePrestigeGain(totalGoldEarned, essenceMulti) {
  return Math.max(1, Math.floor(Math.sqrt(totalGoldEarned / 1_000_000) * essenceMulti));
}

// ── Upgrade unlock check ─────────────────────────────────────
export function isUpgradeUnlocked(def, { totalClicks, buildings }) {
  const u = def.unlock;
  if (!u) return true;
  if (u.clicks && totalClicks < u.clicks) return false;
  if (u.totalBuildings) {
    const total = Object.values(buildings).reduce((a, b) => a + b, 0);
    if (total < u.totalBuildings) return false;
  }
  if (u.building) {
    for (const [id, need] of Object.entries(u.building)) {
      if ((buildings[id] || 0) < need) return false;
    }
  }
  return true;
}

const INITIAL_ACH_BONUSES = { goldBonus: 0, manaBonus: 0, clickBonus: 0, allBonus: 0 };

const INITIAL = {
  resources: { gold: 0, mana: 0, essence: 0 },
  buildings: {},
  research: [],
  upgrades: [],
  prestigeTree: [],
  prestigeCount: 0,
  totalGoldEarned: 0,
  totalClicks: 0,
  activeEvent: null,
  eventTimer: 0,
  nextEventIn: randEventDelay(),
  eventLog: [],
  prestigeUnlocked: false,
  autoClickAccum: 0,
  artifacts: [],
  equippedArtifacts: [],
  achievements: [],
  achievementBonuses: { ...INITIAL_ACH_BONUSES },
  toastQueue: [],
};

const useGameStore = create((set, get) => ({
  ...INITIAL,

  // ── Derived helpers ─────────────────────────────────────────
  getMults() {
    const s = get();
    return computeMultipliers(s.research, s.prestigeTree, s.upgrades, s.activeEvent, s.equippedArtifacts, s.artifacts, s.achievementBonuses);
  },
  getProduction() {
    const s = get();
    const m = computeMultipliers(s.research, s.prestigeTree, s.upgrades, s.activeEvent, s.equippedArtifacts, s.artifacts);
    let goldPerSec = 0, manaPerSec = 0;
    for (const b of BUILDINGS) {
      const count = s.buildings[b.id] || 0;
      if (!count) continue;
      const bm = (m.buildingMulti[b.id] || 1);
      goldPerSec += (b.production.gold || 0) * count * bm * m.goldMulti;
      manaPerSec += (b.production.mana || 0) * count * bm * m.manaMulti;
    }
    return { goldPerSec, manaPerSec };
  },
  getClickPower() {
    const s = get();
    const m = get().getMults();
    const { goldPerSec } = get().getProduction();
    let base = 1;
    if (m.clickIncomePct > 0) base = Math.max(1, goldPerSec * m.clickIncomePct);
    // Crit
    if (m.critChance > 0 && Math.random() < m.critChance) base *= m.critMulti;
    return base * m.clickMulti;
  },
  getBuildingCost(id) {
    const m = get().getMults();
    const raw = getRawBuildingCost(id, get().buildings[id] || 0);
    return Math.ceil(raw * (1 - m.buildingDiscount));
  },
  getResearchCost(id) {
    const def = RESEARCH_TREE.find(r => r.id === id);
    if (!def) return {};
    const discount = get().getMults().researchDiscount;
    return { mana: Math.ceil((def.cost.mana || 0) * (1 - discount)) };
  },
  canResearch(id) {
    const { research, resources } = get();
    if (research.includes(id)) return false;
    const def = RESEARCH_TREE.find(r => r.id === id);
    if (!def || !def.requires.every(r => research.includes(r))) return false;
    const cost = get().getResearchCost(id);
    return resources.mana >= (cost.mana || 0);
  },
  isResearchAvailable(id) {
    const { research } = get();
    if (research.includes(id)) return false;
    const def = RESEARCH_TREE.find(r => r.id === id);
    return def?.requires.every(r => research.includes(r)) ?? false;
  },
  getPrestigeGain() {
    const s = get();
    const { essenceMulti } = get().getMults();
    return computePrestigeGain(s.totalGoldEarned, essenceMulti);
  },
  canBuyPrestigeNode(id) {
    const s = get();
    if (s.prestigeTree.includes(id)) return false;
    const def = PRESTIGE_TREE.find(n => n.id === id);
    if (!def) return false;
    if (!def.requires.every(r => s.prestigeTree.includes(r))) return false;
    return s.resources.essence >= def.cost;
  },
  isPrestigeNodeAvailable(id) {
    const s = get();
    if (s.prestigeTree.includes(id)) return false;
    const def = PRESTIGE_TREE.find(n => n.id === id);
    return def?.requires.every(r => s.prestigeTree.includes(r)) ?? false;
  },

  // ── Actions ─────────────────────────────────────────────────
  click() {
    const power = get().getClickPower();
    set(s => ({
      resources: { ...s.resources, gold: s.resources.gold + power },
      totalGoldEarned: s.totalGoldEarned + power,
      totalClicks: s.totalClicks + 1,
    }));
  },

  buyBuilding(id) {
    const cost = get().getBuildingCost(id);
    if (get().resources.gold < cost) return;
    set(s => ({
      resources: { ...s.resources, gold: s.resources.gold - cost },
      buildings: { ...s.buildings, [id]: (s.buildings[id] || 0) + 1 },
    }));
  },

  doResearch(id) {
    if (!get().canResearch(id)) return;
    const cost = get().getResearchCost(id);
    set(s => ({
      resources: { ...s.resources, mana: s.resources.mana - (cost.mana || 0) },
      research: [...s.research, id],
      prestigeUnlocked: s.prestigeUnlocked || id === 'essence_extraction',
    }));
  },

  buyUpgrade(id) {
    const def = UPGRADES.find(u => u.id === id);
    if (!def || get().upgrades.includes(id)) return;
    const { resources } = get();
    if (def.cost.gold && resources.gold < def.cost.gold) return;
    if (def.cost.mana && resources.mana < def.cost.mana) return;
    set(s => ({
      resources: {
        ...s.resources,
        gold: s.resources.gold - (def.cost.gold || 0),
        mana: s.resources.mana - (def.cost.mana || 0),
      },
      upgrades: [...s.upgrades, id],
    }));
  },

  buyPrestigeNode(id) {
    if (!get().canBuyPrestigeNode(id)) return;
    const def = PRESTIGE_TREE.find(n => n.id === id);
    set(s => ({
      resources: { ...s.resources, essence: s.resources.essence - def.cost },
      prestigeTree: [...s.prestigeTree, id],
    }));
  },

  forgeArtifact() {
    const s = get();
    if (s.resources.mana < FORGE_COST_MANA) return null;
    const art = generateArtifact();
    set(prev => ({
      resources: { ...prev.resources, mana: prev.resources.mana - FORGE_COST_MANA },
      artifacts: [...prev.artifacts, art],
      eventLog: [
        { text: `${art.icon} Forged: ${RARITIES[art.rarity].name} ${art.name}!`, time: Date.now(), type: art.rarity === 'legendary' || art.rarity === 'epic' ? 'prestige' : 'info' },
        ...prev.eventLog.slice(0, 49),
      ],
    }));
    return art;
  },

  equipArtifact(id) {
    const s = get();
    const m = get().getMults();
    const slots = m.artifactSlots;
    if (s.equippedArtifacts.includes(id)) return;
    const newEquipped = [...s.equippedArtifacts];
    if (newEquipped.length >= slots) newEquipped.shift(); // drop oldest
    newEquipped.push(id);
    set({ equippedArtifacts: newEquipped });
  },

  unequipArtifact(id) {
    set(s => ({ equippedArtifacts: s.equippedArtifacts.filter(x => x !== id) }));
  },

  sacrificeArtifact(id) {
    const s = get();
    const art = s.artifacts.find(a => a.id === id);
    if (!art) return;
    const r = RARITIES[art.rarity];
    set(prev => ({
      artifacts: prev.artifacts.filter(a => a.id !== id),
      equippedArtifacts: prev.equippedArtifacts.filter(x => x !== id),
      resources: {
        ...prev.resources,
        mana: prev.resources.mana + r.sacrificeMana,
        essence: prev.resources.essence + r.sacrificeEssence,
      },
      eventLog: [
        { text: `🔥 Sacrificed ${art.name}: +${r.sacrificeMana}🔮${r.sacrificeEssence ? ` +${r.sacrificeEssence}✨` : ''}`, time: Date.now(), type: 'info' },
        ...prev.eventLog.slice(0, 49),
      ],
    }));
  },

  prestige() {
    const s = get();
    const essenceGain = get().getPrestigeGain();
    const m = get().getMults();
    const carryMana = s.resources.mana * m.carryMana;
    const startResearch = RESEARCH_TREE.filter(r => r.tier <= m.startResearchTier).map(r => r.id);

    set(prev => ({
      resources: { gold: 0, mana: carryMana, essence: prev.resources.essence + essenceGain },
      buildings: {},
      research: startResearch,
      upgrades: [],
      prestigeCount: prev.prestigeCount + 1,
      totalGoldEarned: 0,
      activeEvent: null,
      nextEventIn: randEventDelay(),
      prestigeUnlocked: startResearch.includes('essence_extraction'),
      autoClickAccum: 0,
      eventLog: [
        { text: `✨ Ascended! Gained ${essenceGain} Essence. Prestige #${prev.prestigeCount + 1}`, time: Date.now(), type: 'prestige' },
        ...prev.eventLog.slice(0, 49),
      ],
    }));
  },

  // ── Game loop tick ───────────────────────────────────────────
  tick(dt) {
    const s = get();
    const { goldPerSec, manaPerSec } = computeProduction(
      s.buildings, s.research, s.prestigeTree, s.upgrades, s.activeEvent
    );
    const m = computeMultipliers(s.research, s.prestigeTree, s.upgrades, s.activeEvent);

    let { activeEvent, eventTimer, nextEventIn, eventLog, autoClickAccum } = s;
    let newLog = eventLog;
    let newTimer = eventTimer - dt;
    let newActive = activeEvent;

    if (newActive && newTimer <= 0) {
      newLog = [{ text: `${newActive.icon} ${newActive.name} ended.`, time: Date.now(), type: 'event_end' }, ...newLog.slice(0, 49)];
      newActive = null;
      newTimer = 0;
    }
    let newNextIn = nextEventIn - dt;
    if (!newActive && newNextIn <= 0) {
      const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      newActive = ev;
      newTimer = ev.duration;
      newNextIn = randEventDelay();
      newLog = [{ text: `${ev.icon} ${ev.name}: ${ev.description}`, time: Date.now(), type: 'event' }, ...newLog.slice(0, 49)];
    }

    // Auto-click accumulation
    let goldFromAuto = 0;
    let clicksFromAuto = 0;
    if (m.autoClickPerSec > 0) {
      const newAccum = autoClickAccum + m.autoClickPerSec * dt;
      const wholeClicks = Math.floor(newAccum);
      autoClickAccum = newAccum - wholeClicks;
      if (wholeClicks > 0) {
        // Auto-clicks use base click power without crit
        const baseClick = m.clickIncomePct > 0 ? Math.max(1, goldPerSec * m.clickIncomePct) : 1;
        goldFromAuto = baseClick * m.clickMulti * wholeClicks;
        clicksFromAuto = wholeClicks;
      }
    } else {
      autoClickAccum = 0;
    }

    set(prev => ({
      resources: {
        ...prev.resources,
        gold: prev.resources.gold + goldPerSec * dt + goldFromAuto,
        mana: prev.resources.mana + manaPerSec * dt,
      },
      totalGoldEarned: prev.totalGoldEarned + goldPerSec * dt + goldFromAuto,
      totalClicks: prev.totalClicks + clicksFromAuto,
      activeEvent: newActive,
      eventTimer: Math.max(0, newTimer),
      nextEventIn: newNextIn,
      eventLog: newLog,
      autoClickAccum,
    }));
  },

  // ── Persistence ──────────────────────────────────────────────
  async save() {
    const s = get();
    const data = {
      resources: s.resources,
      buildings: s.buildings,
      research: s.research,
      upgrades: s.upgrades,
      prestigeTree: s.prestigeTree,
      prestigeCount: s.prestigeCount,
      totalGoldEarned: s.totalGoldEarned,
      totalClicks: s.totalClicks,
      prestigeUnlocked: s.prestigeUnlocked,
      artifacts: s.artifacts,
      equippedArtifacts: s.equippedArtifacts,
      achievements: s.achievements,
      achievementBonuses: s.achievementBonuses,
      savedAt: Date.now(),
    };
    if (window.electronAPI) {
      await window.electronAPI.saveGame(data);
    } else {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    }
  },

  async load() {
    try {
      let d;
      if (window.electronAPI) {
        d = await window.electronAPI.loadGame();
        if (!d) return;
      } else {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return;
        d = JSON.parse(raw);
      }
      const offlineSecs = Math.min((Date.now() - (d.savedAt || Date.now())) / 1000, 3600);

      const state = {
        resources: d.resources || { gold: 0, mana: 0, essence: 0 },
        buildings: d.buildings || {},
        research: d.research || [],
        upgrades: d.upgrades || [],
        prestigeTree: d.prestigeTree || [],
        prestigeCount: d.prestigeCount || 0,
        totalGoldEarned: d.totalGoldEarned || 0,
        totalClicks: d.totalClicks || 0,
        prestigeUnlocked: d.prestigeUnlocked || false,
        artifacts: d.artifacts || [],
        equippedArtifacts: d.equippedArtifacts || [],
        achievements: d.achievements || [],
        achievementBonuses: d.achievementBonuses || { ...INITIAL_ACH_BONUSES },
        nextEventIn: randEventDelay(),
        eventLog: [],
      };

      if (offlineSecs > 5) {
        const mults = computeMultipliers(state.research, state.prestigeTree, state.upgrades, null);
        const { goldPerSec, manaPerSec } = computeProduction(
          state.buildings, state.research, state.prestigeTree, state.upgrades, null
        );
        const eff = mults.offlineEfficiency;
        const earned = goldPerSec * offlineSecs * eff;
        state.resources = {
          ...state.resources,
          gold: state.resources.gold + earned,
          mana: state.resources.mana + manaPerSec * offlineSecs * eff,
        };
        state.totalGoldEarned += earned;
        state.eventLog = [{ text: `💤 Offline ${Math.floor(offlineSecs)}s — earned ${Math.round(earned)} gold (${Math.round(eff*100)}% efficiency)`, time: Date.now(), type: 'info' }];
      }

      set(state);
    } catch { /* ignore corrupt saves */ }
  },

  unlockAchievement(id, achDef) {
    set(s => {
      if (s.achievements.includes(id)) return {};
      const r = achDef.reward || {};
      const newBonuses = {
        goldBonus:  (s.achievementBonuses.goldBonus  || 0) + (r.goldBonus  || 0),
        manaBonus:  (s.achievementBonuses.manaBonus  || 0) + (r.manaBonus  || 0),
        clickBonus: (s.achievementBonuses.clickBonus || 0) + (r.clickBonus || 0),
        allBonus:   (s.achievementBonuses.allBonus   || 0) + (r.allBonus   || 0),
      };
      return {
        achievements: [...s.achievements, id],
        achievementBonuses: newBonuses,
        resources: r.essenceGrant
          ? { ...s.resources, essence: s.resources.essence + r.essenceGrant }
          : s.resources,
        toastQueue: [...s.toastQueue, { ...achDef, id }],
      };
    });
  },

  popToast() {
    set(s => ({ toastQueue: s.toastQueue.slice(1) }));
  },

  async hardReset() {
    if (window.electronAPI) {
      await window.electronAPI.saveGame(null);
    } else {
      localStorage.removeItem(SAVE_KEY);
    }
    set({ ...INITIAL, nextEventIn: randEventDelay() });
  },
}));

export default useGameStore;
