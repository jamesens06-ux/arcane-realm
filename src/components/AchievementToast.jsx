import { useEffect, useState } from 'react';
import useGameStore from '../store/gameStore';
import { TIERS } from '../config/achievements';
import { playMilestone, playPrestige } from '../utils/sounds';

function Toast({ ach, onDone }) {
  const [visible, setVisible] = useState(false);
  const tier = TIERS[ach.tier];
  const hasReward = ach.reward && (ach.reward.allBonus || ach.reward.goldBonus || ach.reward.manaBonus || ach.reward.clickBonus || ach.reward.essenceGrant);

  useEffect(() => {
    // Play sound based on tier
    if (ach.tier === 'platinum' || ach.tier === 'gold') playPrestige();
    else playMilestone();

    requestAnimationFrame(() => setVisible(true));
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 400);
    }, 5000);
    return () => clearTimeout(t);
  }, []);

  function rewardText() {
    const r = ach.reward;
    const parts = [];
    if (r.allBonus)     parts.push(`+${Math.round(r.allBonus * 100)}% All`);
    if (r.goldBonus)    parts.push(`+${Math.round(r.goldBonus * 100)}% Gold`);
    if (r.manaBonus)    parts.push(`+${Math.round(r.manaBonus * 100)}% Mana`);
    if (r.clickBonus)   parts.push(`+${Math.round(r.clickBonus * 100)}% Click`);
    if (r.essenceGrant) parts.push(`+${r.essenceGrant} ✨ Essence`);
    return parts.join(' · ');
  }

  return (
    <div
      className={`ach-toast ${visible ? 'ach-toast--in' : 'ach-toast--out'}`}
      style={{ '--tc': tier.color, '--tbg': tier.bg }}
      onClick={() => { setVisible(false); setTimeout(onDone, 300); }}
    >
      <div className="ach-toast-glow" />
      <div className="ach-toast-icon">{ach.icon}</div>
      <div className="ach-toast-body">
        <div className="ach-toast-label">
          <span className="ach-toast-tier" style={{ color: tier.color }}>{tier.name}</span>
          Achievement Unlocked!
        </div>
        <div className="ach-toast-name">{ach.name}</div>
        <div className="ach-toast-desc">{ach.desc}</div>
        {hasReward && (
          <div className="ach-toast-reward">🎁 {rewardText()}</div>
        )}
      </div>
      <div className="ach-toast-timer" style={{ animationDuration: '5s' }} />
    </div>
  );
}

export default function AchievementToasts() {
  const toastQueue = useGameStore(s => s.toastQueue);
  const popToast   = useGameStore(s => s.popToast);
  const [active, setActive] = useState([]);

  useEffect(() => {
    if (toastQueue.length === 0) return;
    const next = toastQueue[0];
    popToast();
    setActive(prev => [...prev, { ...next, key: Date.now() + Math.random() }]);
  }, [toastQueue]);

  return (
    <div className="ach-toast-container">
      {active.map((ach, i) => (
        <Toast
          key={ach.key}
          ach={ach}
          onDone={() => setActive(prev => prev.filter(a => a.key !== ach.key))}
        />
      ))}
    </div>
  );
}
