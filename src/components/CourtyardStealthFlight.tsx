import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Eye, Wind, ShieldAlert, Bug, Target } from 'lucide-react';
import { NinjaPavlikArt } from './art/NinjaPavlikArt';
import { HonzikDragonArt } from './art/HonzikDragonArt';
import { RedKnightArt } from './art/RedKnightArt';

interface CourtyardStealthFlightProps {
  onFlightSuccess: () => void;
}

export const CourtyardStealthFlight: React.FC<CourtyardStealthFlightProps> = ({ onFlightSuccess }) => {
  const [phase, setPhase] = useState<'STEALTH_COURTYARD' | 'FLIGHT_ESCAPE'>('STEALTH_COURTYARD');
  const [isHoldingBreath, setIsHoldingBreath] = useState(false);
  const [hasInsects, setHasInsects] = useState(false);
  const [stealthProgress, setStealthProgress] = useState(0); // 0 to 100%
  const [sprintTimer, setSprintTimer] = useState(10);
  const [arrowsDodged, setArrowsDodged] = useState(0); // 30 arrows for Honzík
  const [pavlikHits, setPavlikHits] = useState(0); // max 20 hits
  const [log, setLog] = useState('Nádvoří hradu Oskuter je zalité ostrým denním světlem. Plužte se stíny mezi křovisky!');

  // Insects random trigger
  useEffect(() => {
    if (phase !== 'STEALTH_COURTYARD') return;

    const insectInterval = setInterval(() => {
      if (Math.random() < 0.3) {
        setHasInsects(true);
        soundEngine.playHeartbeat();
        setLog('POZOR! Hejno much a komárů vám sedá na obličej! DRŽ DECH A NEHÝBEJ SE!');
        setTimeout(() => {
          setHasInsects(false);
        }, 4000);
      }
    }, 8000);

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
        setLog('Prošli jste nádvořím na okraj hradby! Honzík vzlétá s Pavlíkem na zádech do modrého nebe! Rytíři na 5 věžích střílejí salvy šípů!');
        return 100;
      }
      setLog(`Tichý pohyb ve stínu křovisek (${next}%)...`);
      return next;
    });
  };

  const handleDodgeArrow = () => {
    soundEngine.playClick();
    const nextDodges = arrowsDodged + 1;
    setArrowsDodged(nextDodges);

    // Random hit on Pavlík (15% chance if not dodged smoothly)
    if (Math.random() < 0.15) {
      setPavlikHits((prev) => prev + 1);
    }

    if (nextDodges >= 30) {
      soundEngine.playDragonRoar();
      setLog('Honzík manévry zvládl, proletěl salvou šípů a bezpečně přistál na louce u Mapaty a Ohniváka!');
      setTimeout(() => {
        onFlightSuccess();
      }, 2500);
    } else {
      setLog(`Honzík hbitě kličkuje modrým nebem! Vyhnuté šípy: ${nextDodges} / 30.`);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Header */}
      <div className="z-10 bg-black/50 backdrop-blur-xl border border-white/10 p-3 rounded-xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-yellow-400 font-mono uppercase tracking-widest font-bold">
            SLUNNÝ ÚTĚK Z OSKUTERU
          </span>
          <h2 className="text-lg font-black text-white uppercase font-serif">
            {phase === 'STEALTH_COURTYARD' ? 'Plížení Nádvořím za Dne' : 'Vzlet do Modrého Nebe & Uhýbání Šípům'}
          </h2>
        </div>

        <div className="px-4 py-1.5 bg-yellow-950 border border-yellow-600 rounded-xl font-mono text-xs font-bold text-yellow-300">
          {phase === 'STEALTH_COURTYARD' ? `Postup: ${stealthProgress}%` : `Vyhnuté Šípy: ${arrowsDodged} / 30`}
        </div>
      </div>

      {/* Main Canvas View */}
      <div className="z-10 my-2 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden">
        {phase === 'STEALTH_COURTYARD' ? (
          <div className="w-full flex flex-col items-center justify-between h-full space-y-4">
            <div className="flex items-center justify-center gap-6">
              <HonzikDragonArt size="md" pose="idle" />
              <RedKnightArt size="sm" pose="idle" />
            </div>

            {/* Insects Alert */}
            {hasInsects && (
              <div className="w-full bg-red-950/80 border border-red-500 p-3 rounded-xl flex items-center justify-between animate-pulse">
                <div className="flex items-center gap-2">
                  <Bug className="w-5 h-5 text-yellow-400" />
                  <span className="text-xs font-mono font-bold uppercase text-yellow-200">
                    MOUCHY A KOMÁŘI LEZOU PO OBLIČEJI!
                  </span>
                </div>

                <button
                  onMouseDown={() => setIsHoldingBreath(true)}
                  onMouseUp={() => setIsHoldingBreath(false)}
                  onTouchStart={() => setIsHoldingBreath(true)}
                  onTouchEnd={() => setIsHoldingBreath(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition ${
                    isHoldingBreath ? 'bg-emerald-600 text-white shadow-[0_0_15px_#10b981]' : 'bg-white/10 text-zinc-300'
                  }`}
                >
                  {isHoldingBreath ? 'DRŽÍŠ DECH' : 'DRŽ DECH A NEHÝBEJ SE'}
                </button>
              </div>
            )}

            <button
              onClick={handleStealthStep}
              className="w-full py-4 bg-yellow-600/80 hover:bg-yellow-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-yellow-400 transition"
            >
              TICHÝ POHYB VE STÍNU KŘOVISKA (+25%)
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center justify-between h-full space-y-4">
            <div className="flex items-center justify-center gap-8">
              <HonzikDragonArt size="lg" pose="flying" />
              <div className="flex flex-col items-center">
                <RedKnightArt size="sm" pose="attack" />
                <span className="text-[10px] font-mono text-sky-300 mt-1">Věž se šípy</span>
              </div>
            </div>

            <button
              onClick={handleDodgeArrow}
              className="w-full py-4 bg-sky-600 hover:bg-sky-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-sky-400 transition animate-bounce"
            >
              <Wind className="w-5 h-5 inline mr-2" />
              <span>KLIČKOVAT MEZI ŠÍPY (UHNUTÍ: {arrowsDodged} / 30)</span>
            </button>
          </div>
        )}
      </div>

      {/* Log Footer */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-zinc-300">
        {log}
      </div>
    </div>
  );
};
