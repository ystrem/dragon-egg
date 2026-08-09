import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Wind, Compass, ShieldAlert, Target } from 'lucide-react';

interface HonzikOskuterLandingProps {
  onSuccess: () => void;
  onHardcoreFail: () => void;
}

export const HonzikOskuterLanding: React.FC<HonzikOskuterLandingProps> = ({ onSuccess, onHardcoreFail }) => {
  const [distance, setDistance] = useState(1000); // 1000m flight
  const [phase, setPhase] = useState<'FLIGHT' | 'LANDING'>('FLIGHT');
  const [landingTarget, setLandingTarget] = useState<'LEFT' | 'CENTER' | 'RIGHT'>('CENTER');
  const [log, setLog] = useState('Honzík stoupá z louky k letu 1000 metrů na západ k hradu Oskuter. Sleduj jiné rytmické tlačítka!');

  const handleFlapUp = () => {
    soundEngine.playClick();
    setDistance((prev) => {
      const next = Math.max(0, prev - 100);
      if (next === 0) {
        setPhase('LANDING');
        setLog('Honzík doletěl nad hrad Oskuter! Dole u brány stojí Pavlík. Přistan přesně NA VOLNÉ MÍSTO VLEVO nebo VPRAVO! Pokud přistaneš přímo NA PAVLÍKA (Uprostřed), rozmáčkneš ho a hra okamžitě končí pro všechny!');
        return 0;
      }
      setLog(`Honzík mávnul křídly směrem nahoru! Zbývá ${next} metrů.`);
      return next;
    });
  };

  const handleFlapDown = () => {
    soundEngine.playClick();
    setDistance((prev) => {
      const next = Math.max(0, prev - 100);
      if (next === 0) {
        setPhase('LANDING');
        setLog('Honzík doletěl nad hrad Oskuter! Dole u brány stojí Pavlík. Přistan přesně NA VOLNÉ MÍSTO VLEVO nebo VPRAVO! Pokud přistaneš přímo NA PAVLÍKA (Uprostřed), rozmáčkneš ho a hra okamžitě končí pro všechny!');
        return 0;
      }
      setLog(`Honzík mávnul křídly směrem dolů! Zbývá ${next} metrů.`);
      return next;
    });
  };

  const handleExecuteLanding = (spot: 'LEFT' | 'CENTER' | 'RIGHT') => {
    if (spot === 'CENTER') {
      soundEngine.playTrapHurt();
      setLog('TRAGÉDIE! Honzík odhadl špatně místo a přistál přímo NA PAVLÍKA! Svou obří vahou ho rozmáčkl! HARDCORE GAME OVER!');
      setTimeout(() => {
        onHardcoreFail();
      }, 3000);
    } else {
      soundEngine.playFootstep();
      setLog('DOKONALÉ PŘISTÁNÍ! Honzík těžce dopadl vedle Pavlíka, až se zvedl prach. Oba teď stojí před zavřenou branou hradu Oskuter!');
      setTimeout(() => {
        onSuccess();
      }, 2000);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-emerald-950/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-red-900/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Header Info */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest font-bold">
            Hráč 2 • Honzíkův Vzlet & Manévr Přistání
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'FLIGHT' ? 'Vzlet k Oskuteru (1000 m)' : 'Precizní Přistání u Brány'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-emerald-950/40 backdrop-blur-md px-4 py-2 rounded-xl border border-emerald-500/30">
          <Compass className="w-5 h-5 text-emerald-400 animate-spin" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">VZDÁLENOST</span>
            <span className="text-lg font-black text-emerald-300 font-mono">{distance} m</span>
          </div>
        </div>
      </div>

      {/* Main Gameplay Screen */}
      <div className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden">
        {phase === 'FLIGHT' ? (
          <div className="flex flex-col items-center justify-center space-y-6 w-full">
            <div className="w-48 h-28 bg-emerald-950 border-2 border-emerald-600 rounded-3xl relative flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              <span className="font-bold text-xs text-emerald-200 uppercase">Obří Honzík v Letu</span>
            </div>

            {/* Flight buttons for Honzík (Up/Down rhythm) */}
            <div className="flex gap-4 w-full max-w-md">
              <button
                onClick={handleFlapUp}
                className="flex-1 py-4 bg-emerald-700/80 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-emerald-500 shadow-xl transition flex items-center justify-center gap-2"
              >
                <Wind className="w-4 h-4" />
                <span>MÁVNOUT NAHORU</span>
              </button>

              <button
                onClick={handleFlapDown}
                className="flex-1 py-4 bg-emerald-800/80 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-emerald-500 shadow-xl transition flex items-center justify-center gap-2"
              >
                <Wind className="w-4 h-4" />
                <span>MÁVNOUT DOLŮ</span>
              </button>
            </div>
          </div>
        ) : (
          /* Landing Spot Choice */
          <div className="w-full flex flex-col items-center justify-between h-full space-y-4">
            <div className="text-center">
              <h3 className="text-xl font-black text-white uppercase font-serif">
                Kritické Přistání vedle Pavlíka!
              </h3>
              <p className="text-xs text-red-300 font-mono max-w-md my-1">
                Zvol cílové místo dopadu obřího draka Honzíka:
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 w-full max-w-lg">
              <button
                onClick={() => handleExecuteLanding('LEFT')}
                className="p-4 bg-emerald-900/60 hover:bg-emerald-600 border border-emerald-500 rounded-xl transition text-center"
              >
                <Target className="w-6 h-6 text-emerald-300 mx-auto mb-1" />
                <span className="font-bold text-xs text-white uppercase block">1. Volno Vlevo</span>
                <span className="text-[9px] text-emerald-300 font-mono">BEZPEČNÉ</span>
              </button>

              <button
                onClick={() => handleExecuteLanding('CENTER')}
                className="p-4 bg-red-950/80 hover:bg-red-800 border border-red-600 rounded-xl transition text-center"
              >
                <ShieldAlert className="w-6 h-6 text-red-500 mx-auto mb-1 animate-bounce" />
                <span className="font-bold text-xs text-red-200 uppercase block">2. Uprostřed (Pavlík)</span>
                <span className="text-[9px] text-red-400 font-mono">ROZMÁČKNE PAVLÍKA!</span>
              </button>

              <button
                onClick={() => handleExecuteLanding('RIGHT')}
                className="p-4 bg-emerald-900/60 hover:bg-emerald-600 border border-emerald-500 rounded-xl transition text-center"
              >
                <Target className="w-6 h-6 text-emerald-300 mx-auto mb-1" />
                <span className="font-bold text-xs text-white uppercase block">3. Volno Vpravo</span>
                <span className="text-[9px] text-emerald-300 font-mono">BEZPEČNÉ</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Log Footer */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-emerald-300">
        {log}
      </div>
    </div>
  );
};
