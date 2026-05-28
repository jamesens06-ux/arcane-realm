import useGameStore from '../store/gameStore';
import { fmt } from '../utils/format';

export default function ResourceBar() {
  const resources = useGameStore(s => s.resources);
  const getProduction = useGameStore(s => s.getProduction);
  const prestigeCount = useGameStore(s => s.prestigeCount);
  const { goldPerSec, manaPerSec } = getProduction();

  return (
    <div className="resource-bar">
      <div className="resource-item gold">
        <span className="res-icon">🪙</span>
        <div className="res-info">
          <span className="res-amount">{fmt(resources.gold)}</span>
          <span className="res-rate">+{fmt(goldPerSec)}/s</span>
        </div>
      </div>
      <div className="resource-item mana">
        <span className="res-icon">🔮</span>
        <div className="res-info">
          <span className="res-amount">{fmt(resources.mana)}</span>
          <span className="res-rate">+{fmt(manaPerSec)}/s</span>
        </div>
      </div>
      {resources.essence > 0 || prestigeCount > 0 ? (
        <div className="resource-item essence">
          <span className="res-icon">✨</span>
          <div className="res-info">
            <span className="res-amount">{fmt(resources.essence)}</span>
            <span className="res-rate">Prestige #{prestigeCount}</span>
          </div>
        </div>
      ) : null}
      <div className="resource-item clicks">
        <span className="res-icon">👆</span>
        <div className="res-info">
          <span className="res-amount">{fmt(useGameStore(s => s.totalClicks))}</span>
          <span className="res-rate">clicks</span>
        </div>
      </div>
    </div>
  );
}
