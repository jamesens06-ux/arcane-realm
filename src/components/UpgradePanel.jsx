import useGameStore from '../store/gameStore';
import { UPGRADES } from '../config/gameConfig';
import { isUpgradeUnlocked } from '../store/gameStore';
import { fmt } from '../utils/format';
import { playBuy } from '../utils/sounds';

const CAT_ICONS = { click: '👆', gold: '🪙', mana: '🔮', special: '⭐' };
const CAT_COLORS = { click: '#e07a5f', gold: '#c9a227', mana: '#9b72cf', special: '#00d4ff' };

export default function UpgradePanel() {
  const resources = useGameStore(s => s.resources);
  const upgrades = useGameStore(s => s.upgrades);
  const buildings = useGameStore(s => s.buildings);
  const totalClicks = useGameStore(s => s.totalClicks);
  const buyUpgrade = useGameStore(s => s.buyUpgrade);

  const visible = UPGRADES.filter(u =>
    !upgrades.includes(u.id) &&
    isUpgradeUnlocked(u, { totalClicks, buildings })
  );

  const canAfford = (u) => {
    if (u.cost.gold && resources.gold < u.cost.gold) return false;
    if (u.cost.mana && resources.mana < u.cost.mana) return false;
    return true;
  };

  return (
    <div className="panel upgrade-panel">
      <h2 className="panel-title">⬆️ Upgrades</h2>

      {visible.length === 0 && (
        <div className="empty-hint">
          {upgrades.length > 0
            ? 'All available upgrades purchased! Keep building to unlock more.'
            : 'Build more to unlock upgrades!'}
        </div>
      )}

      <div className="upgrade-list">
        {visible.map(u => {
          const affordable = canAfford(u);
          return (
            <div
              key={u.id}
              className={`upgrade-card ${affordable ? 'upgrade-card--affordable' : ''}`}
              style={{ '--cat-color': CAT_COLORS[u.cat] || '#888' }}
              onClick={() => { if (affordable) { buyUpgrade(u.id); playBuy(); } }}
            >
              <div className="upgrade-icon">{u.icon}</div>
              <div className="upgrade-info">
                <div className="upgrade-name">{u.name}</div>
                <div className="upgrade-desc">{u.desc}</div>
              </div>
              <div className="upgrade-right">
                <div className="upgrade-cat">{CAT_ICONS[u.cat]}</div>
                <div className={`upgrade-cost ${affordable ? '' : 'upgrade-cost--cant'}`}>
                  {u.cost.gold && <span>🪙 {fmt(u.cost.gold)}</span>}
                  {u.cost.mana && <span>🔮 {fmt(u.cost.mana)}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {upgrades.length > 0 && (
        <div className="upgrades-owned">
          <div className="upgrades-owned-title">Purchased ({upgrades.length})</div>
          <div className="upgrades-owned-list">
            {upgrades.map(id => {
              const u = UPGRADES.find(x => x.id === id);
              return u ? <span key={id} title={u.desc} className="owned-badge">{u.icon} {u.name}</span> : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
