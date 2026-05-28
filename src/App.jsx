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

export default function App() {
  useGameLoop();
  useSoundEvents();
  useAchievements();

  const [midTab,   setMidTab]   = useState('buildings');
  const [rightTab, setRightTab] = useState('research');

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-title"><span>🏰</span><span>Arcane Realm</span></div>
        <ResourceBar />
        <SoundToggle />
      </header>

      <main className="app-main">
        <div className="col col-left">
          <ClickOrb />
          <StatsPanel />
        </div>

        <div className="col col-mid">
          <div className="tab-bar">
            <button className={`tab-btn ${midTab === 'buildings' ? 'tab-btn--active' : ''}`} onClick={() => setMidTab('buildings')}>⚒️ Build</button>
            <button className={`tab-btn ${midTab === 'upgrades'  ? 'tab-btn--active' : ''}`} onClick={() => setMidTab('upgrades')}>⬆️ Upgrades</button>
            <button className={`tab-btn ${midTab === 'artifacts' ? 'tab-btn--active' : ''}`} onClick={() => setMidTab('artifacts')}>🏺 Artifacts</button>
          </div>
          {midTab === 'buildings'  && <BuildingShop />}
          {midTab === 'upgrades'   && <UpgradePanel />}
          {midTab === 'artifacts'  && <ArtifactPanel />}
        </div>

        <div className="col col-right">
          <div className="tab-bar">
            <button className={`tab-btn ${rightTab === 'research'  ? 'tab-btn--active' : ''}`} onClick={() => setRightTab('research')}>🔬 Research</button>
            <button className={`tab-btn ${rightTab === 'prestige'  ? 'tab-btn--active' : ''}`} onClick={() => setRightTab('prestige')}>✨ Prestige</button>
            <button className={`tab-btn ${rightTab === 'achievements' ? 'tab-btn--active' : ''}`} onClick={() => setRightTab('achievements')}>🏆</button>
          </div>
          {rightTab === 'research'     && <ResearchTree />}
          {rightTab === 'prestige'     && <PrestigePanel />}
          {rightTab === 'achievements' && <AchievementsPanel />}
        </div>
      </main>

      <footer className="app-footer">
        <EventLog />
      </footer>

      {/* Toast overlay — always mounted */}
      <AchievementToasts />
      <UpdateBanner />
    </div>
  );
}
