import { useState, useCallback, useRef } from 'react';
import useGameStore from '../store/gameStore';
import { fmt } from '../utils/format';
import { playClick } from '../utils/sounds';

export default function ClickOrb() {
  const click = useGameStore(s => s.click);
  const getClickPower = useGameStore(s => s.getClickPower);
  const activeEvent = useGameStore(s => s.activeEvent);
  const [particles, setParticles] = useState([]);
  const nextId = useRef(0);

  const handleClick = useCallback((e) => {
    click();
    playClick();
    const power = getClickPower();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = nextId.current++;
    setParticles(prev => [...prev.slice(-15), { id, x, y, value: power }]);
    setTimeout(() => setParticles(prev => prev.filter(p => p.id !== id)), 1000);
  }, [click, getClickPower]);

  const hasEvent = !!activeEvent;
  const eventColor = activeEvent?.color || '#9b72cf';

  return (
    <div className="click-area">
      {hasEvent && (
        <div className="event-banner" style={{ borderColor: eventColor, color: eventColor }}>
          <span>{activeEvent.icon}</span>
          <span>{activeEvent.name}</span>
          <span>{activeEvent.description}</span>
        </div>
      )}

      <div
        className={`orb ${hasEvent ? 'orb--event' : ''}`}
        style={hasEvent ? { '--event-color': eventColor } : {}}
        onClick={handleClick}
        onMouseDown={e => e.currentTarget.classList.add('orb--pressed')}
        onMouseUp={e => e.currentTarget.classList.remove('orb--pressed')}
        onMouseLeave={e => e.currentTarget.classList.remove('orb--pressed')}
      >
        <div className="orb-inner">
          <span className="orb-icon">{hasEvent ? activeEvent.icon : '⚡'}</span>
        </div>
        <div className="orb-ring orb-ring--1" />
        <div className="orb-ring orb-ring--2" />
        <div className="orb-ring orb-ring--3" />

        {particles.map(p => (
          <div
            key={p.id}
            className="click-particle"
            style={{ left: p.x, top: p.y }}
          >
            +{fmt(p.value)} 🪙
          </div>
        ))}
      </div>

      <div className="click-stats">
        <div>Click power: <strong>{fmt(getClickPower())}</strong> 🪙</div>
      </div>
    </div>
  );
}
