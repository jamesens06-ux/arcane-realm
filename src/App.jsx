import { useState } from 'react';
import useGameLoop from './hooks/useGameLoop';
import useSoundEvents from './hooks/useSoundEvents';
import useAchievements from './hooks/useAchievements';
import ResourceBar from './components/ResourceBar';
import ClickOrb from './components/ClickOrb';
import BuildingShop from './components/BuildingShop';
import UpgradePanel from './components/UpgradePanel';
import ArtifactPanel from './components/ArtifactPanel';
import ResearchTree from './components/ResearchTree';
import PrestigePanel from './components/PrestigePanel';
import AchievementsPanel from './components/AchievementsPanel';
import AchievementToasts from './components/AchievementToast';
import EventLog from './components/EventLog';
import StatsPanel from './components/StatsPanel';
import SoundToggle from './components/SoundToggle';
import UpdateBanner from './components/UpdateBanner';
import './App.css';

const LEFT_PANELS  = [
  { id: 'buildings',  icon: '⚒️',  label: 'Build'     },
  { id: 'upgrades',   icon: '⬆️',  label: 'Upgrades'  },
  { id: 'artifacts',  icon: '🏺',  label: 'Artifacts' },
];
const RIGHT_PANELS = [
  { id: 'research',     icon: '🔬', label: 'Research'     },
  { id: 'prestige',     icon: '✨', label: 'Prestige'     },
  { id: 'achievements', icon: '🏆', label: 'Achievements' },
];

export default function App() {
  useGameLoop();
  useSoundEvents();
  useAchievements();

  const [openPanel, setOpenPanel] = useState(null);

  function toggle(id) {
    setOpenPanel(prev => prev === id ? null : id);
  }

  const activeSide = LEFT_PANELS.find(p => p.id === openPanel) ? 'left'
    : RIGHT_PANELS.find(p => p.id === openPanel) ? 'right' : null;

  return (
    <div className="app" onClick={e => { if (e.target.classList.contains('panel-backdrop')) setOpenPanel(null); }}>
      <UpdateBanner />

      {/* ── Header ── */}
      <header className="app-header">
        <div className="app-title"><span>∞</span><span>Infinity Clicker</span></div>
        <ResourceBar />
        <SoundToggle />
      </header>

      {/* ── Main arena ── */}
      <main className="app-arena">

        {/* Left sidebar buttons */}
        <nav className="sidebar sidebar-left">
          {LEFT_PANELS.map(p => (
            <button
              key={p.id}
              className={`sidebar-btn ${openPanel === p.id ? 'sidebar-btn--active' : ''}`}
              onClick={() => toggle(p.id)}
              title={p.label}
            >
              <span className="sidebar-btn-icon">{p.icon}</span>
              <span className="sidebar-btn-label">{p.label}</span>
            </button>
          ))}
        </nav>

        {/* Center: orb + stats */}
        <div className="arena-center">
          <ClickOrb />
          <StatsPanel />
        </div>

        {/* Right sidebar buttons */}
        <nav className="sidebar sidebar-right">
          {RIGHT_PANELS.map(p => (
            <button
              key={p.id}
              className={`sidebar-btn ${openPanel === p.id ? 'sidebar-btn--active' : ''}`}
              onClick={() => toggle(p.id)}
              title={p.label}
            >
              <span className="sidebar-btn-icon">{p.icon}</span>
              <span className="sidebar-btn-label">{p.label}</span>
            </button>
          ))}
        </nav>

        {/* Sliding panels */}
        {openPanel && (
          <>
            <div className="panel-backdrop" onClick={() => setOpenPanel(null)} />
            <div className={`floating-panel floating-panel--${activeSide} floating-panel--open`}>
              <button className="panel-close" onClick={() => setOpenPanel(null)}>✕</button>
              {openPanel === 'buildings'    && <BuildingShop />}
              {openPanel === 'upgrades'     && <UpgradePanel />}
              {openPanel === 'artifacts'    && <ArtifactPanel />}
              {openPanel === 'research'     && <ResearchTree />}
              {openPanel === 'prestige'     && <PrestigePanel />}
              {openPanel === 'achievements' && <AchievementsPanel />}
            </div>
          </>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        <EventLog />
      </footer>

      <AchievementToasts />
    </div>
  );
}
