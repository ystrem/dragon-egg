import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PavlikCustomization, PlayerSlot } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Footprints, Heart, Compass } from 'lucide-react';
import { ForestExplore3DScene } from './three/ForestExplore3DScene';

interface ForestGameplayProps {
  pavlikCustom: PavlikCustomization;
  slots: PlayerSlot[];
  onReachCabin: () => void;
}

export const ForestGameplay: React.FC<ForestGameplayProps> = ({
  pavlikCustom,
  onReachCabin,
}) => {
  const [distance, setDistance] = useState(1500);
  const [health, setHealth] = useState(100);
  const [lateralPos, setLateralPos] = useState(0); // -1..1
  const [isWalking, setIsWalking] = useState(false);
  const [isTrapped, setIsTrapped] = useState(false);
  const [logMessage, setLogMessage] = useState<string>(
    'Vstoupil jsi do hustého, tichého Praprapralesa. Sleduj zářící rudou 3D šipku!'
  );

  const trapsRef = useRef<{ dist: number; lat: number; active: boolean }[]>([]);
  useEffect(() => {
    const traps: { dist: number; lat: number; active: boolean }[] = [];
    for (let i = 0; i < 15; i++) {
      traps.push({
        dist: 120 + Math.floor((i + 0.5) * 90),
        lat: ((i % 5) - 2) * 0.4,
        active: true,
      });
    }
    trapsRef.current = traps;
  }, []);

  const walkTimerRef = useRef<number | null>(null);

  const takeStep = useCallback(
    (dx: number, forwardStep: number) => {
      soundEngine.playHeavyStep(false);

      setIsWalking(true);
      if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
      walkTimerRef.current = window.setTimeout(() => {
        setIsWalking(false);
        setIsTrapped(false);
      }, 240);

      setLateralPos((prevLat) => Math.max(-1, Math.min(1, prevLat + dx)));

      setDistance((prevDist) => {
        const nextDist = Math.max(0, prevDist - forwardStep);

        // Check nearby Šlahouny vine trap collision
        for (const trap of trapsRef.current) {
          if (trap.active && Math.abs(trap.dist - nextDist) < 28) {
            trap.active = false;
            soundEngine.playTrapHurt();
            setIsTrapped(true);
            setHealth((hp) => Math.max(10, hp - 12));
            setLogMessage('Pozor! Ze tmy vyletěl trnitý šlahoun! Pavlík ztratil 12 HP.');
            break;
          }
        }

        if (nextDist === 0) {
          soundEngine.playClick();
          onReachCabin();
        }
        return nextDist;
      });
    },
    [onReachCabin]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') takeStep(0, 60);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') takeStep(0, 35);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') takeStep(-0.25, 45);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') takeStep(0.25, 45);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [takeStep]);

  const progressRatio = (1500 - distance) / 1500;

  return (
    <div className="relative w-full h-full min-h-[600px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Prapraprales Stage */}
      <div className="absolute inset-0 z-0">
        <ForestExplore3DScene
          hero="PAVLIK"
          pavlikCustom={pavlikCustom}
          progressRatio={progressRatio}
          lateralOffset={lateralPos}
          isWalking={isWalking}
          isTrapped={isTrapped}
          showCabinAtEnd
        />
      </div>

      {/* Top HUD Stats Bar (no backdrop-blur over WebGL) */}
      <div className="w-full max-w-4xl mx-auto bg-black/80 border border-white/15 p-3 rounded-2xl flex items-center justify-between gap-4 z-10">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500 fill-red-500" />
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-400 font-mono uppercase">Pavlík Životy</span>
            <span className="text-sm font-bold text-red-400 font-mono tabular-nums">{health} / 100 HP</span>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-red-950/80 px-4 py-1.5 rounded-xl border border-red-500/40">
          <Compass className="w-5 h-5 text-red-400" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-red-300 font-mono uppercase">Vzdálenost k chatě</span>
            <span className="text-base font-black text-white font-mono tabular-nums">{distance} m</span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-xs text-zinc-300 font-mono">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-slate-200" /> Mapata
          </span>
          <span className="flex items-center gap-1.5 text-orange-400">
            <span className="w-2 h-2 rounded-full bg-orange-500" /> Ohnivák
          </span>
        </div>
      </div>

      {/* Bottom Compact Controls & Log */}
      <div className="z-10 w-full max-w-4xl mx-auto space-y-2.5">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => takeStep(-0.3, 50)}
            className="px-4 py-3 bg-black/80 hover:bg-zinc-900 border border-white/15 text-white rounded-xl text-xs font-bold font-mono transition cursor-pointer"
          >
            ← Vlevo
          </button>
          <button
            onClick={() => takeStep(0, 75)}
            className="px-6 py-3 bg-red-700 hover:bg-red-600 border border-red-400 text-white rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <Footprints className="w-4 h-4 text-white" />
            <span>KROK VPŘED (KŘUP!)</span>
          </button>
          <button
            onClick={() => takeStep(0.3, 50)}
            className="px-4 py-3 bg-black/80 hover:bg-zinc-900 border border-white/15 text-white rounded-xl text-xs font-bold font-mono transition cursor-pointer"
          >
            Vpravo →
          </button>
        </div>

        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center">
          <p className="text-xs text-emerald-300 font-mono tracking-wide">{logMessage}</p>
        </div>
      </div>
    </div>
  );
};
