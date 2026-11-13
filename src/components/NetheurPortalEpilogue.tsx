import React, { useState, useEffect } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Flame } from 'lucide-react';
import { AllianceAndPortal3DScene } from './three/AllianceAndPortal3DScene';

interface NetheurPortalEpilogueProps {
  pavlikCustom?: PavlikCustomization;
  onReturnToMainMenu: () => void;
}

export const NetheurPortalEpilogue: React.FC<NetheurPortalEpilogueProps> = ({
  pavlikCustom,
  onReturnToMainMenu,
}) => {
  const [phase, setPhase] = useState<'DARK_30S' | 'SPLIT_PORTAL_WALK' | 'NETHEUR_WORLD' | 'TO_BE_CONTINUED'>('DARK_30S');
  const [darkTimer, setDarkTimer] = useState(30);
  const [portalDist, setPortalDist] = useState(50);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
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
        }, 4500);
      }, 4500);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-black text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {phase === 'DARK_30S' ? (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-6 text-center z-50">
          <div className="w-3.5 h-3.5 bg-red-600 rounded-full mb-6 shadow-[0_0_20px_#ef4444]" />
          <h2 className="text-xl font-mono text-zinc-400 uppercase tracking-widest my-2">
            Hluboké, mocné dračí řvání potvrzuje spojenectví...
          </h2>
          <p className="text-3xl font-black font-mono text-red-500 tabular-nums">{darkTimer} s</p>
          <button
            onClick={() => setPhase('SPLIT_PORTAL_WALK')}
            className="absolute bottom-6 right-6 text-xs text-zinc-500 hover:text-zinc-200 underline font-mono cursor-pointer"
          >
            [Přeskočit 30s tmy]
          </button>
        </div>
      ) : (
        <>
          {/* Fullscreen Three.js 3-Way Horizontal Splitscreen & Netheur Wasteland */}
          <div className="absolute inset-0 z-0">
            <AllianceAndPortal3DScene
              mode="NETHEUR_EPILOGUE"
              subPhase={phase}
              portalDist={portalDist}
              pavlikCustom={pavlikCustom}
            />
          </div>

          {phase === 'SPLIT_PORTAL_WALK' && (
            <>
              {/* Viewport Split Guide Badges */}
              <div className="z-10 flex flex-col justify-between h-full pointer-events-none">
                <div className="space-y-2 pointer-events-none">
                  <div className="inline-block bg-black/80 border border-sky-500/40 px-3 py-1 rounded-lg">
                    <span className="text-[11px] font-mono font-bold text-sky-300 uppercase">
                      Horní Pruh: Mapata (Pohled z výšky)
                    </span>
                  </div>
                </div>

                <div className="self-start bg-black/80 border border-orange-500/40 px-3 py-1 rounded-lg">
                  <span className="text-[11px] font-mono font-bold text-orange-300 uppercase">
                    Prostřední Pruh: Ohnivák (Magmový žár)
                  </span>
                </div>

                <div className="space-y-3 pointer-events-auto">
                  <div className="inline-block bg-black/80 border border-emerald-500/40 px-3 py-1 rounded-lg">
                    <span className="text-[11px] font-mono font-bold text-emerald-300 uppercase">
                      Dolní Pruh: Honzík &amp; Pavlík
                    </span>
                  </div>

                  <button
                    onClick={handleStepIntoPortal}
                    className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Flame className="w-5 h-5 text-yellow-300" />
                    <span>VSTOUPIT DO MAGMOVÉHO PORTÁLU ({portalDist} m)</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {phase === 'NETHEUR_WORLD' && (
            <div className="z-20 m-auto max-w-2xl bg-black/85 border border-red-600/60 p-8 rounded-3xl shadow-2xl space-y-4 text-center">
              <h1 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-red-600 to-amber-500 font-serif uppercase tracking-tight">
                SVĚT NETHEUR
              </h1>
              <p className="text-xs sm:text-sm font-mono text-zinc-200 leading-relaxed">
                Obsidiánová pustina, mraky rudého dýmu a pevnosti odlité z rudého kovu. V dálce se tyčí Pevnost Devíti, kde je ukradené dračí vejce!
              </p>
            </div>
          )}

          {phase === 'TO_BE_CONTINUED' && (
            <div className="z-20 m-auto bg-black/85 border border-red-500/40 px-10 py-8 rounded-3xl text-center">
              <h1 className="text-4xl sm:text-6xl font-black text-red-600 uppercase font-serif tracking-widest">
                POKRAČOVÁNÍ PŘÍŠTĚ
              </h1>
              <p className="text-xs font-mono text-zinc-400 tracking-[0.5em] uppercase mt-4">
                Pavlík • Honzík • Mapata • Ohnivák
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
