import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Compass, ShieldAlert, Footprints, Flame, Search } from 'lucide-react';
import { MapataDragonArt } from './art/MapataDragonArt';
import { CharosaArt } from './art/CharosaArt';

interface MapataCaveEscapeProps {
  onComplete: () => void;
}

export const MapataCaveEscape: React.FC<MapataCaveEscapeProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'WALK_SW' | 'SEARCH_CAVE' | 'CAVE_PORTAL' | 'RUN_EAST'>('WALK_SW');
  const [distSW, setDistSW] = useState(1000); // 1000m SW
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [step3dTransform, setStep3dTransform] = useState('');
  const [searchRadius, setSearchRadius] = useState(0); // 0 to 100m
  const [distEast, setDistEast] = useState(1000); // 1000m East
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState('Mapata vyráží na Jihozápad. Červená šipka ukazuje 1000 metrů skalní průrvou.');

  // Trap countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isTrapped && trapTimer > 0) {
      timer = setInterval(() => {
        setTrapTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTrapped, trapTimer]);

  useEffect(() => {
    if (isTrapped && trapTimer <= 0) {
      setIsTrapped(false);
      setLog('Mapata přesekl visící šlahouny svým bodcem!');
      setTrapTimer(30);
    }
  }, [isTrapped, trapTimer]);

  const handleSWStep = (leg: 'LEFT' | 'RIGHT') => {
    if (isTrapped) return;
    soundEngine.playHeavyStep(true);

    // 3D Camera impact step tilt
    setIsWalking(true);
    setStep3dTransform(
      `perspective(1000px) rotateX(7deg) rotateY(${leg === 'LEFT' ? -5 : 5}deg) translateZ(25px) scale(1.03)`
    );
    setTimeout(() => {
      setStep3dTransform('');
      setIsWalking(false);
    }, 220);

    const hitTrap = Math.random() < 0.15 && distSW > 100 && distSW < 900;
    if (hitTrap) {
      setIsTrapped(true);
      setTrapTimer(30);
      soundEngine.playTrapHurt();
      setLog('Visící šlahoun zachytil Mapatův krk! Zběsile mačkej SLAHOUNY!');
      return;
    }

    const stepMeters = 20;
    const nextDist = Math.max(0, distSW - stepMeters);
    setDistSW(nextDist);
    setActiveLeg(leg === 'LEFT' ? 'RIGHT' : 'LEFT');

    if (nextDist === 0) {
      setPhase('SEARCH_CAVE');
      setLog('Skály se rozestoupily! Mapata se vynořil na jižním svahu. Vidí v dálce louže krve a hradby Oskuteru. Prozkoumej okolí v okruhu 100 metrů!');
    } else {
      setLog(`Mapata kráčí úžinou (${leg === 'LEFT' ? 'Levá' : 'Pravá'} tlapa, ${stepMeters}m). Bodec zanechává v písku rýhu. Zbývá ${nextDist} m.`);
    }
  };

  const handleExplore = () => {
    soundEngine.playClick();
    const nextRadius = searchRadius + 10;
    setSearchRadius(nextRadius);

    if (nextRadius >= 50) {
      setPhase('CAVE_PORTAL');
      soundEngine.playMapataPitifulRoar();
      setLog('Mapata narazil na vstup do jeskyně! Uvnitř pulzuje žhavý MAGMOVÝ PORTÁL a ze stínů se vynořuje 10 CHAROS se svítícíma očima! Mapata žalostně zařval!');
    } else {
      setLog(`Mapata prohledává ostré skály (${nextRadius} / 50m). Sálá odsud obrovské horko...`);
    }
  };

  const handleRunEast = () => {
    if (isTrapped) return;
    soundEngine.playHeavyStep(true);

    setIsWalking(true);
    setStep3dTransform('perspective(1000px) rotateX(8deg) translateZ(30px) scale(1.04)');
    setTimeout(() => {
      setStep3dTransform('');
      setIsWalking(false);
    }, 200);

    const nextDist = Math.max(0, distEast - 10);
    setDistEast(nextDist);

    if (nextDist === 0) {
      setLog('Mapata vběhl na louku k Ohnivákovi! 10 Charos z jeskyně vtrhlo za ním!');
      setTimeout(() => {
        onComplete();
      }, 2000);
    } else {
      setLog(`Mapata bleskově utíká na Východ (10m). Zbývá ${nextDist} m k Ohnivákovi!`);
    }
  };

  const handleWiggleFree = () => {
    if (!isTrapped) return;
    soundEngine.playClick();
    const nextTimer = Math.max(0, trapTimer - 4);
    setTrapTimer(nextTimer);
    if (nextTimer === 0) {
      setIsTrapped(false);
      setLog('Mapata se vyprostil!');
      setTrapTimer(30);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Header Info */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-sky-400 font-mono uppercase tracking-widest font-bold">
            Hráč 3 • Černý Drak Mapata
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'WALK_SW' && 'Cesta Úžinou na Jihozápad (80 m)'}
            {phase === 'SEARCH_CAVE' && 'Prozkoumání Okolí (50 m Okruh)'}
            {phase === 'CAVE_PORTAL' && 'Objev Magmového Portálu'}
            {phase === 'RUN_EAST' && 'Útěk před 10 Charosami (80 m)'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-sky-950/40 backdrop-blur-md px-4 py-2 rounded-xl border border-sky-500/30">
          <Compass className="w-5 h-5 text-sky-400 animate-spin" />
          <span className="text-lg font-black text-sky-300 font-mono">
            {phase === 'WALK_SW' && `${distSW} m`}
            {phase === 'SEARCH_CAVE' && `${searchRadius} / 50 m`}
            {phase === 'RUN_EAST' && `${distEast} m`}
          </span>
        </div>
      </div>

      {/* Main Canvas Stage */}
      <div
        style={{ transform: step3dTransform, transition: 'transform 0.15s ease-out' }}
        className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden"
      >
        {phase === 'CAVE_PORTAL' ? (
          <div className="text-center space-y-4 animate-fade-in w-full flex flex-col items-center">
            <div className="flex items-center justify-center gap-6">
              <MapataDragonArt size="lg" pose="tail_raise" isWalking={isWalking} activeLeg={activeLeg} />
              <div className="flex gap-1">
                <CharosaArt size="sm" pose="attack" />
                <CharosaArt size="sm" pose="attack" />
              </div>
            </div>

            <div className="w-full max-w-md bg-red-950/80 border-2 border-red-600 rounded-xl p-3 shadow-[0_0_30px_rgba(239,68,68,0.7)] text-center">
              <span className="font-black text-white text-sm uppercase font-serif">
                MAGMOVÝ PORTÁL! 10 CHAROS VYNOHROŽUJE!
              </span>
            </div>

            <button
              onClick={() => {
                setPhase('RUN_EAST');
                setLog('Mapata se otočil a běží 1000m na Východ k Ohnivákovi!');
              }}
              className="w-full max-w-md py-3 bg-red-600 hover:bg-red-500 text-white font-black text-xs sm:text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition flex items-center justify-center gap-2 animate-bounce mx-auto"
            >
              <ShieldAlert className="w-5 h-5" />
              <span>UTÉCT Z JESKYNĚ ZA OHNIVÁKEM (1000 m)!</span>
            </button>
          </div>
        ) : (
          <div className="text-center space-y-4 flex flex-col items-center">
            <MapataDragonArt size="xl" pose="idle" isWalking={isWalking} activeLeg={activeLeg} />
          </div>
        )}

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
              SLAHOUNY! (TRHEJ SE!)
            </button>
          </div>
        )}
      </div>

      {/* Log Footer */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-sky-300">
          {log}
        </div>

        {phase === 'WALK_SW' && (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleSWStep('LEFT')}
              disabled={isTrapped}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border ${
                activeLeg === 'LEFT'
                  ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.5)] scale-[1.02]'
                  : 'bg-sky-950/40 text-sky-300 border-sky-800 hover:bg-sky-900/60'
              }`}
            >
              <Footprints className="w-5 h-5" />
              <span>KROK LEVOU TLAPOU (20M)</span>
            </button>

            <button
              onClick={() => handleSWStep('RIGHT')}
              disabled={isTrapped}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border ${
                activeLeg === 'RIGHT'
                  ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.5)] scale-[1.02]'
                  : 'bg-sky-950/40 text-sky-300 border-sky-800 hover:bg-sky-900/60'
              }`}
            >
              <Footprints className="w-5 h-5 rotate-180" />
              <span>KROK PRAVOU TLAPOU (20M)</span>
            </button>
          </div>
        )}

        {phase === 'SEARCH_CAVE' && (
          <button
            onClick={handleExplore}
            className="w-full py-4 bg-sky-600 hover:bg-sky-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-sky-400 transition flex items-center justify-center gap-2"
          >
            <Search className="w-5 h-5" />
            <span>PROHLEDÁVAT OKOLÍ SKAL (+20 METRŮ)</span>
          </button>
        )}

        {phase === 'RUN_EAST' && (
          <button
            onClick={handleRunEast}
            disabled={isTrapped}
            className="w-full py-4 bg-red-700 hover:bg-red-600 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-500 transition flex items-center justify-center gap-2 animate-pulse"
          >
            <Footprints className="w-5 h-5" />
            <span>UTÍKAT NA VÝCHOD ZA OHNIVÁKEM (20 METRŮ)</span>
          </button>
        )}
      </div>
    </div>
  );
};
