import React, { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  Settings, History, Volume2, VolumeX, Sparkles, Trash2, X, Trophy,
  Gift, Flame, Zap, Crown, Wallet, Plus, ChevronRight, Home, Search, User,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { usePrizes } from './usePrizes';
import { useHistory } from './useHistory';
import { useBalance } from './useBalance';
import { RouletteWheel } from './RouletteWheel';
import { Prize } from './types';
import { ImageWithFallback } from './components/figma/ImageWithFallback';

const SPIN_COST = 50;

function fmtTime(ts: number) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function fmtMoney(n: number) {
  return n.toLocaleString('ru-RU');
}

export function RoulettePage() {
  const { prizes } = usePrizes();
  const { history, push, clear } = useHistory();
  const { balance, add, spend, canClaimDaily, claimDaily, streak } = useBalance();
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<Prize | null>(null);
  const [showWinner, setShowWinner] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [sound, setSound] = useState(() => localStorage.getItem('roulette_sound') !== 'off');
  const [spinKey, setSpinKey] = useState(0);
  const [dailyReward, setDailyReward] = useState<number | null>(null);

  const totalChance = useMemo(() => prizes.reduce((s, p) => s + p.chance, 0), [prizes]);
  const isValid = prizes.length > 0 && Math.abs(totalChance - 100) < 0.01;
  const canSpin = isValid && balance >= SPIN_COST && !isSpinning;

  const playTick = () => {
    if (!sound) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = 880; o.type = 'square';
      g.gain.value = 0.05; o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.06);
    } catch {}
  };

  const handleSpin = () => {
    if (!canSpin) return;
    if (!spend(SPIN_COST)) return;
    setWinner(null);
    setShowWinner(false);
    setSpinKey(k => k + 1);
    setIsSpinning(true);
  };

  const prizeValue = (name: string): number => {
    const lower = name.toLowerCase();
    if (lower.includes('ничего')) return 0;
    const numMatch = name.match(/\d+/);
    if (numMatch) return Number(numMatch[0]);
    if (lower.includes('iphone')) return 5000;
    return 100;
  };

  const handleFinish = (prize: Prize) => {
    setIsSpinning(false);
    setWinner(prize);
    setTimeout(() => setShowWinner(true), 350);
    push({ prizeName: prize.name, prizeImage: prize.image });
    playTick();
    const value = prizeValue(prize.name);
    if (value > 0) {
      add(value);
      confetti({
        particleCount: 140, spread: 90, origin: { y: 0.5 },
        colors: ['#fce000', '#ffd633', '#ffffff', '#f5c518'], scalar: 1,
      });
      setTimeout(() => confetti({
        particleCount: 60, spread: 120, startVelocity: 35, origin: { y: 0.5 },
        colors: ['#fce000', '#ffd633'], scalar: 1.2,
      }), 250);
    }
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem('roulette_sound', next ? 'on' : 'off');
  };

  const handleDaily = () => {
    const r = claimDaily();
    if (r > 0) {
      setDailyReward(r);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.3 }, colors: ['#fce000', '#ffd633'] });
      setTimeout(() => setDailyReward(null), 2500);
    }
  };

  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    history.forEach(h => { counts[h.prizeName] = (counts[h.prizeName] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return { total: history.length, top: top ? top[0] : '—' };
  }, [history]);

  return (
    <div className="min-h-screen bg-noise pb-28" style={{ background: 'var(--yg-bg)' }}>
      {/* Status bar */}
      <header className="sticky top-0 z-40" style={{ background: 'rgba(12,12,13,0.85)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'var(--yg-yellow)' }}>
              <Sparkles size={16} className="text-black" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.02em' }}>Spin Go</div>
              <div className="text-dim font-mono" style={{ fontSize: 10 }}>удача рядом</div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={toggleSound} className="w-9 h-9 rounded-full flex items-center justify-center text-dim hover:text-white" style={{ background: 'var(--yg-card)' }}>
              {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button onClick={() => setShowHistory(true)} className="relative w-9 h-9 rounded-full flex items-center justify-center text-dim hover:text-white" style={{ background: 'var(--yg-card)' }}>
              <History size={15} />
              {history.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-mono flex items-center justify-center font-bold"
                  style={{ background: 'var(--yg-yellow)', color: '#000' }}>
                  {history.length > 99 ? '99+' : history.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-2">
        {/* Balance hero card */}
        <div className="yg-card p-5 anim-fade-up relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1c1c1f 0%, #232327 100%)' }}>
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, var(--yg-yellow), transparent 70%)' }} />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-dim flex items-center gap-1" style={{ fontSize: 12, fontWeight: 500 }}>
                <Wallet size={12} /> Баланс
              </div>
              <div className="flex items-baseline gap-1 mt-1.5">
                <span style={{ fontSize: 38, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>
                  {fmtMoney(balance)}
                </span>
                <span className="text-dim" style={{ fontSize: 16, fontWeight: 600 }}>₽</span>
              </div>
              <div className="flex items-center gap-2 mt-2" style={{ fontSize: 11 }}>
                <span className="px-2 py-0.5 rounded-full font-mono" style={{ background: 'rgba(76,217,100,0.15)', color: 'var(--yg-green)' }}>
                  +{fmtMoney(SPIN_COST)} ₽ за спин
                </span>
              </div>
            </div>
            <button onClick={() => add(500)} className="yg-yellow-btn h-9 px-3 flex items-center gap-1" style={{ fontSize: 12 }}>
              <Plus size={14} /> Топ-ап
            </button>
          </div>
        </div>

        {/* Quick widgets row */}
        <div className="grid grid-cols-3 gap-2 mt-3 anim-fade-up" style={{ animationDelay: '60ms' }}>
          <WidgetTile
            onClick={handleDaily}
            disabled={!canClaimDaily}
            icon={<Gift size={18} />}
            label="Бонус"
            value={canClaimDaily ? `+${200 + streak * 50}` : 'Завтра'}
            accent={canClaimDaily}
          />
          <WidgetTile
            icon={<Flame size={18} />}
            label="Серия"
            value={`${streak} дн.`}
          />
          <WidgetTile
            icon={<Crown size={18} />}
            label="Уровень"
            value={`${Math.floor(stats.total / 10) + 1}`}
          />
        </div>

        {/* Wheel section */}
        <section className="mt-4 anim-fade-up" style={{ animationDelay: '120ms' }}>
          <div className="flex items-center justify-between px-1 mb-2">
            <div className="flex items-center gap-1.5">
              <Zap size={14} style={{ color: 'var(--yg-yellow)' }} />
              <span style={{ fontSize: 13, fontWeight: 700 }}>Рулетка удачи</span>
            </div>
            <div className="text-dim font-mono" style={{ fontSize: 11 }}>JACKPOT</div>
          </div>
          <RouletteWheel
            key={spinKey}
            prizes={prizes}
            isSpinning={isSpinning}
            onStart={() => {}}
            onFinish={handleFinish}
          />

          <button
            onClick={handleSpin}
            disabled={!canSpin}
            className={`mt-4 w-full h-14 yg-yellow-btn flex items-center justify-center gap-2 ${canSpin ? 'anim-glow-pulse' : ''}`}
            style={{ fontSize: 16 }}
          >
            <Sparkles size={18} />
            {isSpinning ? 'Крутится…' : `Крутить за ${SPIN_COST} ₽`}
          </button>
          {!isValid && (
            <div className="mt-2 text-center text-dim font-mono" style={{ fontSize: 11 }}>
              {prizes.length === 0 ? 'Добавьте призы в настройках' : `Сумма шансов ${totalChance.toFixed(1)}% ≠ 100%`}
            </div>
          )}
          {isValid && balance < SPIN_COST && (
            <div className="mt-2 text-center font-mono" style={{ fontSize: 11, color: 'var(--yg-red)' }}>
              Недостаточно средств
            </div>
          )}
        </section>

        {/* Jackpot banner */}
        <section className="mt-4 yg-card p-4 relative overflow-hidden anim-fade-up" style={{ animationDelay: '180ms', background: 'linear-gradient(135deg, #fce000 0%, #ffd633 50%, #f5c518 100%)' }}>
          <div className="absolute inset-0 shine pointer-events-none" />
          <div className="relative flex items-center justify-between text-black">
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.7 }}>СУПЕР ДЖЕКПОТ</div>
              <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                1 000 000 ₽
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, opacity: 0.7 }}>Каждый спин — шанс выиграть</div>
            </div>
            <div className="anim-coin">
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: '#000', boxShadow: 'inset 0 -4px 0 rgba(255,255,255,0.15)' }}>
                <span style={{ color: 'var(--yg-yellow)', fontSize: 26, fontWeight: 900 }}>₽</span>
              </div>
            </div>
          </div>
        </section>

        {/* Services / super-app grid */}
        <section className="mt-4 anim-fade-up" style={{ animationDelay: '220ms' }}>
          <div className="flex items-center justify-between px-1 mb-2">
            <span style={{ fontSize: 13, fontWeight: 700 }}>Сервисы</span>
            <span className="text-dim" style={{ fontSize: 11 }}>скоро</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <ServiceTile color="#4d9bff" icon="🎰" label="Слоты" />
            <ServiceTile color="#b478ff" icon="🃏" label="Карты" />
            <ServiceTile color="#ff7a5c" icon="🎯" label="Дартс" />
            <ServiceTile color="#4cd964" icon="🎁" label="Кейсы" />
          </div>
        </section>

        {/* Prizes list */}
        <section className="mt-5 anim-fade-up" style={{ animationDelay: '280ms' }}>
          <div className="flex items-center justify-between px-1 mb-2">
            <span style={{ fontSize: 13, fontWeight: 700 }}>Призовой пул</span>
            <Link to="/settings" className="text-dim flex items-center gap-0.5 hover:text-white" style={{ fontSize: 11 }}>
              Все <ChevronRight size={12} />
            </Link>
          </div>
          <div className="yg-card p-2 space-y-1">
            {prizes.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-2 rounded-2xl hover:bg-white/[0.03] transition-colors">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0" style={{ background: 'var(--yg-card-2)' }}>
                  <ImageWithFallback src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="truncate" style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div className="h-full" style={{ width: `${Math.min(100, p.chance)}%`, background: 'var(--yg-yellow)' }} />
                    </div>
                    <span className="font-mono text-dim" style={{ fontSize: 10 }}>{p.chance}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent activity */}
        {history.length > 0 && (
          <section className="mt-5 anim-fade-up" style={{ animationDelay: '320ms' }}>
            <div className="flex items-center justify-between px-1 mb-2">
              <span style={{ fontSize: 13, fontWeight: 700 }}>Последние выигрыши</span>
              <button onClick={() => setShowHistory(true)} className="text-dim flex items-center gap-0.5 hover:text-white" style={{ fontSize: 11 }}>
                Все <ChevronRight size={12} />
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
              {history.slice(0, 8).map(h => (
                <div key={h.id} className="shrink-0 w-24 yg-card-2 p-2">
                  <div className="w-full aspect-square rounded-xl overflow-hidden mb-1.5">
                    <ImageWithFallback src={h.prizeImage} alt={h.prizeName} className="w-full h-full object-cover" />
                  </div>
                  <div className="truncate" style={{ fontSize: 11, fontWeight: 600 }}>{h.prizeName}</div>
                  <div className="text-dim font-mono" style={{ fontSize: 9 }}>{fmtTime(h.timestamp)}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Bottom dock nav */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <div className="flex items-center gap-1 p-1.5 rounded-full"
          style={{ background: 'rgba(28,28,31,0.92)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 16px 50px -10px rgba(0,0,0,0.6)' }}>
          <DockBtn active icon={<Home size={18} />} label="Главная" />
          <DockBtn icon={<Search size={18} />} label="Поиск" />
          <DockBtn onClick={() => setShowHistory(true)} icon={<History size={18} />} label="История" />
          <Link to="/settings"><DockBtn icon={<Settings size={18} />} label="Настройки" /></Link>
          <DockBtn icon={<User size={18} />} label="Профиль" />
        </div>
      </nav>

      {/* Daily reward toast */}
      {dailyReward !== null && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 anim-scale yg-card px-4 py-3 flex items-center gap-3 glow-yellow">
          <Gift size={18} style={{ color: 'var(--yg-yellow)' }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Ежедневный бонус!</div>
            <div className="text-dim" style={{ fontSize: 11 }}>+{dailyReward} ₽ начислено</div>
          </div>
        </div>
      )}

      {/* Winner modal */}
      {winner && showWinner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 anim-fade"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)' }}
          onClick={() => setShowWinner(false)}>
          <div onClick={e => e.stopPropagation()}
            className="relative max-w-sm w-full yg-card p-6 anim-scale glow-yellow-strong">
            <button onClick={() => setShowWinner(false)} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-dim hover:text-white" style={{ background: 'var(--yg-card-2)' }}>
              <X size={14} />
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full mb-4" style={{ background: 'rgba(252,224,0,0.15)', color: 'var(--yg-yellow)', fontSize: 11, fontWeight: 700 }}>
                <Trophy size={12} /> ПОБЕДА
              </div>
              <div className="relative w-36 h-36 rounded-3xl overflow-hidden mb-4" style={{ border: '2px solid var(--yg-yellow)', boxShadow: '0 0 40px rgba(252,224,0,0.4)' }}>
                <ImageWithFallback src={winner.image} alt={winner.name} className="w-full h-full object-cover" />
              </div>
              <div className="text-dim" style={{ fontSize: 12 }}>Вам выпало</div>
              <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 2 }}>{winner.name}</div>
              {prizeValue(winner.name) > 0 && (
                <div className="mt-2 px-3 py-1 rounded-full" style={{ background: 'rgba(76,217,100,0.15)', color: 'var(--yg-green)', fontSize: 13, fontWeight: 700 }}>
                  +{fmtMoney(prizeValue(winner.name))} ₽
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 w-full mt-5">
                <button onClick={() => setShowWinner(false)} className="yg-ghost-btn h-11" style={{ fontSize: 14 }}>
                  Забрать
                </button>
                <button onClick={() => { setShowWinner(false); setTimeout(handleSpin, 200); }}
                  className="yg-yellow-btn h-11" style={{ fontSize: 14 }}>
                  Ещё раз
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History sheet */}
      {showHistory && (
        <div className="fixed inset-0 z-50 anim-fade" onClick={() => setShowHistory(false)}
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }}>
          <aside onClick={e => e.stopPropagation()}
            className="absolute bottom-0 inset-x-0 max-h-[85vh] yg-card anim-scale overflow-hidden flex flex-col"
            style={{ borderRadius: '28px 28px 0 0' }}>
            <div className="pt-2 flex justify-center">
              <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
            </div>
            <div className="px-5 pt-3 pb-2 flex items-center justify-between">
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>История</div>
                <div className="text-dim font-mono" style={{ fontSize: 11 }}>{history.length} записей</div>
              </div>
              <div className="flex items-center gap-1">
                {history.length > 0 && (
                  <button onClick={clear} className="w-9 h-9 rounded-full flex items-center justify-center text-dim hover:text-white" style={{ background: 'var(--yg-card-2)' }}>
                    <Trash2 size={14} />
                  </button>
                )}
                <button onClick={() => setShowHistory(false)} className="w-9 h-9 rounded-full flex items-center justify-center text-dim hover:text-white" style={{ background: 'var(--yg-card-2)' }}>
                  <X size={15} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-6">
              {history.length === 0 ? (
                <div className="py-14 flex flex-col items-center justify-center text-center px-8">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3" style={{ background: 'var(--yg-card-2)' }}>
                    <History size={22} className="text-dim" />
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Пока ничего не выпадало</div>
                  <div className="text-dim mt-1" style={{ fontSize: 12 }}>Крутите рулетку, и записи появятся здесь</div>
                </div>
              ) : (
                <ul className="space-y-1">
                  {history.map(h => (
                    <li key={h.id} className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-white/[0.04] transition-colors">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0" style={{ background: 'var(--yg-card-2)' }}>
                        <ImageWithFallback src={h.prizeImage} alt={h.prizeName} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="truncate" style={{ fontSize: 14, fontWeight: 600 }}>{h.prizeName}</div>
                        <div className="text-dim font-mono" style={{ fontSize: 11 }}>{fmtTime(h.timestamp)}</div>
                      </div>
                      {prizeValue(h.prizeName) > 0 && (
                        <div className="font-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--yg-green)' }}>
                          +{prizeValue(h.prizeName)} ₽
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function WidgetTile({ icon, label, value, accent, disabled, onClick }: {
  icon: React.ReactNode; label: string; value: string; accent?: boolean; disabled?: boolean; onClick?: () => void;
}) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="yg-card p-3 text-left transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 relative overflow-hidden"
      style={accent ? { background: 'linear-gradient(135deg, rgba(252,224,0,0.18), rgba(252,224,0,0.05))', border: '1px solid rgba(252,224,0,0.25)' } : undefined}>
      <div className="flex items-center justify-between">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: accent ? 'var(--yg-yellow)' : 'var(--yg-card-2)', color: accent ? '#000' : 'var(--yg-yellow)' }}>
          {icon}
        </div>
        {accent && <span className="w-2 h-2 rounded-full" style={{ background: 'var(--yg-yellow)', boxShadow: '0 0 8px var(--yg-yellow)' }} />}
      </div>
      <div className="text-dim mt-2" style={{ fontSize: 11 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em' }}>{value}</div>
    </button>
  );
}

function ServiceTile({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <button className="yg-card-2 aspect-square flex flex-col items-center justify-center gap-1 transition-all hover:-translate-y-0.5 hover:bg-white/[0.06]">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}22` }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
      </div>
      <div className="text-dim" style={{ fontSize: 10, fontWeight: 600 }}>{label}</div>
    </button>
  );
}

function DockBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-1.5 h-10 px-3 rounded-full transition-all"
      style={active
        ? { background: 'var(--yg-yellow)', color: '#000' }
        : { color: 'var(--yg-text-dim)' }}>
      {icon}
      {active && <span style={{ fontSize: 12, fontWeight: 700 }}>{label}</span>}
    </button>
  );
}
