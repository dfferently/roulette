import { useState, useEffect, useCallback } from 'react';

export interface SpinRecord {
  id: string;
  prizeName: string;
  prizeImage: string;
  timestamp: number;
}

const KEY = 'roulette_history';

export function useHistory() {
  const [history, setHistory] = useState<SpinRecord[]>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(history.slice(0, 100)));
  }, [history]);

  const push = useCallback((rec: Omit<SpinRecord, 'id' | 'timestamp'>) => {
    setHistory(h => [{ ...rec, id: crypto.randomUUID(), timestamp: Date.now() }, ...h].slice(0, 100));
  }, []);

  const clear = useCallback(() => setHistory([]), []);

  return { history, push, clear };
}
