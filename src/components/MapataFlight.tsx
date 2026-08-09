import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Compass, Wind, ShieldAlert, Footprints, Flame } from 'lucide-react';
import { MapataDragonArt } from './art/MapataDragonArt';

interface MapataFlightProps {
  onComplete: () => void;
}

export const MapataFlight: React.FC<MapataFlightProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'FLIGHT' | 'COAST_CHOICE'>('FLIGHT');
  const [distance, setDistance] = useState(0); // 0 to 2000m
  const [altitude, setAltitude] = useState(100); // 0 (sea drowning) to 100
  const [isDrowned, setIsDrowned] = useState(false);
  const [wingState, setWingState] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [pathChoice, setPathChoice] = useState<'BEACH' | 'SHORTCUT' | null>(null);
  const [beachDist, setBeachDist] = useState(80);
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState('Mapata stojí na skalnatém vrcholku Sopečného ostrova. Červená šipka míří na Sever přes moře (2000 m).');

  // Flight gravity tick: lose altitude unless wing flapped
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

  // Trap countdown for shortcut
  useEffect(() => {
    let timer: NodeJS.Timeout;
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

    setAltitude((prev) => Math.min(100, prev + 12));
    setDistance((prev) => {
      const next = prev + 50; // 50m per wing flap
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

    const nextDist = Math.max(0, beachDist - 10);
    setBeachDist(nextDist);

    if (nextDist === 0) {
      setLog('Mapata dorazil na západní pobřeží u Praprapralesa!');
      setTimeout(() => {
        onComplete();
      }, 2000);
    } else {
      setLog(`Mapata urazil krok po ${pathChoice === 'BEACH' ? 'písečném pobřeží' : 'zkratce v praprapralesu'}. Zbývá ${nextDist} m.`);
    }
  };

  const handleWiggleFree = () => {
    if (!isTrapped) return;
    soundEngine.playClick();
    setTrapTimer((prev) => {
      const next = Math.max(0, prev - 3);
      if (next === 0) {
        setIsTrapped(false);
        setLog('Mapata přesekl šlahouny svým ocasem!');
      }
      return next;
    });
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-sky-950/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-red-900/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Header Info */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-sky-400 font-mono uppercase tracking-widest font-bold">
            Hráč 3 • Černý Drak Mapata (Bílé Oči)
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'FLIGHT' ? 'Level 1: Mapatův Přelet (2000 m)' : 'Přílet na Pobřeží (80 m)'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-sky-950/40 backdrop-blur-md px-4 py-2 rounded-xl border border-sky-500/30">
          <Compass className="w-5 h-5 text-sky-400 animate-spin" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">
              {phase === 'FLIGHT' ? 'PŘELET MOŘE' : 'CÍL POBŘEŽÍ'}
            </span>
            <span className="text-lg font-black text-sky-300 font-mono">
              {phase === 'FLIGHT' ? `${distance} / 2000 m` : `${beachDist} m`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Canvas View */}
      {phase === 'FLIGHT' ? (
        <div className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-between shadow-2xl mx-auto overflow-hidden">
          {/* Altitude Meter */}
          <div className="w-full bg-white/5 rounded-full h-4 border border-white/10 overflow-hidden relative">
            <div
              style={{ width: `${altitude}%` }}
              className={`h-full transition-all duration-300 ${
                altitude < 30 ? 'bg-red-600 animate-pulse' : 'bg-sky-500'
              }`}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white uppercase drop-shadow">
              Výška Letu: {altitude}% {altitude < 30 && '(NEBEZPEČÍ PÁDU DO MOŘE!)'}
            </span>
          </div>

          {/* Mapata Graphic */}
          <div className="relative my-2 flex items-center justify-center">
            <MapataDragonArt size="lg" pose="flying" />
          </div>

          {/* Wing Flap Controls */}
          <div className="flex gap-4 w-full">
            <button
              onClick={() => handleFlap('LEFT')}
              disabled={isDrowned}
              className={`flex-1 py-3.5 rounded-xl border font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 ${
                wingState === 'LEFT'
                  ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.5)]'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/20'
              }`}
            >
              <Wind className="w-4 h-4" />
              <span>MÁVNOUT LEVÝM KŘÍDLEM</span>
            </button>

            <button
              onClick={() => handleFlap('RIGHT')}
              disabled={isDrowned}
              className={`flex-1 py-3.5 rounded-xl border font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 ${
                wingState === 'RIGHT'
                  ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.5)]'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/20'
              }`}
            >
              <Wind className="w-4 h-4" />
              <span>MÁVNOUT PRAVÝM KŘÍDLEM</span>
            </button>
          </div>

          {/* Drowned Overlay */}
          {isDrowned && (
            <div className="absolute inset-0 bg-blue-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in z-20">
              <ShieldAlert className="w-16 h-16 text-red-500 mb-2 animate-pulse" />
              <h3 className="text-2xl font-black text-white uppercase font-serif">
                MAPATA SPADL DO MOŘE A UTOPIL SE!
              </h3>
              <p className="text-xs text-sky-200 max-w-md my-2">
                Nedostatečné mávání křídly způsobilo ztrátu výšky.
              </p>
              <button
                onClick={handleRestartFlight}
                className="mt-3 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition"
              >
                ZKUSIT PŘELET ZNOVU
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Coast Choice & Walk View */
        <div className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-between shadow-2xl mx-auto overflow-hidden">
          {!pathChoice ? (
            <div className="my-auto space-y-4 text-center">
              <h3 className="text-xl font-black text-white uppercase font-serif">
                Volba Cesty Mapaty (80 metrů k cíli)
              </h3>
              <p className="text-xs text-zinc-300 max-w-md mx-auto">
                Mapata přistál na severním pobřeží Velkého ostrova. Zvol si jeho cestu k pobřeží na západě:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto pt-2">
                <button
                  onClick={() => {
                    setPathChoice('BEACH');
                    setLog('Mapata zvolil bezpečnou cestu po písečném pobřeží. Žádné pasti, ale otevřené prostranství.');
                  }}
                  className="p-4 bg-white/5 hover:bg-sky-600/30 border border-white/10 hover:border-sky-500 rounded-xl transition text-left"
                >
                  <span className="block font-bold text-sm text-sky-300 uppercase">1. Písečné Pobřeží</span>
                  <span className="text-[11px] text-zinc-400">Bezpečná dlouhá cesta bez šlahounů.</span>
                </button>

                <button
                  onClick={() => {
                    setPathChoice('SHORTCUT');
                    setLog('Mapata zvolil zkratku skrz Prapraprales! Pozor na zákeřné šlahouny!');
                  }}
                  className="p-4 bg-white/5 hover:bg-red-600/30 border border-white/10 hover:border-red-500 rounded-xl transition text-left"
                >
                  <span className="block font-bold text-sm text-red-300 uppercase">2. Zkratka Praprapralesem</span>
                  <span className="text-[11px] text-zinc-400">Rychlejší, ale číhají v ní šlahouny!</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center justify-between h-full space-y-4">
              <div className="text-center">
                <span className="text-xs font-mono text-sky-400 uppercase font-bold">
                  Kráčení Mapaty • {pathChoice === 'BEACH' ? 'Písečné Pobřeží' : 'Zkratka Praprapralesem'}
                </span>
                <p className="text-lg font-black text-white font-mono mt-1">Zbývá: {beachDist} m</p>
              </div>

              <button
                onClick={handleCoastStep}
                disabled={isTrapped || beachDist === 0}
                className="w-full max-w-md py-4 bg-sky-600/80 hover:bg-sky-600 disabled:opacity-40 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-sky-400 transition flex items-center justify-center gap-2"
              >
                <Footprints className="w-5 h-5" />
                <span>UDĚLAT KROK K POBŘEŽÍ (10 m)</span>
              </button>

              {isTrapped && (
                <div className="absolute inset-0 bg-red-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-pulse z-20">
                  <ShieldAlert className="w-16 h-16 text-red-500 mb-2 animate-bounce" />
                  <h3 className="text-2xl font-black text-white uppercase font-serif">
                    ŠLAHOUNY UVĚZNILY MAPATU!
                  </h3>
                  <p className="text-xs text-red-200 max-w-md my-2">
                    Zbývá {trapTimer}s. Zběsile mačkej SLAHOUNY!
                  </p>
                  <button
                    onClick={handleWiggleFree}
                    className="mt-3 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition"
                  >
                    SLAHOUNY! (OSEC OCASEM!)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer Log */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-sky-300">
        {log}
      </div>
    </div>
  );
};
