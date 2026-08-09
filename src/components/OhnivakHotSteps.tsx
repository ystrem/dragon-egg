import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Flame, Compass, Eye, ShieldAlert, Footprints } from 'lucide-react';
import { OhnivakDragonArt } from './art/OhnivakDragonArt';

interface OhnivakHotStepsProps {
  onComplete: () => void;
}

export const OhnivakHotSteps: React.FC<OhnivakHotStepsProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'HOT_WALK' | 'HIDE_MEADOW'>('HOT_WALK');
  const [distance, setDistance] = useState(1800); // 1800 meters total
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [step3dTransform, setStep3dTransform] = useState('');
  const [scorchPrints, setScorchPrints] = useState<number[]>([]);
  const [honzikGaze, setHonzikGaze] = useState<'AWAY' | 'LOOKING'>('AWAY');
  const [isHiding, setIsHiding] = useState(false);
  const [meadowProgress, setMeadowProgress] = useState(0); // 0 to 100%
  const [log, setLog] = useState('Ohnivák vstupuje z jižního pobřeží. Červená šipka ukazuje 1800 metrů do vnitrozemí.');

  // Honzík's gaze loop on the meadow
  useEffect(() => {
    if (stage !== 'HIDE_MEADOW') return;

    const gazeInterval = setInterval(() => {
      setHonzikGaze((prev) => {
        const next = prev === 'AWAY' ? 'LOOKING' : 'AWAY';
        return next;
      });
    }, 3000);

    return () => clearInterval(gazeInterval);
  }, [stage]);

  useEffect(() => {
    if (stage === 'HIDE_MEADOW') {
      if (honzikGaze === 'LOOKING') {
        soundEngine.playHeartbeat();
        setLog('POZOR! Honzík se otáčí a rozhlíží po louce! OKAMŽITĚ SE SCHOVEJ DO KŘOVÍ!');
      } else {
        setLog('Honzík se otočil pryč. Můžeš se opatrně plížit dál!');
      }
    }
  }, [honzikGaze, stage]);

  const handleHotStep = (leg: 'LEFT' | 'RIGHT') => {
    if (stage !== 'HOT_WALK') return;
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

    const stepMeters = 20;
    const newDist = Math.max(0, distance - stepMeters);
    setDistance(newDist);
    setActiveLeg(leg === 'LEFT' ? 'RIGHT' : 'LEFT');
    setScorchPrints((prev) => [...prev, Date.now()]);

    if (newDist === 0) {
      setStage('HIDE_MEADOW');
      setLog('Ohnivák dorazil na louku plnou křovisek! Na druhé straně stojí obří drak Honzík (dvakrát větší). Schovávej se v křoví, když se dívá!');
    } else {
      setLog(`Ohnivák udělal krok (${leg === 'LEFT' ? 'Levá' : 'Pravá'} tlapa, ${stepMeters}m). Pod jeho tlapou vzplanul plamen a zanechal uhel! Zbývá ${newDist} m.`);
    }
  };

  const handleMeadowSneak = () => {
    if (stage !== 'HIDE_MEADOW') return;

    if (honzikGaze === 'LOOKING' && !isHiding) {
      soundEngine.playTrapHurt();
      setLog('Honzík tě na sekundu zahlédl! Ohnivák se musel narychlo vrátit do hustého křoví!');
      setMeadowProgress((prev) => Math.max(0, prev - 20));
      return;
    }

    soundEngine.playFootstep();
    const nextProgress = meadowProgress + 25;
    setMeadowProgress(nextProgress);

    if (nextProgress >= 100) {
      setLog('Ohnivák se úspěšně schoval v křoví na kraji louky a sleduje Honzíka!');
      setTimeout(() => {
        onComplete();
      }, 2000);
    } else {
      setLog(`Ohnivák se proplížil křovím (${nextProgress}%).`);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-orange-950/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-red-900/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Header Info */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-orange-400 font-mono uppercase tracking-widest font-bold">
            Hráč 4 • Rudý Drak Ohnivák (Horký Krok)
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
            {stage === 'HOT_WALK' ? 'Cesta z Jižního Pobřeží (456 m)' : 'Skrýš v Křoví na Louce'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-orange-950/40 backdrop-blur-md px-4 py-2 rounded-xl border border-orange-500/30">
          <Compass className="w-5 h-5 text-orange-400 animate-spin" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">
              {stage === 'HOT_WALK' ? 'VZDÁLENOST' : 'PLÍŽENÍ KŘOVÍM'}
            </span>
            <span className="text-lg font-black text-orange-300 font-mono">
              {stage === 'HOT_WALK' ? `${distance} m` : `${meadowProgress}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Art & Gameplay Canvas */}
      {stage === 'HOT_WALK' ? (
        <div
          style={{ transform: step3dTransform, transition: 'transform 0.15s ease-out' }}
          className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden"
        >
          {/* Ohnivák Red Dragon Vector Art */}
          <div className="relative flex items-center justify-center">
            <OhnivakDragonArt size="xl" pose="idle" isWalking={isWalking} activeLeg={activeLeg} />
          </div>

          {/* Burning footprints simulation */}
          <div className="flex gap-2 my-2">
            {scorchPrints.slice(-6).map((id, index) => (
              <div
                key={id}
                className="w-4 h-4 bg-orange-600 rounded-full animate-ping shadow-[0_0_10px_#f97316]"
                style={{ animationDelay: `${index * 150}ms` }}
              />
            ))}
          </div>

          <p className="text-xs text-orange-300/80 font-mono uppercase tracking-wider text-center">
            Pasivní schopnost: Každý krok zapálí travnatou půdu a zanechá zářící černý uhel.
          </p>
        </div>
      ) : (
        /* Hide in Bushes Meadow Minigame */
        <div className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-between shadow-2xl mx-auto overflow-hidden">
          {/* Honzík Gaze Indicator */}
          <div className="w-full bg-black/60 border border-white/10 p-3 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className={`w-5 h-5 ${honzikGaze === 'LOOKING' ? 'text-red-500 animate-pulse' : 'text-zinc-500'}`} />
              <span className="text-xs font-mono font-bold uppercase">
                Pohled Honzíka: {honzikGaze === 'LOOKING' ? 'HLÍDÁ LOUKU!' : 'DÍVÁ SE JINAM'}
              </span>
            </div>

            <button
              onMouseDown={() => setIsHiding(true)}
              onMouseUp={() => setIsHiding(false)}
              onTouchStart={() => setIsHiding(true)}
              onTouchEnd={() => setIsHiding(false)}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition ${
                isHiding ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-white/10 text-zinc-300'
              }`}
            >
              {isHiding ? 'SCHOVANÝ V KŘOVÍ' : 'DRŽ PRO SCHOVÁNÍ'}
            </button>
          </div>

          {/* Meadow Illustration */}
          <div className="relative w-full h-32 bg-emerald-950/40 rounded-xl border border-emerald-900/50 flex items-center justify-between px-8">
            {/* Ohnivák */}
            <div className={`p-3 rounded-xl border transition ${isHiding ? 'bg-emerald-900/80 border-emerald-500' : 'bg-red-900/80 border-red-500'}`}>
              <Flame className="w-6 h-6 text-orange-400" />
              <span className="text-[10px] font-bold text-white uppercase block">Ohnivák</span>
            </div>

            {/* Honzík on other side */}
            <div className="p-4 bg-emerald-950 border border-emerald-600 rounded-2xl text-center">
              <span className="text-xs font-black text-emerald-300 uppercase block">Obří Honzík</span>
              <span className="text-[9px] text-zinc-400 font-mono">Dvakrát větší drak</span>
            </div>
          </div>

          {/* Sneak Button */}
          <button
            onClick={handleMeadowSneak}
            className="w-full py-3.5 bg-orange-700/80 hover:bg-orange-600 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-orange-500 transition flex items-center justify-center gap-2"
          >
            <Footprints className="w-5 h-5" />
            <span>PLÍŽIT SE KŘOVÍM DÁL (+25%)</span>
          </button>
        </div>
      )}

      {/* Footer Controls & Log */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-orange-300">
          {log}
        </div>

        {stage === 'HOT_WALK' && (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleHotStep('LEFT')}
              disabled={distance === 0}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border ${
                activeLeg === 'LEFT'
                  ? 'bg-orange-600 text-white border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.5)] scale-[1.02]'
                  : 'bg-orange-950/40 text-orange-300 border-orange-800 hover:bg-orange-900/60'
              }`}
            >
              <Flame className="w-5 h-5 text-yellow-300 animate-pulse" />
              <span>LEVÁ TLAPA (20M)</span>
            </button>

            <button
              onClick={() => handleHotStep('RIGHT')}
              disabled={distance === 0}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border ${
                activeLeg === 'RIGHT'
                  ? 'bg-orange-600 text-white border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.5)] scale-[1.02]'
                  : 'bg-orange-950/40 text-orange-300 border-orange-800 hover:bg-orange-900/60'
              }`}
            >
              <Flame className="w-5 h-5 text-yellow-300 animate-pulse rotate-180" />
              <span>PRAVÁ TLAPA (20M)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
