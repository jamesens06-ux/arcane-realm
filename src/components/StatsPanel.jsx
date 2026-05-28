import { useState } from 'react';
import useGameStore from '../store/gameStore';
import { fmt } from '../utils/format';

export default function StatsPanel() {
  const [open, setOpen] = useState(false);
  const totalGoldEarned = useGameStore(s => s.totalGoldEarned);
  const totalClicks = useGameStore(s => s.totalClicks);
  const prestigeCount = useGameStore(s => s.prestigeCount);
  const buildings = useGameStore(s => s.buildings);
  const research = useGameStore(s => s.research);
  const hardReset = useGameStore(s => s.hardReset);
  const save = useGameStore(s => s.save);
  const [resetConfirm, setResetConfirm] = useState(false);

  const totalBuildings = Object.values(buildings).reduce((a, b) => a + b, 0);

  return (
    <div className="stats-panel">
      <button className="btn btn-sm btn-ghost" onClick={() => setOpen(o => !o)}>
        {open ? '▲' : '▼'} Stats & Settings
      </button>
      {open && (
        <div className="stats-content">
          <div className="stats-grid">
            <div>Total Gold Earned</div><div>{fmt(totalGoldEarned)}</div>
            <div>Total Clicks</div><div>{fmt(totalClicks)}</div>
            <div>Buildings Owned</div><div>{totalBuildings}</div>
            <div>Research Completed</div><div>{research.length}</div>
            <div>Prestige Count</div><div>{prestigeCount}</div>
          </div>
          <div className="stats-actions">
            <button className="btn btn-sm btn-secondary" onClick={() => save()}>💾 Save Now</button>
            {!resetConfirm
              ? <button className="btn btn-sm btn-danger" onClick={() => setResetConfirm(true)}>🗑 Hard Reset</button>
              : <div className="reset-confirm">
                  <span>Really delete all progress?</span>
                  <button className="btn btn-sm btn-danger" onClick={() => { hardReset(); setResetConfirm(false); }}>Yes, reset</button>
                  <button className="btn btn-sm btn-ghost" onClick={() => setResetConfirm(false)}>Cancel</button>
                </div>
            }
          </div>
        </div>
      )}
    </div>
  );
}
