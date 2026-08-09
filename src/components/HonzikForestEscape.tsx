import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { ArrowRight, Compass, ShieldAlert, Footprints } from 'lucide-react';
import { HonzikDragonArt } from './art/HonzikDragonArt';

interface HonzikForestEscapeProps {
  onComplete: () => void;
}

export const HonzikForestEscape: React.FC<HonzikForestEscapeProps> = ({ onComplete }) => {
  const [distance, setDistance] = useState(1200); // 1200 meters total
  const [steps, setSteps] = useState(0);
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [step3dTransform, setStep3dTransform] = useState('');
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState<string>('Honzík se zvedl ze země a protáhl svůj dlouhý zelený krk. Červená šipka ukazuje cíl 1200 metrů.');

  // Trapped by Šlahouny countdown logic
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
      setLog('Honzík se zběsilým vrtěním vytrhl ze šlahounů a je volný!');
      setTrapTimer(30);
    }
  }, [isTrapped, trapTimer]);

  const handleTakeStep = (leg: 'LEFT' | 'RIGHT') => {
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

    // Random chance of stepping on Šlahouny (15%)
    const steppedOnTendril = Math.random() < 0.15 && distance > 100 && distance < 1100;

    if (steppedOnTendril) {
      setIsTrapped(true);
      setTrapTimer(30);
      soundEngine.playTrapHurt();
      setLog('KŘUP! Honzík stoupl na šlahoun! Kořeny se bleskově omotaly kolem jeho silných nohou! Mačkej tlačítko SLAHOUNY!');
      return;
    }

    const stepMeters = 20;
    const newDist = Math.max(0, distance - stepMeters);
    const newSteps = steps + 1;
    setDistance(newDist);
    setSteps(newSteps);
    setActiveLeg(leg === 'LEFT' ? 'RIGHT' : 'LEFT');

    if (newDist === 0) {
      setLog('Honzík rozhrnul poslední husté stromy a vyšel z tichého lesa na louku plnou křovisek!');
      setTimeout(() => {
        onComplete();
      }, 2000);
    } else {
      setLog(`Honzík udělá obří dračí krok (${leg === 'LEFT' ? 'Levá' : 'Pravá'} tlapa, ${stepMeters}m). Zbývá ${newDist} metrů ke kraji lesa.`);
    }
  };

  const handleWiggleFree = () => {
    if (!isTrapped) return;
    soundEngine.playClick();
    const nextTimer = Math.max(0, trapTimer - 3);
    setTrapTimer(nextTimer);
    if (nextTimer === 0) {
      setIsTrapped(false);
      setLog('Honzík se bleskově trhnul a rozsekal šlahouny!');
      setTrapTimer(30);
    }
  };

  // Red arrow scale increases as distance decreases
  const arrowScale = Math.min(2.2, 1 + (360 - distance) / 200);

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-emerald-950/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-red-900/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Header Info */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest font-bold">
            Hráč 2 • Dračí Obr Honzík (Tmavě Zelený)
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
            Cesta z Praprapralesa na Louku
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

      {/* Main Canvas / Art Box */}
      <div
        style={{ transform: step3dTransform, transition: 'transform 0.15s ease-out' }}
        className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden"
      >
        {/* Giant Green Dragon Honzík Vector Art */}
        <div className="relative flex items-center justify-center">
          <HonzikDragonArt size="xl" pose="neck_extend" isWalking={isWalking} activeLeg={activeLeg} />
        </div>

        {/* Dynamic Growing Red Arrow */}
        <div className="mt-4 flex flex-col items-center gap-1">
          <div
            style={{ transform: `scale(${arrowScale})` }}
            className="transition-transform duration-300 flex items-center justify-center text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.9)]"
          >
            <ArrowRight className="w-10 h-10" />
          </div>
          <span className="text-[10px] font-mono text-red-400 uppercase tracking-widest font-bold">
            Červená Šipka ({distance} m)
          </span>
        </div>

        {/* Šlahouny Trap Warning Overlay */}
        {isTrapped && (
          <div className="absolute inset-0 bg-red-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-pulse z-20">
            <ShieldAlert className="w-16 h-16 text-red-500 mb-2 animate-bounce" />
            <h3 className="text-2xl font-black text-white uppercase font-serif">
              UVĚZNĚN ŽIVÝMI SLAHOUNY!
            </h3>
            <p className="text-xs text-red-200 max-w-md my-2">
              Kořeny se omotaly kolem Honzíkových nohou. Zbývá {trapTimer}s. Zběsile mačkej tlačítko pro rychlé osvobození!
            </p>
            <button
              onClick={handleWiggleFree}
              className="mt-3 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 animate-pulse"
            >
              SLAHOUNY! (TRHEJ SE!)
            </button>
          </div>
        )}
      </div>

      {/* Controls Footer - Dragon walks like Pavlík! */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-emerald-300">
          {log}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleTakeStep('LEFT')}
            disabled={isTrapped || distance === 0}
            className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border ${
              activeLeg === 'LEFT'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)] scale-[1.02]'
                : 'bg-emerald-950/40 text-emerald-300 border-emerald-800 hover:bg-emerald-900/60'
            }`}
          >
            <Footprints className="w-5 h-5" />
            <span>KROK LEVOU TLAPOU (20M)</span>
          </button>

          <button
            onClick={() => handleTakeStep('RIGHT')}
            disabled={isTrapped || distance === 0}
            className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border ${
              activeLeg === 'RIGHT'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)] scale-[1.02]'
                : 'bg-emerald-950/40 text-emerald-300 border-emerald-800 hover:bg-emerald-900/60'
            }`}
          >
            <Footprints className="w-5 h-5 rotate-180" />
            <span>KROK PRAVOU TLAPOU (20M)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
