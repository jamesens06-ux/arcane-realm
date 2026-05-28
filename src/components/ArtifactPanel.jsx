import { useState } from 'react';
import useGameStore from '../store/gameStore';
import { RARITIES, getArtifactDescription, FORGE_COST_MANA } from '../config/artifacts';
import { fmt } from '../utils/format';
import { playBuy, playPrestige, playMilestone } from '../utils/sounds';

const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

function ArtifactCard({ art, equipped, slots, onEquip, onUnequip, onSacrifice }) {
  const [confirmSac, setConfirmSac] = useState(false);
  const r = RARITIES[art.rarity];
  return (
    <div className={`artifact-card ${equipped ? 'artifact-card--equipped' : ''}`}
      style={{ '--rc': r.color, '--rg': r.glow }}>
      <div className="art-icon">{art.icon}</div>
      <div className="art-body">
        <div className="art-name">{art.name}</div>
        <div className="art-rarity" style={{ color: r.color }}>{r.name}</div>
        <div className="art-stats">{getArtifactDescription(art)}</div>
      </div>
      <div className="art-actions">
        {equipped
          ? <button className="art-btn art-btn--unequip" onClick={() => onUnequip(art.id)}>Unequip</button>
          : <button className="art-btn art-btn--equip"
              disabled={slots <= 0}
              onClick={() => slots > 0 && onEquip(art.id)}>
              {slots > 0 ? 'Equip' : 'No Slots'}
            </button>
        }
        {!confirmSac
          ? <button className="art-btn art-btn--sac" onClick={() => setConfirmSac(true)} title={`Sacrifice for ${r.sacrificeMana}🔮${r.sacrificeEssence ? ` +${r.sacrificeEssence}✨` : ''}`}>🔥</button>
          : <button className="art-btn art-btn--sac-confirm" onClick={() => { onSacrifice(art.id); setConfirmSac(false); }}>Confirm</button>
        }
        {confirmSac && <button className="art-btn art-btn--cancel" onClick={() => setConfirmSac(false)}>✕</button>}
      </div>
    </div>
  );
}

const RARITY_FILTERS = ['all', ...RARITY_ORDER];

export default function ArtifactPanel() {
  const resources         = useGameStore(s => s.resources);
  const artifacts         = useGameStore(s => s.artifacts);
  const equippedArtifacts = useGameStore(s => s.equippedArtifacts);
  const getMults          = useGameStore(s => s.getMults);
  const forgeArtifact     = useGameStore(s => s.forgeArtifact);
  const equipArtifact     = useGameStore(s => s.equipArtifact);
  const unequipArtifact   = useGameStore(s => s.unequipArtifact);
  const sacrificeArtifact = useGameStore(s => s.sacrificeArtifact);
  const prestigeTree      = useGameStore(s => s.prestigeTree);
  const [filter, setFilter] = useState('all');
  const [lastForged, setLastForged] = useState(null);

  const m = getMults();
  const slotsTotal = m.artifactSlots;
  const slotsUsed  = equippedArtifacts.length;
  const freeSlots  = slotsTotal - slotsUsed;

  if (!m.artifactsUnlocked) {
    return (
      <div className="panel artifact-panel artifact-panel--locked">
        <h2 className="panel-title">🏺 Artifacts</h2>
        <div className="art-locked-msg">
          <div className="art-lock-icon">🔒</div>
          <div>Unlock <strong>Relic Sense</strong> in the Prestige Skill Tree to discover ancient artifacts.</div>
          <div className="art-lock-sub">Requires: 1 Prestige + Relic Sense node (2 Essence)</div>
        </div>
      </div>
    );
  }

  function handleForge() {
    if (resources.mana < FORGE_COST_MANA) return;
    const art = forgeArtifact();
    if (!art) return;
    setLastForged(art);
    if (art.rarity === 'legendary') playPrestige();
    else if (art.rarity === 'epic') playMilestone();
    else playBuy();
    setTimeout(() => setLastForged(null), 4000);
  }

  const equippedObjects = equippedArtifacts.map(id => artifacts.find(a => a.id === id)).filter(Boolean);
  const unequipped = artifacts.filter(a => !equippedArtifacts.includes(a.id));
  const filtered = filter === 'all' ? unequipped : unequipped.filter(a => a.rarity === filter);
  // Sort by rarity (best first)
  const sorted = [...filtered].sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity));

  return (
    <div className="panel artifact-panel">
      <h2 className="panel-title">🏺 Artifacts</h2>

      {/* Forge section */}
      {m.forgeUnlocked ? (
        <div className="art-forge">
          <button
            className={`btn btn-forge ${resources.mana >= FORGE_COST_MANA ? '' : 'btn--disabled'}`}
            onClick={handleForge}
          >
            ⚒️ Forge Artifact
            <span className="forge-cost">🔮 {fmt(FORGE_COST_MANA)}</span>
          </button>
          {lastForged && (
            <div className="forge-result" style={{ '--rc': RARITIES[lastForged.rarity].color }}>
              ✨ {RARITIES[lastForged.rarity].name} {lastForged.icon} {lastForged.name}!
            </div>
          )}
        </div>
      ) : (
        <div className="art-forge-locked">
          🔒 Unlock <strong>Artifact Forge</strong> in the Skill Tree to craft artifacts.
        </div>
      )}

      {/* Equipped slots */}
      <div className="art-slots">
        <div className="art-slots-title">Equipped Slots ({slotsUsed}/{slotsTotal})</div>
        <div className="art-slots-list">
          {equippedObjects.map(art => (
            <ArtifactCard key={art.id} art={art} equipped slots={freeSlots}
              onEquip={id => { equipArtifact(id); playBuy(); }}
              onUnequip={unequipArtifact}
              onSacrifice={sacrificeArtifact} />
          ))}
          {Array.from({ length: Math.max(0, slotsTotal - slotsUsed) }).map((_, i) => (
            <div key={i} className="art-empty-slot">+ Empty Slot</div>
          ))}
          {slotsTotal === 0 && <div className="art-no-slots">Unlock Artifact Slot I in the Skill Tree.</div>}
        </div>
      </div>

      {/* Collection */}
      {artifacts.length > 0 && (
        <div className="art-collection">
          <div className="art-collection-header">
            <span className="art-coll-title">Collection ({artifacts.length})</span>
            <div className="art-filters">
              {RARITY_FILTERS.map(f => (
                <button key={f}
                  className={`art-filter-btn ${filter === f ? 'art-filter-btn--active' : ''}`}
                  style={f !== 'all' ? { '--fc': RARITIES[f]?.color } : {}}
                  onClick={() => setFilter(f)}>
                  {f === 'all' ? 'All' : RARITIES[f].name}
                </button>
              ))}
            </div>
          </div>
          <div className="art-list">
            {sorted.length === 0 && <div className="empty-hint">No {filter} artifacts.</div>}
            {sorted.map(art => (
              <ArtifactCard key={art.id} art={art} equipped={false} slots={freeSlots}
                onEquip={id => { equipArtifact(id); playBuy(); }}
                onUnequip={unequipArtifact}
                onSacrifice={sacrificeArtifact} />
            ))}
          </div>
        </div>
      )}

      {artifacts.length === 0 && m.forgeUnlocked && (
        <div className="empty-hint" style={{ marginTop: 12 }}>No artifacts yet — forge your first one!</div>
      )}
    </div>
  );
}
