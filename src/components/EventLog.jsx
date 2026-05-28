import useGameStore from '../store/gameStore';
import { fmtTime } from '../utils/format';

const TYPE_CLASS = {
  event: 'log-event',
  event_end: 'log-event-end',
  prestige: 'log-prestige',
  info: 'log-info',
};

export default function EventLog() {
  const eventLog = useGameStore(s => s.eventLog);
  const activeEvent = useGameStore(s => s.activeEvent);
  const eventTimer = useGameStore(s => s.eventTimer);

  return (
    <div className="event-log">
      <div className="event-log-header">
        📜 Event Log
        {activeEvent && (
          <span className="active-event-badge" style={{ color: activeEvent.color }}>
            {activeEvent.icon} {activeEvent.name} — {Math.ceil(eventTimer)}s left
          </span>
        )}
      </div>
      <div className="event-log-entries">
        {eventLog.length === 0 && <div className="log-empty">No events yet…</div>}
        {eventLog.map((entry, i) => (
          <div key={i} className={`log-entry ${TYPE_CLASS[entry.type] || ''}`}>
            <span className="log-text">{entry.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
