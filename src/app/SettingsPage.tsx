import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Plus, Trash2, Image as ImageIcon, Upload, RotateCcw, Check, AlertCircle, GripVertical, Copy, Sparkles, Scale } from 'lucide-react';
import { usePrizes } from './usePrizes';
import { Prize, defaultPrizes } from './types';
import { ImageWithFallback } from './components/figma/ImageWithFallback';

export function SettingsPage() {
  const { prizes, savePrizes } = usePrizes();
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const total = useMemo(() => prizes.reduce((s, p) => s + (Number(p.chance) || 0), 0), [prizes]);
  const ok = Math.abs(total - 100) < 0.01 && prizes.length > 0;

  const update = (id: string, patch: Partial<Prize>) => {
    savePrizes(prizes.map(p => p.id === id ? { ...p, ...patch } : p));
  };
  const remove = (id: string) => savePrizes(prizes.filter(p => p.id !== id));
  const duplicate = (id: string) => {
    const idx = prizes.findIndex(p => p.id === id); if (idx < 0) return;
    const src = prizes[idx];
    const copy: Prize = { ...src, id: crypto.randomUUID(), name: `${src.name} (копия)` };
    const out = [...prizes]; out.splice(idx + 1, 0, copy); savePrizes(out);
  };
  const add = () => savePrizes([...prizes, { id: crypto.randomUUID(), name: 'Новый приз', chance: 0, image: '' }]);
  const reset = () => { if (confirm('Сбросить к призам по умолчанию?')) savePrizes(defaultPrizes); };
  const normalize = () => {
    if (total === 0) return;
    const factor = 100 / total;
    savePrizes(prizes.map(p => ({ ...p, chance: Math.round(p.chance * factor * 10) / 10 })));
  };
  const equalize = () => {
    if (prizes.length === 0) return;
    const each = Math.round((100 / prizes.length) * 10) / 10;
    const out = prizes.map(p => ({ ...p, chance: each }));
    const diff = +(100 - out.reduce((s, p) => s + p.chance, 0)).toFixed(1);
    if (diff !== 0) out[0] = { ...out[0], chance: +(out[0].chance + diff).toFixed(1) };
    savePrizes(out);
  };

  const onDragStart = (id: string) => setDraggingId(id);
  const onDragOver = (e: React.DragEvent) => e.preventDefault();
  const onDrop = (id: string) => {
    if (!draggingId || draggingId === id) return;
    const from = prizes.findIndex(p => p.id === draggingId);
    const to = prizes.findIndex(p => p.id === id);
    const out = [...prizes];
    const [m] = out.splice(from, 1); out.splice(to, 0, m);
    savePrizes(out); setDraggingId(null);
  };

  return (
    <div className="min-h-screen pb-24 bg-noise" style={{ background: 'var(--yg-bg)' }}>
      <header className="sticky top-0 z-40" style={{ background: 'rgba(12,12,13,0.85)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'var(--yg-card)' }}>
            <ArrowLeft size={16} />
          </Link>
          <div style={{ fontSize: 15, fontWeight: 700 }}>Настройки</div>
          <div
            className="flex items-center gap-1 px-2.5 h-8 rounded-full font-mono"
            style={{
              fontSize: 11, fontWeight: 700,
              background: ok ? 'rgba(76,217,100,0.15)' : 'rgba(255,69,58,0.15)',
              color: ok ? 'var(--yg-green)' : 'var(--yg-red)',
            }}>
            {ok ? <Check size={11} /> : <AlertCircle size={11} />} {total.toFixed(1)}%
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-3">
        <div className="anim-fade-up mb-4">
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            Призовой<br />пул
          </h1>
          <p className="text-dim mt-2" style={{ fontSize: 13 }}>
            Управляйте призами, шансами и фото. Сумма шансов должна быть 100%.
          </p>
        </div>

        {/* Progress bar */}
        <div className="yg-card p-4 anim-fade-up" style={{ animationDelay: '60ms' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-dim" style={{ fontSize: 12, fontWeight: 600 }}>Распределение</span>
            <span className="font-mono" style={{ fontSize: 12, fontWeight: 700, color: ok ? 'var(--yg-green)' : 'var(--yg-yellow)' }}>
              {total.toFixed(1)} / 100%
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden flex" style={{ background: 'rgba(255,255,255,0.06)' }}>
            {prizes.map((p, i) => (
              <div key={p.id} style={{
                width: `${Math.max(0, Math.min(100, (p.chance / Math.max(total, 100)) * 100))}%`,
                background: `hsl(${(i * 53 + 50) % 360}, 85%, 60%)`,
              }} />
            ))}
          </div>
        </div>

        {/* Action chips */}
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar anim-fade-up" style={{ animationDelay: '100ms' }}>
          <Chip onClick={add} primary><Plus size={14} /> Добавить</Chip>
          <Chip onClick={normalize} disabled={total === 0}><Sparkles size={14} /> К 100%</Chip>
          <Chip onClick={equalize} disabled={prizes.length === 0}><Scale size={14} /> Уравнять</Chip>
          <Chip onClick={reset}><RotateCcw size={14} /> Сбросить</Chip>
        </div>

        {/* Prize cards */}
        <ul className="mt-4 space-y-2">
          {prizes.map((p, i) => (
            <li
              key={p.id}
              draggable
              onDragStart={() => onDragStart(p.id)}
              onDragOver={onDragOver}
              onDrop={() => onDrop(p.id)}
              className={`yg-card p-3 anim-fade-up transition-all ${draggingId === p.id ? 'opacity-50' : ''}`}
              style={{ animationDelay: `${140 + i * 30}ms` }}
            >
              <div className="flex gap-3 items-center">
                <button className="text-dim cursor-grab active:cursor-grabbing shrink-0" title="Перетащить">
                  <GripVertical size={16} />
                </button>

                <PrizeImage prize={p} onChange={(image) => update(p.id, { image })} />

                <div className="flex-1 grid grid-cols-[1fr_90px] gap-2 min-w-0">
                  <input
                    value={p.name}
                    onChange={e => update(p.id, { name: e.target.value })}
                    placeholder="Название"
                    className="w-full h-10 px-3 rounded-xl bg-transparent text-sm outline-none focus:ring-2"
                    style={{ background: 'var(--yg-card-2)', color: 'var(--yg-text)', fontWeight: 600 }}
                  />
                  <div className="relative">
                    <input
                      type="number" min={0} max={100} step={0.1}
                      value={p.chance}
                      onChange={e => update(p.id, { chance: Math.max(0, Math.min(100, Number(e.target.value))) })}
                      className="w-full h-10 px-3 pr-7 rounded-xl bg-transparent text-sm font-mono outline-none"
                      style={{ background: 'var(--yg-card-2)', color: 'var(--yg-yellow)', fontWeight: 700 }}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-dim font-mono" style={{ fontSize: 11 }}>%</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 shrink-0">
                  <button onClick={() => duplicate(p.id)} title="Дублировать" className="w-7 h-7 rounded-lg flex items-center justify-center text-dim hover:text-white hover:bg-white/5">
                    <Copy size={13} />
                  </button>
                  <button onClick={() => remove(p.id)} title="Удалить" className="w-7 h-7 rounded-lg flex items-center justify-center text-dim hover:bg-red-500/15"
                    style={{}} onMouseOver={e => (e.currentTarget.style.color = 'var(--yg-red)')} onMouseOut={e => (e.currentTarget.style.color = '')}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {prizes.length === 0 && (
          <div className="yg-card p-10 mt-4 text-center">
            <div className="text-dim text-sm mb-3">Нет призов</div>
            <button onClick={add} className="yg-yellow-btn h-10 px-4 inline-flex items-center gap-1.5" style={{ fontSize: 13 }}>
              <Plus size={14} /> Добавить первый
            </button>
          </div>
        )}

        <div className="mt-6">
          <Link to="/" className={`block w-full text-center h-14 rounded-full flex items-center justify-center gap-2 ${ok ? 'yg-yellow-btn anim-glow-pulse' : 'yg-ghost-btn opacity-60 pointer-events-none'}`} style={{ fontSize: 15 }}>
            <Check size={16} /> Готово
          </Link>
        </div>
      </main>
    </div>
  );
}

function Chip({ children, onClick, disabled, primary }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; primary?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`shrink-0 h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 transition-all disabled:opacity-40 ${primary ? 'yg-yellow-btn' : 'yg-ghost-btn'}`}
      style={{ fontSize: 12 }}>
      {children}
    </button>
  );
}

function PrizeImage({ prize, onChange }: { prize: Prize; onChange: (img: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const onFile = (f?: File) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(f);
  };
  return (
    <div className="shrink-0">
      <button
        onClick={() => inputRef.current?.click()}
        className="relative w-14 h-14 rounded-2xl overflow-hidden transition-all group/img"
        style={{ background: 'var(--yg-card-2)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        {prize.image ? (
          <ImageWithFallback src={prize.image} alt={prize.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-dim">
            <ImageIcon size={18} />
          </div>
        )}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center" style={{ color: 'var(--yg-yellow)' }}>
          <Upload size={14} />
        </div>
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}
