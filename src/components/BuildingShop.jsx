import useGameStore from '../store/gameStore';
import { BUILDINGS } from '../config/gameConfig';
import { fmt } from '../utils/format';
import { playBuy } from '../utils/sounds';

export default function BuildingShop() {
  const resources = useGameStore(s => s.resources);
  const buildings = useGameStore(s => s.buildings);
  const totalGoldEarned = useGameStore(s => s.totalGoldEarned);
  const buyBuilding = useGameStore(s => s.buyBuilding);
  const getBuildingCost = useGameStore(s => s.getBuildingCost);
  const getProduction = useGameStore(s => s.getProduction);
  const { goldPerSec, manaPerSec } = getProduction();

  const visible = BUILDINGS.filter(b => totalGoldEarned >= b.unlockGold || (buildings[b.id] || 0) > 0);

  return (
    <div className="panel building-shop">
      <h2 className="panel-title">⚒️ Buildings</h2>
      <div className="building-list">
        {visible.map(b => {
          const count = buildings[b.id] || 0;
          const cost = getBuildingCost(b.id);
          const canAfford = resources.gold >= cost;
          const goldProd = (b.production.gold || 0) * count;
          const manaProd = (b.production.mana || 0) * count;

          return (
            <div
              key={b.id}
              className={`building-card ${canAfford ? 'building-card--affordable' : ''}`}
              style={{ '--building-color': b.color }}
              onClick={() => { if (canAfford) { buyBuilding(b.id); playBuy(); } }}
            >
              <div className="building-icon">{b.icon}</div>
              <div className="building-info">
                <div className="building-name">{b.name}</div>
                <div className="building-desc">{b.description}</div>
                {count > 0 && (
                  <div className="building-prod">
                    {goldProd > 0 && <span>🪙 {fmt(goldProd)}/s</span>}
                    {manaProd > 0 && <span>🔮 {fmt(manaProd)}/s</span>}
                  </div>
                )}
              </div>
              <div className="building-right">
                <div className="building-count">{count}</div>
                <div className={`building-cost ${canAfford ? '' : 'building-cost--cant'}`}>
                  🪙 {fmt(cost)}
                </div>
              </div>
            </div>
          );
        })}
        {visible.length === 0 && (
          <div className="empty-hint">Earn more gold to unlock buildings!</div>
        )}
      </div>
    </div>
  );
}
