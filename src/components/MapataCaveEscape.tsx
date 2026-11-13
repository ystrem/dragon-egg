import React, { useState, useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Compass, ShieldAlert, Footprints, Search } from 'lucide-react';
import { CastleDungeon3DScene } from './three/CastleDungeon3DScene';

interface MapataCaveEscapeProps {
  onComplete: () => void;
}

export const MapataCaveEscape: React.FC<MapataCaveEscapeProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'WALK_SW' | 'SEARCH_CAVE' | 'CAVE_PORTAL' | 'RUN_EAST'>('WALK_SW');
  const [distSW, setDistSW] = useState(1000);
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [searchRadius, setSearchRadius] = useState(0);
  const [distEast, setDistEast] = useState(1000);
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState('Mapata vyráží na Jihozápad. Červená šipka ukazuje 1000 metrů skalní průrvou.');
  const walkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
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

  const triggerStepMotion = () => {
    setIsWalking(true);
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => setIsWalking(false), 220);
  };

  const handleSWStep = (leg: 'LEFT' | 'RIGHT') => {
    if (isTrapped) return;
    soundEngine.playHeavyStep(true);
    triggerStepMotion();

    const hitTrap = Math.random() < 0.15 && distSW > 100 && distSW < 900;
    if (hitTrap) {
      setIsTrapped(true);
      setTrapTimer(30);
      soundEngine.playTrapHurt();
      setLog('Visící šlahoun zachytil Mapatův krk! Zběsile mačkej SLAHOUNY!');
      return;
    }

    const stepMeters = 100;
    const nextDist = Math.max(0, distSW - stepMeters);
    setDistSW(nextDist);
    setActiveLeg(leg === 'LEFT' ? 'RIGHT' : 'LEFT');

    if (nextDist === 0) {
      setPhase('SEARCH_CAVE');
      setLog('Skály se rozestoupily! Mapata se vynořil na jižním svahu. Prozkoumej okolí v okruhu 50 metrů!');
    } else {
      setLog(`Mapata kráčí úžinou (${leg === 'LEFT' ? 'Levá' : 'Pravá'} tlapa, ${stepMeters}m). Zbývá ${nextDist} m.`);
    }
  };

  const handleExplore = () => {
    soundEngine.playClick();
    const nextRadius = searchRadius + 10;
    setSearchRadius(nextRadius);

    if (nextRadius >= 50) {
      setPhase('CAVE_PORTAL');
      soundEngine.playMapataPitifulRoar();
      setLog('Mapata narazil na jeskyni! Uvnitř pulzuje žhavý MAGMOVÝ PORTÁL a 10 CHAROS! Mapata žalostně zařval!');
    } else {
      setLog(`Mapata prohledává ostré skály (${nextRadius} / 50m). Sálá odsud obrovské horko...`);
    }
  };

  const handleRunEast = () => {
    if (isTrapped) return;
    soundEngine.playHeavyStep(true);
    triggerStepMotion();

    const nextDist = Math.max(0, distEast - 100);
    setDistEast(nextDist);

    if (nextDist === 0) {
      setLog('Mapata vběhl na louku k Ohnivákovi! 10 Charos z jeskyně vtrhlo za ním!');
      setTimeout(() => {
        onComplete();
      }, 1500);
    } else {
      setLog(`Mapata bleskově utíká na Východ (100m). Zbývá ${nextDist} m k Ohnivákovi!`);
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
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Cave & Portal Stage */}
      <div className="absolute inset-0 z-0">
        <CastleDungeon3DScene
          mode="MAPATA_CAVE"
          subStage={phase}
          isWalking={isWalking}
          isTrapped={isTrapped}
        />
      </div>

      {/* Header Info */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-4 rounded-2xl flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-sky-400 font-mono uppercase tracking-widest font-bold">
            Hráč 3 • Černý Drak Mapata
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'WALK_SW' && 'Cesta Úžinou na Jihozápad (1000 m)'}
            {phase === 'SEARCH_CAVE' && 'Prozkoumání Okolí (50 m Okruh)'}
            {phase === 'CAVE_PORTAL' && 'Objev Magmového Portálu'}
            {phase === 'RUN_EAST' && 'Útěk před 10 Charosami (1000 m)'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-sky-950/90 px-4 py-2 rounded-xl border border-sky-500/40">
          <Compass className="w-5 h-5 text-sky-400" />
          <span className="text-lg font-black text-sky-300 font-mono tabular-nums">
            {phase === 'WALK_SW' && `${distSW} m`}
            {phase === 'SEARCH_CAVE' && `${searchRadius} / 50 m`}
            {phase === 'CAVE_PORTAL' && 'PORTÁL!'}
            {phase === 'RUN_EAST' && `${distEast} m`}
          </span>
        </div>
      </div>

      {/* Trap Modal */}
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
            SLAHOUNY! (TRHEJ SE!)
          </button>
        </div>
      )}

      {/* Footer Controls */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        {phase === 'CAVE_PORTAL' && (
          <button
            onClick={() => {
              setPhase('RUN_EAST');
              setLog('Mapata se otočil a běží 1000m na Východ k Ohnivákovi!');
            }}
            className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-black text-xs sm:text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldAlert className="w-5 h-5" />
            <span>UTÉCT Z JESKYNĚ ZA OHNIVÁKEM (1000 m)!</span>
          </button>
        )}

        {phase === 'WALK_SW' && (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleSWStep('LEFT')}
              disabled={isTrapped}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border cursor-pointer ${
                activeLeg === 'LEFT'
                  ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.5)]'
                  : 'bg-black/80 text-sky-300 border-sky-800 hover:bg-sky-950'
              }`}
            >
              <Footprints className="w-5 h-5" />
              <span>KROK LEVOU TLAPOU (100M)</span>
            </button>

            <button
              onClick={() => handleSWStep('RIGHT')}
              disabled={isTrapped}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border cursor-pointer ${
                activeLeg === 'RIGHT'
                  ? 'bg-sky-600 text-white border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.5)]'
                  : 'bg-black/80 text-sky-300 border-sky-800 hover:bg-sky-950'
              }`}
            >
              <Footprints className="w-5 h-5 rotate-180" />
              <span>KROK PRAVOU TLAPOU (100M)</span>
            </button>
          </div>
        )}

        {phase === 'SEARCH_CAVE' && (
          <button
            onClick={handleExplore}
            className="w-full py-4 bg-sky-600 hover:bg-sky-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-sky-400 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-5 h-5" />
            <span>PROHLEDÁVAT OKOLÍ SKAL (+10 METRŮ)</span>
          </button>
        )}

        {phase === 'RUN_EAST' && (
          <button
            onClick={handleRunEast}
            disabled={isTrapped}
            className="w-full py-4 bg-red-700 hover:bg-red-600 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-400 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Footprints className="w-5 h-5" />
            <span>UTÍKAT NA VÝCHOD ZA OHNIVÁKEM (100 METRŮ)</span>
          </button>
        )}

        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-sky-300">
          {log}
        </div>
      </div>
    </div>
  );
};
