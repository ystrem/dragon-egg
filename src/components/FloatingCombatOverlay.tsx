import React from 'react';
import { Sword, Flame, Shield, Skull, Zap } from 'lucide-react';

export type CombatEventKind = 'damage' | 'crit' | 'ability' | 'dodge' | 'hazard';

export interface FloatingCombatEvent {
  id: number;
  text: string;
  subtext?: string;
  kind: CombatEventKind;
  /** Horizontal percentage (15-85) inside arena */
  x: number;
  /** Vertical percentage (15-75) inside arena */
  y: number;
  timestamp: string;
}

interface FloatingCombatOverlayProps {
  events: FloatingCombatEvent[];
  title?: string;
  compact?: boolean;
}

const KIND_STYLES: Record<
  CombatEventKind,
  {
    floatText: string;
    logBorder: string;
    badgeText: string;
    label: string;
  }
> = {
  damage: {
    floatText: 'text-amber-300 drop-shadow-[0_2px_10px_rgba(245,158,11,0.75)]',
    logBorder: 'border-amber-500/35 bg-amber-950/55',
    badgeText: 'text-amber-300',
    label: 'ZÁSAH',
  },
  crit: {
    floatText: 'text-red-400 drop-shadow-[0_2px_14px_rgba(239,68,68,0.9)] text-2xl sm:text-3xl',
    logBorder: 'border-red-500/45 bg-red-950/65',
    badgeText: 'text-red-300',
    label: 'KRITICKÝ',
  },
  ability: {
    floatText: 'text-sky-300 drop-shadow-[0_2px_12px_rgba(56,189,248,0.8)]',
    logBorder: 'border-sky-500/40 bg-sky-950/55',
    badgeText: 'text-sky-300',
    label: 'SCHOPNOST',
  },
  dodge: {
    floatText: 'text-emerald-300 drop-shadow-[0_2px_10px_rgba(16,185,129,0.75)]',
    logBorder: 'border-emerald-500/40 bg-emerald-950/55',
    badgeText: 'text-emerald-300',
    label: 'ÚHYB',
  },
  hazard: {
    floatText: 'text-rose-400 drop-shadow-[0_2px_12px_rgba(244,63,94,0.85)]',
    logBorder: 'border-rose-500/45 bg-rose-950/65',
    badgeText: 'text-rose-300',
    label: 'HROZBA',
  },
};

function renderKindIcon(kind: CombatEventKind) {
  switch (kind) {
    case 'crit':
      return <Flame className="w-3.5 h-3.5 text-red-400 shrink-0" />;
    case 'ability':
      return <Zap className="w-3.5 h-3.5 text-sky-400 shrink-0" />;
    case 'dodge':
      return <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    case 'hazard':
      return <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
    default:
      return <Sword className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
  }
}

export const FloatingCombatOverlay: React.FC<FloatingCombatOverlayProps> = ({
  events,
  title = 'Bojový záznam',
  compact = false,
}) => {
  const recentLogs = events.slice(-4).reverse();

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden select-none">
      {/* Floating Damage Numbers & Ability Triggers */}
      {events.map((ev) => {
        const style = KIND_STYLES[ev.kind];
        return (
          <div
            key={ev.id}
            style={{ left: `${ev.x}%`, top: `${ev.y}%` }}
            className="absolute animate-float-combat flex flex-col items-center text-center"
          >
            <span
              className={`font-black font-mono tabular-nums tracking-tight whitespace-nowrap ${
                ev.kind === 'crit' ? '' : compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
              } ${style.floatText}`}
            >
              {ev.text}
            </span>
            {ev.subtext && (
              <span className="mt-0.5 px-2 py-0.5 rounded bg-black/80 border border-white/15 text-[10px] font-bold tracking-wide text-white whitespace-nowrap">
                {ev.subtext}
              </span>
            )}
          </div>
        );
      })}

      {/* Real-Time Floating Combat Log Ticker */}
      {recentLogs.length > 0 && (
        <div
          className={`absolute ${
            compact ? 'top-2 right-2 w-60 sm:w-68' : 'top-3 right-3 w-64 sm:w-76'
          } flex flex-col gap-1.5`}
        >
          <div className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-black/85 border border-white/15 text-[10px] font-mono text-zinc-400">
            <span className="font-semibold text-zinc-200">{title}</span>
            <span className="tabular-nums">{events.length} akcí</span>
          </div>

          {recentLogs.map((entry, idx) => {
            const style = KIND_STYLES[entry.kind];
            return (
              <div
                key={entry.id}
                style={{ opacity: Math.max(0.55, 1 - idx * 0.14) }}
                className={`animate-combat-log flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] ${style.logBorder}`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {renderKindIcon(entry.kind)}
                  <span className="text-zinc-100 font-medium truncate">
                    {entry.subtext || entry.text}
                  </span>
                </div>
                <span className={`font-mono font-bold tabular-nums shrink-0 ${style.badgeText}`}>
                  {entry.text}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
