import useGameStore from '../store/gameStore';
import { RESEARCH_TREE } from '../config/gameConfig';
import { fmt } from '../utils/format';
import { playResearch } from '../utils/sounds';

const TIERS = [1, 2, 3];
const TIER_NAMES = { 1: 'Fundamentals', 2: 'Mastery', 3: 'Transcendence' };

export default function ResearchTree() {
  const research = useGameStore(s => s.research);
  const resources = useGameStore(s => s.resources);
  const doResearch = useGameStore(s => s.doResearch);
  const canResearch = useGameStore(s => s.canResearch);
  const isResearchAvailable = useGameStore(s => s.isResearchAvailable);

  return (
    <div className="panel research-panel">
      <h2 className="panel-title">🔬 Research</h2>
      <div className="mana-display">🔮 {fmt(resources.mana)} Mana available</div>

      {TIERS.map(tier => {
        const nodes = RESEARCH_TREE.filter(r => r.tier === tier);
        const tierUnlocked = tier === 1 || RESEARCH_TREE.some(r => r.tier === tier - 1 && research.includes(r.id));

        return (
          <div key={tier} className={`research-tier ${tierUnlocked ? '' : 'research-tier--locked'}`}>
            <div className="research-tier-label">Tier {tier} — {TIER_NAMES[tier]}</div>
            <div className="research-nodes">
              {nodes.map(node => {
                const done = research.includes(node.id);
                const available = isResearchAvailable(node.id);
                const affordable = canResearch(node.id);

                return (
                  <div
                    key={node.id}
                    className={`research-node ${done ? 'research-node--done' : ''} ${available && !done ? 'research-node--available' : ''} ${affordable ? 'research-node--affordable' : ''}`}
                    onClick={() => { if (affordable) { doResearch(node.id); playResearch(); } }}
                    title={node.description}
                  >
                    <div className="rnode-icon">{done ? '✅' : node.icon}</div>
                    <div className="rnode-name">{node.name}</div>
                    <div className="rnode-desc">{node.description}</div>
                    {!done && (
                      <div className={`rnode-cost ${affordable ? 'rnode-cost--ok' : 'rnode-cost--no'}`}>
                        🔮 {node.cost.mana}
                      </div>
                    )}
                    {!done && node.requires.length > 0 && (
                      <div className="rnode-requires">
                        Requires: {node.requires.map(r => {
                          const def = RESEARCH_TREE.find(x => x.id === r);
                          return (
                            <span key={r} className={research.includes(r) ? 'req-done' : 'req-missing'}>
                              {def?.icon} {def?.name}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
