import { useState, useEffect, useCallback } from 'react';

const KEY = 'roulette_balance';
const DAILY_KEY = 'roulette_daily';
const STREAK_KEY = 'roulette_streak';

export function useBalance() {
  const [balance, setBalance] = useState<number>(() => {
    const v = localStorage.getItem(KEY);
    return v ? Number(v) : 1000;
  });
  const [lastDaily, setLastDaily] = useState<number>(() => Number(localStorage.getItem(DAILY_KEY)) || 0);
  const [streak, setStreak] = useState<number>(() => Number(localStorage.getItem(STREAK_KEY)) || 0);

  useEffect(() => { localStorage.setItem(KEY, String(balance)); }, [balance]);
  useEffect(() => { localStorage.setItem(DAILY_KEY, String(lastDaily)); }, [lastDaily]);
  useEffect(() => { localStorage.setItem(STREAK_KEY, String(streak)); }, [streak]);

  const add = useCallback((n: number) => setBalance(b => Math.max(0, b + n)), []);
  const spend = useCallback((n: number) => {
    let ok = false;
    setBalance(b => { if (b >= n) { ok = true; return b - n; } return b; });
    return ok;
  }, []);

  const canClaimDaily = Date.now() - lastDaily > 20 * 60 * 60 * 1000;
  const claimDaily = useCallback(() => {
    if (!canClaimDaily) return 0;
    const reward = 200 + streak * 50;
    setBalance(b => b + reward);
    setStreak(s => s + 1);
    setLastDaily(Date.now());
    return reward;
  }, [canClaimDaily, streak]);

  return { balance, add, spend, canClaimDaily, claimDaily, streak };
}
