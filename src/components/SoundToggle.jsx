import { useState } from 'react';
import { setSoundEnabled, getSoundEnabled } from '../utils/sounds';

export default function SoundToggle() {
  const [on, setOn] = useState(getSoundEnabled());

  function toggle() {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
  }

  return (
    <button
      className="sound-toggle"
      onClick={toggle}
      title={on ? 'Mute sounds' : 'Enable sounds'}
    >
      {on ? '🔊' : '🔇'}
    </button>
  );
}
