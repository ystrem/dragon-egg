import React, { useState, useEffect } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Wind, Bug } from 'lucide-react';
import { FlightAndLanding3DScene } from './three/FlightAndLanding3DScene';

interface CourtyardStealthFlightProps {
  pavlikCustom?: PavlikCustomization;
  onFlightSuccess: () => void;
}

export const CourtyardStealthFlight: React.FC<CourtyardStealthFlightProps> = ({
  pavlikCustom,
  onFlightSuccess,
}) => {
  const [phase, setPhase] = useState<'STEALTH_COURTYARD' | 'FLIGHT_ESCAPE'>('STEALTH_COURTYARD');
  const [isHoldingBreath, setIsHoldingBreath] = useState(false);
  const [hasInsects, setHasInsects] = useState(false);
  const [stealthProgress, setStealthProgress] = useState(0);
  const [arrowsDodged, setArrowsDodged] = useState(0);
  const [log, setLog] = useState('Nádvoří hradu Oskuter je zalité ostrým denním světlem. Plužte se stíny mezi křovisky!');

  useEffect(() => {
    if (phase !== 'STEALTH_COURTYARD') return;

    const insectInterval = setInterval(() => {
      if (Math.random() < 0.35) {
        setHasInsects(true);
        soundEngine.playHeartbeat();
        setLog('POZOR! Hejno much a komárů vám sedá na obličej! DRŽ DECH A NEHÝBEJ SE!');
        setTimeout(() => {
          setHasInsects(false);
        }, 4000);
      }
    }, 7500);

    return () => clearInterval(insectInterval);
  }, [phase]);

  const handleStealthStep = () => {
    if (hasInsects && !isHoldingBreath) {
      soundEngine.playTrapHurt();
      setLog('Křoví zašustilo! Rytíř přiběhl zkontrolovat hluk! Musíte se vrátit o kousek zpět!');
      setStealthProgress((prev) => Math.max(0, prev - 20));
      return;
    }

    soundEngine.playFootstep();
    setStealthProgress((prev) => {
      const next = prev + 25;
      if (next >= 100) {
        setPhase('FLIGHT_ESCAPE');
        setLog('Honzík vzlétá s Pavlíkem na zádech do modrého nebe! Rytíři na 5 věžích střílejí salvy šípů!');
        return 100;
      }
      setLog(`Tichý pohyb ve stínu křovisek (${next}%)...`);
      return next;
    });
  };

  const handleDodgeArrow = () => {
    soundEngine.playClick();
    const nextDodges = arrowsDodged + 2;
    setArrowsDodged(nextDodges);

    if (nextDodges >= 30) {
      soundEngine.playDragonRoar();
      setLog('Honzík manévry zvládl, proletěl salvou šípů a bezpečně přistál u Mapaty a Ohniváka!');
      setTimeout(() => {
        onFlightSuccess();
      }, 1800);
    } else {
      setLog(`Honzík hbitě kličkuje modrým nebem! Vyhnuté šípy: ${nextDodges} / 30.`);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Courtyard Stealth & Sky Volley Stage */}
      <div className="absolute inset-0 z-0">
        <FlightAndLanding3DScene
          mode="COURTYARD_STEALTH"
          subPhase={phase}
          hasInsects={hasInsects}
          isHoldingBreath={isHoldingBreath}
          arrowsDodged={arrowsDodged}
          pavlikCustom={pavlikCustom}
        />
      </div>

      {/* Header */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-3 rounded-xl flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-yellow-400 font-mono uppercase tracking-widest font-bold">
            SLUNNÝ ÚTĚK Z OSKUTERU
          </span>
          <h2 className="text-base sm:text-lg font-black text-white uppercase font-serif">
            {phase === 'STEALTH_COURTYARD' ? 'Plížení Nádvořím za Dne' : 'Vzlet do Modrého Nebe & Uhýbání Šípům'}
          </h2>
        </div>

        <div className="px-4 py-1.5 bg-yellow-950/90 border border-yellow-500 rounded-xl font-mono text-xs font-bold text-yellow-300 tabular-nums">
          {phase === 'STEALTH_COURTYARD' ? `Postup: ${stealthProgress}%` : `Šípy: ${arrowsDodged} / 30`}
        </div>
      </div>

      {/* Controls & Log Footer */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-2.5">
        {phase === 'STEALTH_COURTYARD' ? (
          <div className="space-y-2.5">
            {hasInsects && (
              <div className="bg-red-950/95 border border-red-400 p-3 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Bug className="w-5 h-5 text-yellow-400" />
                  <span className="text-xs font-mono font-bold uppercase text-yellow-200">
                    MOUCHY A KOMÁŘI! NEHÝBEJ SE!
                  </span>
                </div>

                <button
                  onMouseDown={() => setIsHoldingBreath(true)}
                  onMouseUp={() => setIsHoldingBreath(false)}
                  onMouseLeave={() => setIsHoldingBreath(false)}
                  onTouchStart={() => setIsHoldingBreath(true)}
                  onTouchEnd={() => setIsHoldingBreath(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition cursor-pointer ${
                    isHoldingBreath ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-200'
                  }`}
                >
                  {isHoldingBreath ? 'DRŽÍŠ DECH' : 'DRŽ DECH'}
                </button>
              </div>
            )}

            <button
              onClick={handleStealthStep}
              className="w-full py-4 bg-yellow-700 hover:bg-yellow-600 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-yellow-400 transition cursor-pointer"
            >
              TICHÝ POHYB VE STÍNU KŘOVISKA (+25%)
            </button>
          </div>
        ) : (
          <button
            onClick={handleDodgeArrow}
            className="w-full py-4 bg-sky-600 hover:bg-sky-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-sky-400 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Wind className="w-5 h-5" />
            <span>KLIČKOVAT MEZI ŠÍPY ({arrowsDodged} / 30)</span>
          </button>
        )}

        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-zinc-200">
          {log}
        </div>
      </div>
    </div>
  );
};
