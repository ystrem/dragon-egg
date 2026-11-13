import React, { useState, useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Flame, Compass, Eye, Footprints } from 'lucide-react';
import { ForestExplore3DScene } from './three/ForestExplore3DScene';

interface OhnivakHotStepsProps {
  onComplete: () => void;
}

export const OhnivakHotSteps: React.FC<OhnivakHotStepsProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'HOT_WALK' | 'HIDE_MEADOW'>('HOT_WALK');
  const [distance, setDistance] = useState(1800);
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [honzikGaze, setHonzikGaze] = useState<'AWAY' | 'LOOKING'>('AWAY');
  const [isHiding, setIsHiding] = useState(false);
  const [meadowProgress, setMeadowProgress] = useState(0);
  const [log, setLog] = useState('Ohnivák vstupuje z jižního pobřeží. Červená 3D šipka ukazuje 1800 metrů do vnitrozemí.');
  const walkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (stage !== 'HIDE_MEADOW') return;
    const gazeInterval = setInterval(() => {
      setHonzikGaze((prev) => (prev === 'AWAY' ? 'LOOKING' : 'AWAY'));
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

    setIsWalking(true);
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => setIsWalking(false), 240);

    const stepMeters = 90;
    const newDist = Math.max(0, distance - stepMeters);
    setDistance(newDist);
    setActiveLeg(leg === 'LEFT' ? 'RIGHT' : 'LEFT');

    if (newDist === 0) {
      setStage('HIDE_MEADOW');
      setLog('Ohnivák dorazil na louku plnou křovisek! Na druhé straně stojí obří drak Honzík (dvakrát větší). Schovávej se v křoví, když se dívá!');
    } else {
      setLog(`Ohnivák udělal krok (${leg === 'LEFT' ? 'Levá' : 'Pravá'} tlapa, ${stepMeters}m). Pod tlapou vzplanul plamen! Zbývá ${newDist} m.`);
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
      }, 1500);
    } else {
      setLog(`Ohnivák se proplížil křovím (${nextProgress}%).`);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Stage */}
      <div className="absolute inset-0 z-0">
        <ForestExplore3DScene
          hero="OHNIVAK"
          progressRatio={(1800 - distance) / 1800}
          isWalking={isWalking}
          meadowStage={stage === 'HIDE_MEADOW'}
          honzikGaze={honzikGaze}
          isHiding={isHiding}
        />
      </div>

      {/* Top Header Info */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-4 rounded-2xl flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-orange-400 font-mono uppercase tracking-widest font-bold">
            Hráč 4 • Rudý Drak Ohnivák (Horký Krok)
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-white uppercase font-serif">
            {stage === 'HOT_WALK' ? 'Cesta z Jižního Pobřeží (1800 m)' : 'Skrýš v Křoví na Louce'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-orange-950/90 px-4 py-2 rounded-xl border border-orange-500/40">
          <Compass className="w-5 h-5 text-orange-400" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">
              {stage === 'HOT_WALK' ? 'VZDÁLENOST' : 'PLÍŽENÍ KŘOVÍM'}
            </span>
            <span className="text-lg font-black text-orange-300 font-mono tabular-nums">
              {stage === 'HOT_WALK' ? `${distance} m` : `${meadowProgress}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        {stage === 'HIDE_MEADOW' && (
          <div className="bg-black/85 border border-white/15 p-3 rounded-2xl space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Eye className={`w-5 h-5 ${honzikGaze === 'LOOKING' ? 'text-red-500' : 'text-emerald-400'}`} />
                <span className="text-xs font-mono font-bold uppercase">
                  Pohled Honzíka: {honzikGaze === 'LOOKING' ? 'HLÍDÁ LOUKU!' : 'DÍVÁ SE JINAM'}
                </span>
              </div>

              <button
                onMouseDown={() => setIsHiding(true)}
                onMouseUp={() => setIsHiding(false)}
                onMouseLeave={() => setIsHiding(false)}
                onTouchStart={() => setIsHiding(true)}
                onTouchEnd={() => setIsHiding(false)}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition cursor-pointer ${
                  isHiding ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-zinc-800 text-zinc-200 border border-white/15'
                }`}
              >
                {isHiding ? 'SCHOVANÝ V KŘOVÍ' : 'DRŽ PRO SCHOVÁNÍ'}
              </button>
            </div>

            <button
              onClick={handleMeadowSneak}
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-orange-400 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Footprints className="w-5 h-5" />
              <span>PLÍŽIT SE KŘOVÍM DÁL (+25%)</span>
            </button>
          </div>
        )}

        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-orange-300">
          {log}
        </div>

        {stage === 'HOT_WALK' && (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleHotStep('LEFT')}
              disabled={distance === 0}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border cursor-pointer ${
                activeLeg === 'LEFT'
                  ? 'bg-orange-600 text-white border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.5)]'
                  : 'bg-black/80 text-orange-300 border-orange-800 hover:bg-orange-950'
              }`}
            >
              <Flame className="w-5 h-5 text-yellow-300" />
              <span>LEVÁ TLAPA (90M)</span>
            </button>

            <button
              onClick={() => handleHotStep('RIGHT')}
              disabled={distance === 0}
              className={`py-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition flex items-center justify-center gap-2 border cursor-pointer ${
                activeLeg === 'RIGHT'
                  ? 'bg-orange-600 text-white border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.5)]'
                  : 'bg-black/80 text-orange-300 border-orange-800 hover:bg-orange-950'
              }`}
            >
              <Flame className="w-5 h-5 text-yellow-300 rotate-180" />
              <span>PRAVÁ TLAPA (90M)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
