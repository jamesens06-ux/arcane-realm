import { useState } from 'react';
import useGameStore from '../store/gameStore';
import { ACHIEVEMENTS, TIERS } from '../config/achievements';
import { fmt } from '../utils/format';

const CATEGORIES = [
  { id: 'all',      label: 'All'       },
  { id: 'gold',     label: '🪙 Gold'    },
  { id: 'click',    label: '👆 Click'  },
  { id: 'build',    label: '⚒️ Build'  },
  { id: 'research', label: '🔬 Research' },
  { id: 'prestige', label: '✨ Prestige' },
  { id: 'artifact', label: '🏺 Artifacts' },
  { id: 'mana',     label: '🔮 Mana'   },
  { id: 'secret',   label: '🕵️ Secret' },
];

function categoryOf(ach) {
  if (ach.hidden)             return 'secret';
  if (ach.id.startsWith('ach_gold')  || ach.id.startsWith('ach_mana'))  return ach.id.startsWith('ach_mana') ? 'mana' : 'gold';
  if (ach.id.startsWith('ach_click')) return 'click';
  if (ach.id.startsWith('ach_build') || ach.id.startsWith('ach_dragon') || ach.id.startsWith('ach_mine')) return 'build';
  if (ach.id.startsWith('ach_res'))   return 'research';
  if (ach.id.startsWith('ach_pres')  || ach.id.startsWith('ach_tree'))  return 'prestige';
  if (ach.id.startsWith('ach_art'))   return 'artifact';
  if (ach.id.startsWith('ach_ess'))   return 'prestige';
  return 'gold';
}

function rewardText(r) {
  if (!r) return null;
  const parts = [];
  if (r.allBonus)     parts.push(`+${Math.round(r.allBonus * 100)}% All Production`);
  if (r.goldBonus)    parts.push(`+${Math.round(r.goldBonus * 100)}% Gold`);
  if (r.manaBonus)    parts.push(`+${Math.round(r.manaBonus * 100)}% Mana`);
  if (r.clickBonus)   parts.push(`+${Math.round(r.clickBonus * 100)}% Click`);
  if (r.essenceGrant) parts.push(`+${r.essenceGrant} Essence`);
  return parts.length ? parts.join(' · ') : null;
}

export default function AchievementsPanel() {
  const achievements      = useGameStore(s => s.achievements);
  const achievementBonuses = useGameStore(s => s.achievementBonuses);
  const [cat, setCat]     = useState('all');

  const totalPoints = achievements.reduce((sum, id) => {
    const a = ACHIEVEMENTS.find(x => x.id === id);
    return sum + (a ? (TIERS[a.tier]?.points || 0) : 0);
  }, 0);

  const filtered = ACHIEVEMENTS.filter(a => cat === 'all' || categoryOf(a) === cat);
  const unlocked = filtered.filter(a => achievements.includes(a.id));
  const locked   = filtered.filter(a => !achievements.includes(a.id));

  return (
    <div className="panel ach-panel">
      <div className="ach-panel-header">
        <h2 className="panel-title" style={{ marginBottom: 0 }}>🏆 Achievements</h2>
        <div className="ach-score">
          <span className="ach-score-val">{achievements.length}</span>
          <span className="ach-score-sep">/</span>
          <span className="ach-score-total">{ACHIEVEMENTS.length}</span>
          <span className="ach-score-pts">· {totalPoints} pts</span>
        </div>
      </div>

      {/* Active bonuses summary */}
      {(achievementBonuses.allBonus > 0 || achievementBonuses.goldBonus > 0 || achievementBonuses.manaBonus > 0 || achievementBonuses.clickBonus > 0) && (
        <div className="ach-bonuses">
          <span className="ach-bonus-label">Active Rewards:</span>
          {achievementBonuses.allBonus > 0   && <span className="ach-bonus-tag">+{Math.round(achievementBonuses.allBonus * 100)}% All</span>}
          {achievementBonuses.goldBonus > 0  && <span className="ach-bonus-tag">+{Math.round(achievementBonuses.goldBonus * 100)}% Gold</span>}
          {achievementBonuses.manaBonus > 0  && <span className="ach-bonus-tag">+{Math.round(achievementBonuses.manaBonus * 100)}% Mana</span>}
          {achievementBonuses.clickBonus > 0 && <span className="ach-bonus-tag">+{Math.round(achievementBonuses.clickBonus * 100)}% Click</span>}
        </div>
      )}

      {/* Category filters */}
      <div className="ach-cats">
        {CATEGORIES.map(c => (
          <button key={c.id}
            className={`ach-cat-btn ${cat === c.id ? 'ach-cat-btn--active' : ''}`}
            onClick={() => setCat(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="ach-list">
        {/* Unlocked first */}
        {unlocked.map(ach => {
          const tier = TIERS[ach.tier];
          const reward = rewardText(ach.reward);
          return (
            <div key={ach.id} className="ach-card ach-card--unlocked" style={{ '--tc': tier.color, '--tbg': tier.bg }}>
              <div className="ach-card-icon">{ach.icon}</div>
              <div className="ach-card-body">
                <div className="ach-card-name">
                  {ach.name}
                  <span className="ach-card-tier" style={{ color: tier.color }}>{tier.name}</span>
                </div>
                <div className="ach-card-desc">{ach.desc}</div>
                {reward && <div className="ach-card-reward">🎁 {reward}</div>}
              </div>
              <div className="ach-card-check">✓</div>
            </div>
          );
        })}

        {/* Locked */}
        {locked.map(ach => {
          const tier = TIERS[ach.tier];
          const isHidden = ach.hidden;
          return (
            <div key={ach.id} className="ach-card ach-card--locked" style={{ '--tc': tier.color }}>
              <div className="ach-card-icon" style={{ opacity: 0.3 }}>{isHidden ? '❓' : ach.icon}</div>
              <div className="ach-card-body">
                <div className="ach-card-name" style={{ opacity: 0.5 }}>
                  {isHidden ? '???' : ach.name}
                  <span className="ach-card-tier" style={{ color: tier.color, opacity: 0.6 }}>{tier.name}</span>
                </div>
                <div className="ach-card-desc" style={{ opacity: 0.4 }}>
                  {isHidden ? 'This achievement is hidden. Keep playing to discover it.' : ach.desc}
                </div>
              </div>
              <div className="ach-card-lock">🔒</div>
            </div>
          );
        })}

        {filtered.length === 0 && <div className="empty-hint">No achievements in this category yet.</div>}
      </div>
    </div>
  );
}
