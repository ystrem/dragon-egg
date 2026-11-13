import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Compass, Wind, ShieldAlert, Footprints } from 'lucide-react';
import { FlightAndLanding3DScene } from './three/FlightAndLanding3DScene';

interface MapataFlightProps {
  onComplete: () => void;
}

export const MapataFlight: React.FC<MapataFlightProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'FLIGHT' | 'COAST_CHOICE'>('FLIGHT');
  const [distance, setDistance] = useState(0); // 0 to 2000m
  const [altitude, setAltitude] = useState(100);
  const [isDrowned, setIsDrowned] = useState(false);
  const [wingState, setWingState] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [pathChoice, setPathChoice] = useState<'BEACH' | 'SHORTCUT' | null>(null);
  const [beachDist, setBeachDist] = useState(80);
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState('Mapata stojí na skalnatém vrcholku Sopečného ostrova. Červená šipka míří na Sever přes moře (2000 m).');

  useEffect(() => {
    if (phase !== 'FLIGHT' || isDrowned) return;

    const gravity = setInterval(() => {
      setAltitude((prevAlt) => {
        const newAlt = prevAlt - 4;
        if (newAlt <= 0) {
          setIsDrowned(true);
          soundEngine.playTrapHurt();
          setLog('Mapata ztratil výšku, spadl do rozbouřeného moře a utopil se! Musíš začít znova od skalnaté plošiny.');
          return 0;
        }
        return newAlt;
      });
    }, 600);

    return () => clearInterval(gravity);
  }, [phase, isDrowned]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isTrapped && trapTimer > 0) {
      timer = setInterval(() => {
        setTrapTimer((prev) => {
          if (prev <= 1) {
            setIsTrapped(false);
            setLog('Mapata se vrtěním vyprostil ze šlahounů!');
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTrapped, trapTimer]);

  const handleFlap = (wing: 'LEFT' | 'RIGHT') => {
    if (isDrowned) return;
    soundEngine.playClick();
    setWingState(wing);

    setAltitude((prev) => Math.min(100, prev + 14));
    setDistance((prev) => {
      const next = prev + 125;
      if (next >= 2000) {
        setPhase('COAST_CHOICE');
        setLog('Mapata překonal 2000m nad mořem a přistál na severním pobřeží Velkého ostrova! Severní šipka zmizela. Objevila se nová šipka na Západ (80 m).');
        return 2000;
      }
      setLog(`Mapata mocně mávnul křídly! Proletěl ${next} / 2000 metrů nad mořem.`);
      return next;
    });
  };

  const handleRestartFlight = () => {
    setIsDrowned(false);
    setDistance(0);
    setAltitude(100);
    setLog('Mapata se odrazil ze skalnaté plošiny k novému pokusu o přelet 2000m moře!');
  };

  const handleCoastStep = () => {
    if (isTrapped || !pathChoice) return;
    soundEngine.playFootstep();

    if (pathChoice === 'SHORTCUT') {
      const hitTrap = Math.random() < 0.25 && beachDist > 20;
      if (hitTrap) {
        setIsTrapped(true);
        setTrapTimer(30);
        soundEngine.playTrapHurt();
        setLog('Šlahouny z praprapralesa zachytily Mapatovy nohy! Zběsile mačkej SLAHOUNY!');
        return;
      }
    }

    const nextDist = Math.max(0, beachDist - 20);
    setBeachDist(nextDist);

    if (nextDist === 0) {
      setLog('Mapata dorazil na západní pobřeží u Praprapralesa!');
      setTimeout(() => {
        onComplete();
      }, 1500);
    } else {
      setLog(`Mapata urazil krok po ${pathChoice === 'BEACH' ? 'písečném pobřeží' : 'zkratce v praprapralesu'}. Zbývá ${nextDist} m.`);
    }
  };

  const handleWiggleFree = () => {
    if (!isTrapped) return;
    soundEngine.playClick();
    setTrapTimer((prev) => {
      const next = Math.max(0, prev - 4);
      if (next === 0) {
        setIsTrapped(false);
        setLog('Mapata přesekl šlahouny svým ocasem!');
      }
      return next;
    });
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Ocean Flight & Coast Stage */}
      <div className="absolute inset-0 z-0">
        <FlightAndLanding3DScene
          mode="MAPATA_OCEAN"
          subPhase={phase}
          altitude={altitude}
          wingState={wingState}
          isDrowned={isDrowned}
          isTrapped={isTrapped}
        />
      </div>

      {/* Header Info */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-4 rounded-2xl flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-sky-400 font-mono uppercase tracking-widest font-bold">
            Hráč 3 • Černý Drak Mapata (Bílé Oči)
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'FLIGHT' ? 'Level 1: Mapatův Přelet (2000 m)' : 'Přílet na Pobřeží (80 m)'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-sky-950/90 px-4 py-2 rounded-xl border border-sky-500/40">
          <Compass className="w-5 h-5 text-sky-400" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">
              {phase === 'FLIGHT' ? 'PŘELET MOŘE' : 'CÍL POBŘEŽÍ'}
            </span>
            <span className="text-lg font-black text-sky-300 font-mono tabular-nums">
              {phase === 'FLIGHT' ? `${distance} / 2000 m` : `${beachDist} m`}
            </span>
          </div>
        </div>
      </div>

      {/* Center Alert Overlay (Drowned or Trapped) */}
      {isDrowned && (
        <div className="z-20 m-auto bg-blue-950/95 border-2 border-red-500 rounded-2xl p-6 text-center max-w-md shadow-2xl">
          <ShieldAlert className="w-12 h-12 text-red-400 mx-auto mb-2" />
          <h3 className="text-xl font-black text-white uppercase font-serif">
            MAPATA SPADL DO MOŘE A UTOPIL SE!
          </h3>
          <p className="text-xs text-sky-200 my-2">
            Nedostatečné mávání křídly způsobilo ztrátu výšky.
          </p>
          <button
            onClick={handleRestartFlight}
            className="mt-3 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl border border-red-400 cursor-pointer"
          >
            ZKUSIT PŘELET ZNOVU
          </button>
        </div>
      )}

      {isTrapped && (
        <div className="z-20 m-auto bg-red-950/95 border-2 border-red-500 rounded-2xl p-6 text-center max-w-md shadow-2xl">
          <ShieldAlert className="w-12 h-12 text-red-400 mx-auto mb-2" />
          <h3 className="text-xl font-black text-white uppercase font-serif">
            ŠLAHOUNY UVĚZNILY MAPATU!
          </h3>
          <p className="text-xs text-red-200 my-2">Zbývá {trapTimer}s. Zběsile mačkej SLAHOUNY!</p>
          <button
            onClick={handleWiggleFree}
            className="mt-2 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl border border-red-400 cursor-pointer"
          >
            SLAHOUNY! (OSEK OCASEM!)
          </button>
        </div>
      )}

      {/* Bottom Controls Dock */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        {phase === 'FLIGHT' && !isDrowned && (
          <>
            <div className="w-full bg-black/80 rounded-full h-4 border border-white/15 overflow-hidden relative">
              <div
                style={{ width: `${altitude}%` }}
                className={`h-full transition-all duration-300 ${altitude < 30 ? 'bg-red-600' : 'bg-sky-500'}`}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white uppercase">
                Výška Letu: {altitude}% {altitude < 30 && '(NEBEZPEČÍ PÁDU DO MOŘE!)'}
              </span>
            </div>

            <div className="flex gap-4 w-full">
              <button
                onClick={() => handleFlap('LEFT')}
                className={`flex-1 py-3.5 rounded-xl border font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 cursor-pointer ${
                  wingState === 'LEFT'
                    ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.5)]'
                    : 'bg-black/80 text-zinc-300 border-white/15 hover:border-white/30'
                }`}
              >
                <Wind className="w-4 h-4" />
                <span>MÁVNOUT LEVÝM KŘÍDLEM</span>
              </button>

              <button
                onClick={() => handleFlap('RIGHT')}
                className={`flex-1 py-3.5 rounded-xl border font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 cursor-pointer ${
                  wingState === 'RIGHT'
                    ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.5)]'
                    : 'bg-black/80 text-zinc-300 border-white/15 hover:border-white/30'
                }`}
              >
                <Wind className="w-4 h-4" />
                <span>MÁVNOUT PRAVÝM KŘÍDLEM</span>
              </button>
            </div>
          </>
        )}

        {phase === 'COAST_CHOICE' && !pathChoice && (
          <div className="bg-black/85 border border-white/15 rounded-2xl p-4 space-y-3 text-center">
            <h3 className="text-base font-black text-white uppercase font-serif">
              Volba Cesty Mapaty (80 metrů k cíli)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setPathChoice('BEACH');
                  setLog('Mapata zvolil bezpečnou cestu po písečném pobřeží. Žádné pasti.');
                }}
                className="p-3.5 bg-zinc-900 hover:bg-sky-800/60 border border-sky-500/40 rounded-xl transition text-left cursor-pointer"
              >
                <span className="block font-bold text-sm text-sky-300 uppercase">1. Písečné Pobřeží</span>
                <span className="text-[11px] text-zinc-400">Bezpečná cesta bez šlahounů.</span>
              </button>

              <button
                onClick={() => {
                  setPathChoice('SHORTCUT');
                  setLog('Mapata zvolil zkratku skrz Prapraprales! Pozor na zákeřné šlahouny!');
                }}
                className="p-3.5 bg-zinc-900 hover:bg-red-800/60 border border-red-500/40 rounded-xl transition text-left cursor-pointer"
              >
                <span className="block font-bold text-sm text-red-300 uppercase">2. Zkratka Praprapralesem</span>
                <span className="text-[11px] text-zinc-400">Rychlejší, ale číhají šlahouny!</span>
              </button>
            </div>
          </div>
        )}

        {phase === 'COAST_CHOICE' && pathChoice && !isTrapped && (
          <button
            onClick={handleCoastStep}
            disabled={beachDist === 0}
            className="w-full py-4 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-sky-400 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Footprints className="w-5 h-5" />
            <span>UDĚLAT KROK K POBŘEŽÍ ({beachDist} m zbývá)</span>
          </button>
        )}

        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-sky-300">
          {log}
        </div>
      </div>
    </div>
  );
};
