import React, { useEffect, useRef, useState } from 'react';
import { Prize } from './types';
import { ImageWithFallback } from './components/figma/ImageWithFallback';

interface Props {
  prizes: Prize[];
  isSpinning: boolean;
  onFinish: (prize: Prize) => void;
  onStart: () => void;
}

const ITEM_WIDTH = 128;
const VISIBLE_COUNT = 60;

function pickWinner(prizes: Prize[]): Prize {
  const total = prizes.reduce((s, p) => s + Math.max(0, p.chance), 0);
  if (total <= 0) return prizes[Math.floor(Math.random() * prizes.length)];
  let r = Math.random() * total;
  for (const p of prizes) { r -= Math.max(0, p.chance); if (r <= 0) return p; }
  return prizes[prizes.length - 1];
}

function buildStrip(prizes: Prize[], count: number): Prize[] {
  if (!prizes.length) return [];
  return Array.from({ length: count }, () => prizes[Math.floor(Math.random() * prizes.length)]);
}

export function RouletteWheel({ prizes, isSpinning, onFinish, onStart }: Props) {
  const [strip, setStrip] = useState<Prize[]>(() => buildStrip(prizes, VISIBLE_COUNT));
  const [offset, setOffset] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSpinning || !prizes.length) return;
    const winner = pickWinner(prizes);
    const targetIdx = VISIBLE_COUNT - 8;
    const newStrip = buildStrip(prizes, VISIBLE_COUNT);
    newStrip[targetIdx] = winner;
    setStrip(newStrip);
    setWinnerIdx(null);
    setAnimating(false);
    setOffset(0);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const containerW = containerRef.current?.offsetWidth ?? 800;
        const jitter = (Math.random() - 0.5) * (ITEM_WIDTH * 0.55);
        const target = targetIdx * ITEM_WIDTH + ITEM_WIDTH / 2 - containerW / 2 + jitter;
        setAnimating(true);
        setOffset(target);
        onStart();
        const dur = 6500;
        setTimeout(() => { setWinnerIdx(targetIdx); onFinish(winner); }, dur + 50);
      });
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpinning]);

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-3xl"
        style={{
          height: 160,
          background: 'linear-gradient(180deg, #18181b 0%, #0f0f11 100%)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-28 z-10"
          style={{ background: 'linear-gradient(to right, #0c0c0d, transparent)' }} />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-28 z-10"
          style={{ background: 'linear-gradient(to left, #0c0c0d, transparent)' }} />

        {/* center yellow line */}
        <div className="pointer-events-none absolute top-3 bottom-3 left-1/2 -translate-x-1/2 z-20 w-[2px] rounded-full"
          style={{ background: 'var(--yg-yellow)', boxShadow: '0 0 20px var(--yg-yellow), 0 0 40px rgba(252,224,0,0.6)' }} />
        {/* top pointer */}
        <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-[2px] z-30">
          <svg width="20" height="14" viewBox="0 0 20 14"><path d="M10 14L0 0h20L10 14z" fill="var(--yg-yellow)"/></svg>
        </div>
        <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-[2px] z-30 rotate-180">
          <svg width="20" height="14" viewBox="0 0 20 14"><path d="M10 14L0 0h20L10 14z" fill="var(--yg-yellow)"/></svg>
        </div>

        <div
          className="flex h-full items-center"
          style={{
            transform: `translateX(${-offset}px)`,
            transition: animating ? 'transform 6.5s cubic-bezier(0.12, 0.9, 0.18, 1)' : 'none',
            willChange: 'transform',
          }}
        >
          {strip.map((p, i) => (
            <div key={i} className="shrink-0 px-2" style={{ width: ITEM_WIDTH }}>
              <div
                className={`relative h-[128px] rounded-2xl overflow-hidden transition-all duration-300 ${winnerIdx === i ? 'scale-[1.06]' : ''}`}
                style={{
                  border: winnerIdx === i ? '2px solid var(--yg-yellow)' : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: winnerIdx === i ? '0 0 40px rgba(252,224,0,0.55), 0 0 80px rgba(252,224,0,0.25)' : 'none',
                  background: '#1c1c1f',
                }}
              >
                <ImageWithFallback src={p.image} alt={p.name} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.05) 60%)' }} />
                <div className="absolute bottom-0 left-0 right-0 p-2 text-white truncate" style={{ fontSize: 12, fontWeight: 700 }}>
                  {p.name}
                </div>
                <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md font-mono"
                  style={{ fontSize: 9, background: 'rgba(0,0,0,0.55)', color: 'var(--yg-yellow)', fontWeight: 700 }}>
                  {p.chance}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
