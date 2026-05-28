import { useEffect } from 'react';
import useGameStore from '../store/gameStore';
import { ACHIEVEMENTS } from '../config/achievements';

export default function useAchievements() {
  const unlockAchievement = useGameStore(s => s.unlockAchievement);

  useEffect(() => {
    const interval = setInterval(() => {
      const state = useGameStore.getState();
      for (const ach of ACHIEVEMENTS) {
        if (!state.achievements.includes(ach.id) && ach.check(state)) {
          unlockAchievement(ach.id, ach);
        }
      }
    }, 800);
    return () => clearInterval(interval);
  }, [unlockAchievement]);
}
