import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Wind, Compass, ShieldAlert, Target } from 'lucide-react';
import { FlightAndLanding3DScene } from './three/FlightAndLanding3DScene';

interface HonzikOskuterLandingProps {
  onSuccess: () => void;
  onHardcoreFail: () => void;
}

export const HonzikOskuterLanding: React.FC<HonzikOskuterLandingProps> = ({ onSuccess, onHardcoreFail }) => {
  const [distance, setDistance] = useState(1000);
  const [phase, setPhase] = useState<'FLIGHT' | 'LANDING'>('FLIGHT');
  const [log, setLog] = useState('Honzík stoupá z louky k letu 1000 metrů na západ k hradu Oskuter.');

  const handleFlap = (dir: 'UP' | 'DOWN') => {
    soundEngine.playClick();
    setDistance((prev) => {
      const next = Math.max(0, prev - 200);
      if (next === 0) {
        setPhase('LANDING');
        setLog('Honzík doletěl nad hrad Oskuter! Dole u brány stojí Pavlík. Přistaň přesně NA VOLNÉ MÍSTO VLEVO nebo VPRAVO!');
        return 0;
      }
      setLog(`Honzík mávnul křídly směrem ${dir === 'UP' ? 'nahoru' : 'dolů'}! Zbývá ${next} metrů.`);
      return next;
    });
  };

  const handleExecuteLanding = (spot: 'LEFT' | 'CENTER' | 'RIGHT') => {
    if (spot === 'CENTER') {
      soundEngine.playTrapHurt();
      setLog('TRAGÉDIE! Honzík přistál přímo NA PAVLÍKA! Svou obří vahou ho rozmáčkl! HARDCORE GAME OVER!');
      setTimeout(() => {
        onHardcoreFail();
      }, 2400);
    } else {
      soundEngine.playFootstep();
      setLog('DOKONALÉ PŘISTÁNÍ! Honzík těžce dopadl vedle Pavlíka před bránou hradu Oskuter!');
      setTimeout(() => {
        onSuccess();
      }, 1500);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Flight & Castle Target Landing */}
      <div className="absolute inset-0 z-0">
        <FlightAndLanding3DScene
          mode="HONZIK_OSKUTER"
          subPhase={phase}
        />
      </div>

      {/* Header Info */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-4 rounded-2xl flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest font-bold">
            Hráč 2 • Honzíkův Vzlet &amp; Manévr Přistání
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'FLIGHT' ? 'Vzlet k Oskuteru (1000 m)' : 'Precizní Přistání u Brány'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-emerald-950/90 px-4 py-2 rounded-xl border border-emerald-500/40">
          <Compass className="w-5 h-5 text-emerald-400" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">VZDÁLENOST</span>
            <span className="text-lg font-black text-emerald-300 font-mono tabular-nums">{distance} m</span>
          </div>
        </div>
      </div>

      {/* Controls & Log Footer */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        {phase === 'FLIGHT' ? (
          <div className="flex gap-3">
            <button
              onClick={() => handleFlap('UP')}
              className="flex-1 py-4 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-emerald-400 shadow-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Wind className="w-4 h-4" />
              <span>MÁVNOUT NAHORU (200M)</span>
            </button>

            <button
              onClick={() => handleFlap('DOWN')}
              className="flex-1 py-4 bg-emerald-800 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-emerald-400 shadow-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Wind className="w-4 h-4" />
              <span>MÁVNOUT DOLŮ (200M)</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleExecuteLanding('LEFT')}
              className="p-3.5 bg-emerald-950/90 hover:bg-emerald-700 border border-emerald-400 rounded-xl transition text-center cursor-pointer"
            >
              <Target className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <span className="font-bold text-xs text-white uppercase block">1. Volno Vlevo</span>
              <span className="text-[9px] text-emerald-300 font-mono">BEZPEČNÉ</span>
            </button>

            <button
              onClick={() => handleExecuteLanding('CENTER')}
              className="p-3.5 bg-red-950/90 hover:bg-red-800 border border-red-500 rounded-xl transition text-center cursor-pointer"
            >
              <ShieldAlert className="w-5 h-5 text-red-400 mx-auto mb-1" />
              <span className="font-bold text-xs text-red-200 uppercase block">2. Uprostřed (Pavlík)</span>
              <span className="text-[9px] text-red-400 font-mono">ROZMÁČKNE PAVLÍKA!</span>
            </button>

            <button
              onClick={() => handleExecuteLanding('RIGHT')}
              className="p-3.5 bg-emerald-950/90 hover:bg-emerald-700 border border-emerald-400 rounded-xl transition text-center cursor-pointer"
            >
              <Target className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <span className="font-bold text-xs text-white uppercase block">3. Volno Vpravo</span>
              <span className="text-[9px] text-emerald-300 font-mono">BEZPEČNÉ</span>
            </button>
          </div>
        )}

        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-emerald-300">
          {log}
        </div>
      </div>
    </div>
  );
};
