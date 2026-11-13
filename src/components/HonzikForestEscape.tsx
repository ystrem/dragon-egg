import React, { useState, useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Compass, ShieldAlert, Footprints } from 'lucide-react';
import { ForestExplore3DScene } from './three/ForestExplore3DScene';

interface HonzikForestEscapeProps {
  onComplete: () => void;
}

export const HonzikForestEscape: React.FC<HonzikForestEscapeProps> = ({ onComplete }) => {
  const [distance, setDistance] = useState(1200);
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState<string>('Honzík se zvedl ze země a protáhl svůj dlouhý zelený krk. Červená 3D šipka ukazuje cíl 1200 metrů.');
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
      setLog('Honzík se zběsilým vrtěním vytrhl ze šlahounů a je volný!');
      setTrapTimer(30);
    }
  }, [isTrapped, trapTimer]);

  const handleTakeStep = (leg: 'LEFT' | 'RIGHT') => {
    if (isTrapped) return;
    soundEngine.playHeavyStep(true);

    setIsWalking(true);
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => setIsWalking(false), 240);

    const steppedOnTendril = Math.random() < 0.15 && distance > 100 && distance < 1100;
    if (steppedOnTendril) {
      setIsTrapped(true);
      setTrapTimer(30);
      soundEngine.playTrapHurt();
      setLog('KŘUP! Honzík stoupl na šlahoun! Kořeny se bleskově omotaly kolem jeho silných nohou! Mačkej tlačítko SLAHOUNY!');
      return;
    }

    const stepMeters = 60;
    const newDist = Math.max(0, distance - stepMeters);
    setDistance(newDist);
    setActiveLeg(leg === 'LEFT' ? 'RIGHT' : 'LEFT');

    if (newDist === 0) {
      setLog('Honzík rozhrnul poslední husté stromy a vyšel z tichého lesa na louku plnou křovisek!');
      setTimeout(() => {
        onComplete();
      }, 1600);
    } else {
      setLog(`Honzík udělá obří dračí krok (${leg === 'LEFT' ? 'Levá' : 'Pravá'} tlapa, ${stepMeters}m). Zbývá ${newDist} metrů ke kraji lesa.`);
    }
  };

  const handleWiggleFree = () => {
    if (!isTrapped) return;
    soundEngine.playClick();
    const nextTimer = Math.max(0, trapTimer - 4);
    setTrapTimer(nextTimer);
    if (nextTimer === 0) {
      setIsTrapped(false);
      setLog('Honzík se bleskově trhnul a rozsekal šlahouny!');
      setTrapTimer(30);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Forest Stage */}
      <div className="absolute inset-0 z-0">
        <ForestExplore3DScene
          hero="HONZIK"
          progressRatio={(1200 - distance) / 1200}
          isWalking={isWalking}
          isTrapped={isTrapped}
        />
      </div>

      {/* Header Info */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest font-bold">
            Hráč 2 • Dračí Obr Honzík (Tmavě Zelený)
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-white uppercase font-serif">
            Cesta z Praprapralesa na Louku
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

      {/* Šlahouny Trap Modal Overlay */}
      {isTrapped && (
        <div className="z-20 m-auto bg-red-950/95 border-2 border-red-500 rounded-2xl p-6 text-center max-w-md shadow-2xl">
          <ShieldAlert className="w-12 h-12 text-red-400 mx-auto mb-2" />
          <h3 className="text-xl font-black text-white uppercase font-serif">
            UVĚZNĚN ŽIVÝMI SLAHOUNY!
          </h3>
          <p className="text-xs text-red-200 my-2">
            Kořeny se omotaly kolem Honzíkových nohou. Zbývá {trapTimer}s.
          </p>
          <button
            onClick={handleWiggleFree}
            className="mt-2 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl border border-red-400 cursor-pointer"
          >
            SLAHOUNY! (TRHEJ SE!)
          </button>
        </div>
      )}

      {/* Controls Footer */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-emerald-300">
          {log}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleTakeStep('LEFT')}
            disabled={isTrapped || distance === 0}
            className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border cursor-pointer ${
              activeLeg === 'LEFT'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                : 'bg-black/80 text-emerald-300 border-emerald-800 hover:bg-emerald-950'
            }`}
          >
            <Footprints className="w-5 h-5" />
            <span>KROK LEVOU TLAPOU (60M)</span>
          </button>

          <button
            onClick={() => handleTakeStep('RIGHT')}
            disabled={isTrapped || distance === 0}
            className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border cursor-pointer ${
              activeLeg === 'RIGHT'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                : 'bg-black/80 text-emerald-300 border-emerald-800 hover:bg-emerald-950'
            }`}
          >
            <Footprints className="w-5 h-5 rotate-180" />
            <span>KROK PRAVOU TLAPOU (60M)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
