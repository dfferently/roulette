import { useState, useEffect } from 'react';
import { Prize, defaultPrizes } from './types';

export function usePrizes() {
  const [prizes, setPrizes] = useState<Prize[]>(() => {
    const saved = localStorage.getItem('roulette_prizes');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return defaultPrizes;
      }
    }
    return defaultPrizes;
  });

  const savePrizes = (newPrizes: Prize[]) => {
    setPrizes(newPrizes);
    localStorage.setItem('roulette_prizes', JSON.stringify(newPrizes));
  };

  return { prizes, savePrizes };
}
