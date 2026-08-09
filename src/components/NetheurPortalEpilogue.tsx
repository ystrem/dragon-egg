import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Compass, Flame, ArrowRight } from 'lucide-react';

interface NetheurPortalEpilogueProps {
  onReturnToMainMenu: () => void;
}

export const NetheurPortalEpilogue: React.FC<NetheurPortalEpilogueProps> = ({ onReturnToMainMenu }) => {
  const [phase, setPhase] = useState<'DARK_30S' | 'SPLIT_PORTAL_WALK' | 'NETHEUR_WORLD' | 'TO_BE_CONTINUED'>('DARK_30S');
  const [darkTimer, setDarkTimer] = useState(30);
  const [portalDist, setPortalDist] = useState(50);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (phase === 'DARK_30S' && darkTimer > 0) {
      interval = setInterval(() => {
        setDarkTimer((prev) => {
          if (prev % 3 === 0) soundEngine.playHeartbeat();
          if (prev <= 1) {
            setPhase('SPLIT_PORTAL_WALK');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [phase, darkTimer]);

  const handleStepIntoPortal = () => {
    soundEngine.playFootstep();
    const next = Math.max(0, portalDist - 10);
    setPortalDist(next);

    if (next === 0) {
      soundEngine.playPortalCollapse();
      setPhase('NETHEUR_WORLD');
      setTimeout(() => {
        setPhase('TO_BE_CONTINUED');
        setTimeout(() => {
          onReturnToMainMenu();
        }, 5000);
      }, 6000);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-black text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {phase === 'DARK_30S' && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-6 text-center z-50">
          <div className="w-4 h-4 bg-red-600 rounded-full animate-ping mb-6" />
          <h2 className="text-xl font-mono text-zinc-500 uppercase tracking-widest my-2">
            Hluboké, mocné dračí řvání potvrzuje spojenectví...
          </h2>
          <p className="text-3xl font-black font-mono text-red-500">{darkTimer} s</p>
          <button
            onClick={() => setPhase('SPLIT_PORTAL_WALK')}
            className="absolute bottom-6 right-6 text-xs text-zinc-600 underline font-mono"
          >
            [Přeskočit 30s tmy]
          </button>
        </div>
      )}

      {phase === 'SPLIT_PORTAL_WALK' && (
        <div className="flex-1 flex flex-col justify-between space-y-2">
          {/* 3 Horizontal Split Screens */}
          <div className="grid grid-rows-3 gap-2 flex-1">
            <div className="bg-sky-950/40 border border-sky-500/40 rounded-xl p-3 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-sky-300 uppercase">Horní Pruh: Mapata</span>
              <span className="text-[10px] font-mono text-zinc-400">Pohled z výšky černého draka</span>
            </div>

            <div className="bg-orange-950/40 border border-orange-500/40 rounded-xl p-3 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-orange-300 uppercase">Prostřední Pruh: Ohnivák</span>
              <span className="text-[10px] font-mono text-zinc-400">Spaluje trávu pod nohama</span>
            </div>

            <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-300 uppercase">Dolní Pruh: Honzík & Pavlík</span>
              <span className="text-[10px] font-mono text-zinc-400">Pavlík sedí na zádech draka</span>
            </div>
          </div>

          <button
            onClick={handleStepIntoPortal}
            className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition flex items-center justify-center gap-2 animate-bounce"
          >
            <Flame className="w-5 h-5 text-yellow-300" />
            <span>VSTOUPIT DO MAGMOVÉHO PORTÁLU ({portalDist} m)</span>
          </button>
        </div>
      )}

      {phase === 'NETHEUR_WORLD' && (
        <div className="absolute inset-0 bg-[#070202] flex flex-col items-center justify-center p-6 text-center z-50 animate-fade-in">
          <div className="max-w-2xl bg-black/80 border border-red-600/60 p-8 rounded-3xl shadow-2xl space-y-4">
            <h1 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-red-600 to-amber-500 font-serif uppercase tracking-tight">
              SVTĚT NETHEUR
            </h1>
            <p className="text-xs sm:text-sm font-mono text-zinc-300 leading-relaxed">
              Obsidiánová pustina, mraky rudého dýmu a pevnosti odlité z rudého kovu. V dálce se tyčí Pevnost Devíti, kde je ukradené dračí vejce!
            </p>
          </div>
        </div>
      )}

      {phase === 'TO_BE_CONTINUED' && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-6 text-center z-50 animate-fade-in">
          <h1 className="text-5xl sm:text-7xl font-black text-red-600 uppercase font-serif tracking-widest drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]">
            POKRAČOVÁNÍ PŘÍŠTĚ
          </h1>
          <p className="text-xs font-mono text-zinc-600 tracking-[0.5em] uppercase mt-4">
            Pavlík • Honzík • Mapata • Ohnivák
          </p>
        </div>
      )}
    </div>
  );
};
