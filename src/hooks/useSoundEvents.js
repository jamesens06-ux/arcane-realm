import { useEffect, useRef } from 'react';
import useGameStore from '../store/gameStore';
import { playEventGood, playEventBad, playPrestige, playMilestone } from '../utils/sounds';

const BAD_EVENTS = new Set(['arcane_storm']);

export default function useSoundEvents() {
  const activeEvent = useGameStore(s => s.activeEvent);
  const prestigeCount = useGameStore(s => s.prestigeCount);
  const totalGoldEarned = useGameStore(s => s.totalGoldEarned);

  const prevEvent = useRef(null);
  const prevPrestige = useRef(prestigeCount);
  const milestones = useRef(new Set());

  // Event sounds
  useEffect(() => {
    if (activeEvent && activeEvent !== prevEvent.current) {
      if (BAD_EVENTS.has(activeEvent.id)) playEventBad();
      else playEventGood();
    }
    prevEvent.current = activeEvent;
  }, [activeEvent]);

  // Prestige sound
  useEffect(() => {
    if (prestigeCount > prevPrestige.current) playPrestige();
    prevPrestige.current = prestigeCount;
  }, [prestigeCount]);

  // Milestone sounds
  useEffect(() => {
    const MILESTONES = [1000, 10000, 100000, 1000000, 1e7, 1e8];
    for (const m of MILESTONES) {
      if (totalGoldEarned >= m && !milestones.current.has(m)) {
        milestones.current.add(m);
        playMilestone();
        break;
      }
    }
  }, [totalGoldEarned]);
}
