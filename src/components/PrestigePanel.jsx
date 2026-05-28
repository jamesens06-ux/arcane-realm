import { useState } from 'react';
import useGameStore from '../store/gameStore';
import { PRESTIGE_TREE } from '../config/gameConfig';
import { fmt } from '../utils/format';
import PrestigeTree from './PrestigeTree';

export default function PrestigePanel() {
  const resources        = useGameStore(s => s.resources);
  const prestigeCount    = useGameStore(s => s.prestigeCount);
  const prestigeTree     = useGameStore(s => s.prestigeTree);
  const prestigeUnlocked = useGameStore(s => s.prestigeUnlocked);
  const getPrestigeGain  = useGameStore(s => s.getPrestigeGain);
  const totalGoldEarned  = useGameStore(s => s.totalGoldEarned);
  const prestige         = useGameStore(s => s.prestige);
  const canBuy           = useGameStore(s => s.canBuyPrestigeNode);
  const [confirm, setConfirm] = useState(false);
  const [treeOpen, setTreeOpen] = useState(false);

  const gain       = getPrestigeGain();
  const canPrestige = totalGoldEarned >= 1_000_000;
  const buyableCount = PRESTIGE_TREE.filter(n => canBuy(n.id)).length;

  return (
    <>
      {treeOpen && <PrestigeTree onClose={() => setTreeOpen(false)} />}

      <div className="panel prestige-panel">
        <h2 className="panel-title">✨ Prestige</h2>

        {!prestigeUnlocked ? (
          <div className="prestige-locked-msg">
            <div>🔒 Locked</div>
            <div>Research <strong>Essence Extraction</strong> (Tier 3) to unlock Prestige.</div>
          </div>
        ) : (
          <>
            <div className="prestige-info">
              <div className="prestige-stat"><span>Prestige Level</span><strong>{prestigeCount}</strong></div>
              <div className="prestige-stat essence-stat"><span>Essence</span><strong>✨ {fmt(resources.essence)}</strong></div>
              <div className="prestige-stat"><span>Tree Nodes</span><strong>{prestigeTree.length} / {PRESTIGE_TREE.length}</strong></div>
              <div className="prestige-gain-info">
                {canPrestige
                  ? `Ascending grants +${gain} Essence ✨`
                  : `Need ${fmt(1_000_000)} total gold (${fmt(totalGoldEarned)} earned)`}
              </div>
            </div>

            {!confirm ? (
              <button className={`btn btn-prestige ${canPrestige ? '' : 'btn--disabled'}`}
                onClick={() => canPrestige && setConfirm(true)}>
                ✨ Ascend (+{gain} Essence)
              </button>
            ) : (
              <div className="prestige-confirm">
                <div className="confirm-warning">⚠️ Resets gold, buildings, upgrades & research.<br/>Essence, Skill Tree and Artifacts are permanent.</div>
                <div className="confirm-btns">
                  <button className="btn btn-danger" onClick={() => { prestige(); setConfirm(false); }}>✨ Confirm Ascend</button>
                  <button className="btn btn-secondary" onClick={() => setConfirm(false)}>Cancel</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Skill Tree — only shown after first prestige */}
        {prestigeCount > 0 || prestigeTree.length > 0 ? (
          <div className="skill-tree-section">
            <button className="btn btn-tree" onClick={() => setTreeOpen(true)}>
              <span>🌳 Skill Tree ({prestigeTree.length}/{PRESTIGE_TREE.length})</span>
              {buyableCount > 0 && <span className="tree-badge">{buyableCount} ready!</span>}
            </button>
            <div className="tree-hint">
              {prestigeTree.length === 0
                ? 'Spend Essence on permanent bonuses that survive every prestige.'
                : `${PRESTIGE_TREE.length - prestigeTree.length} nodes remaining.`}
            </div>
          </div>
        ) : prestigeUnlocked ? (
          <div className="skill-tree-section">
            <div className="tree-hint tree-hint--locked">
              🌳 Skill Tree unlocks after your <strong>first Ascension</strong>.
            </div>
          </div>
        ) : null}

        {/* Active tree bonuses summary */}
        {prestigeTree.length > 0 && (
          <div className="tree-effects-summary">
            <div className="tes-title">Active Bonuses</div>
            {prestigeTree.map(id => {
              const n = PRESTIGE_TREE.find(x => x.id === id);
              return n ? (
                <div key={id} className="tes-item">
                  <span>{n.icon}</span><span>{n.name}</span>
                </div>
              ) : null;
            })}
          </div>
        )}
      </div>
    </>
  );
}
