import { useEffect, useRef } from 'react';
import useGameStore from '../store/gameStore';

export default function useGameLoop() {
  const tick = useGameStore(s => s.tick);
  const save = useGameStore(s => s.save);
  const load = useGameStore(s => s.load);
  const lastSave = useRef(0);
  const lastTick = useRef(null);

  useEffect(() => {
    load(); // async — store handles the await internally
  }, []);

  useEffect(() => {
    let raf;
    function loop(ts) {
      if (lastTick.current === null) lastTick.current = ts;
      const dt = Math.min((ts - lastTick.current) / 1000, 0.5);
      lastTick.current = ts;
      tick(dt);

      lastSave.current += dt;
      if (lastSave.current >= 10) {
        save();
        lastSave.current = 0;
      }

      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    const onHide = () => save();
    document.addEventListener('visibilitychange', onHide);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [tick, save]);
}
