import React, { useState, useEffect } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Sword, ShieldAlert, Footprints, Compass, Sparkles } from 'lucide-react';
import { NinjaPavlikArt } from './art/NinjaPavlikArt';
import { CharosaArt } from './art/CharosaArt';

interface PavlikCharosaBossProps {
  pavlikCustom: PavlikCustomization;
  onReachCastle: () => void;
}

export const PavlikCharosaBoss: React.FC<PavlikCharosaBossProps> = ({ pavlikCustom, onReachCastle }) => {
  const [phase, setPhase] = useState<'WALK_MEADOW' | 'CHAROSA_BOSS' | 'WALK_CASTLE'>('WALK_MEADOW');
  const [distanceToMeadow, setDistanceToMeadow] = useState(80); // 80m
  const [distanceToCastle, setDistanceToCastle] = useState(550); // 550m
  const [dodgesCount, setDodgesCount] = useState(0); // Needs 5 dodges
  const [isCharosaVulnerable, setIsCharosaVulnerable] = useState(false);
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [step3dTransform, setStep3dTransform] = useState('');
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState('Pavlík vyráží od Komenovy chaty. Červená šipka ukazuje 80 metrů na louku.');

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
      setLog('Pavlík se vyprostil ze šlahounů!');
      setTrapTimer(30);
    }
  }, [isTrapped, trapTimer]);

  const handleMeadowStep = () => {
    if (isTrapped) return;
    soundEngine.playHeavyStep(false);

    setIsWalking(true);
    setActiveLeg((prev) => (prev === 'LEFT' ? 'RIGHT' : 'LEFT'));
    setStep3dTransform('perspective(1000px) rotateX(6deg) translateZ(20px) scale(1.02)');
    setTimeout(() => {
      setStep3dTransform('');
      setIsWalking(false);
    }, 200);

    const hitTrap = Math.random() < 0.2 && distanceToMeadow > 20;
    if (hitTrap) {
      setIsTrapped(true);
      setTrapTimer(30);
      soundEngine.playTrapHurt();
      setLog('Šlahouny z praprapralesa zachytily Pavlíka! Zběsile mačkej SLAHOUNY!');
      return;
    }

    const nextDist = Math.max(0, distanceToMeadow - 10);
    setDistanceToMeadow(nextDist);

    if (nextDist === 0) {
      setPhase('CHAROSA_BOSS');
      setLog('Pavlík dorazil na okraj louky! Z křoví vyrazila CHAROSA (démonická šelma s tělem geparda, obřími kly a jedovatým bodcem na ocase)! Uhni 5x bodci!');
    } else {
      setLog(`Pavlík udělal krok (10m). Zbývá ${nextDist} m na louku.`);
    }
  };

  const handleDodgeStrike = () => {
    soundEngine.playHeavyStep(true); // Charosa predator heavy leap step
    setIsWalking(true);
    setActiveLeg((prev) => (prev === 'LEFT' ? 'RIGHT' : 'LEFT'));
    setStep3dTransform('perspective(1000px) rotateY(-8deg) rotateX(8deg) translateZ(25px)');
    setTimeout(() => {
      setStep3dTransform('');
      setIsWalking(false);
    }, 220);

    const nextDodges = dodgesCount + 1;
    setDodgesCount(nextDodges);

    if (nextDodges >= 5) {
      setIsCharosaVulnerable(true);
      soundEngine.playDragonRoar();
      setLog('Pavlík se úspěšně vyhnul všem 5 útokům bodce! Charosa se na moment unavila! Rychle zmáčkni SKOČIT a použij svou zbraň!');
    } else {
      setLog(`Pavlík se hbitě vyhnul bodci Charosy! Utoky vykryty: ${nextDodges} / 5.`);
    }
  };

  const handleFinishCharosa = () => {
    if (!isCharosaVulnerable) return;
    soundEngine.playSwordSlash();
    setPhase('WALK_CASTLE');
    setLog(`Pavlík vyskočil Charose na hlavu a zasadil drtivý úder zbraní (${pavlikCustom.weapon})! Charosa padla a její tělo se vypařilo! Nová šipka ukazuje 550 metrů na Západ k hradu Oskuter.`);
  };

  const handleCastleStep = () => {
    if (isTrapped) return;
    soundEngine.playHeavyStep(false);

    setIsWalking(true);
    setActiveLeg((prev) => (prev === 'LEFT' ? 'RIGHT' : 'LEFT'));
    setStep3dTransform('perspective(1000px) rotateX(6deg) translateZ(20px) scale(1.02)');
    setTimeout(() => {
      setStep3dTransform('');
      setIsWalking(false);
    }, 200);

    const hitTrap = Math.random() < 0.25 && distanceToCastle > 30;
    if (hitTrap) {
      setIsTrapped(true);
      setTrapTimer(30);
      soundEngine.playTrapHurt();
      setLog('Šlahoun v hustém praprapralesu uškrtil Pavlíka! Objevuješ se znovu u chatky!');
      setDistanceToCastle(550);
      setPhase('WALK_MEADOW');
      setDistanceToMeadow(80);
      return;
    }

    const nextDist = Math.max(0, distanceToCastle - 25);
    setDistanceToCastle(nextDist);

    if (nextDist === 0) {
      setLog('Stromy se rozestoupily a před Pavlíkem se tyčí majestátní a hrozivý hrad Oskuter!');
      setTimeout(() => {
        onReachCastle();
      }, 2000);
    } else {
      setLog(`Pavlík opatrně kličkuje praprapralesem plným šlahounů. Zbývá ${nextDist} m k hradu Oskuter.`);
    }
  };

  const handleWiggleFree = () => {
    if (!isTrapped) return;
    soundEngine.playClick();
    const nextTimer = Math.max(0, trapTimer - 4);
    setTrapTimer(nextTimer);
    if (nextTimer === 0) {
      setIsTrapped(false);
      setLog('Pavlík přesekl šlahouny zbraní!');
      setTrapTimer(30);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-950/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Header Info */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-red-400 font-mono uppercase tracking-widest font-bold">
            Hráč 1 • Ninja Pavlík ({pavlikCustom.weapon})
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'WALK_MEADOW' && 'Cesta na Louku (80 m)'}
            {phase === 'CHAROSA_BOSS' && 'Souboj s Prvním Bossem: Charosa'}
            {phase === 'WALK_CASTLE' && 'Cesta k Hradu Oskuter (550 m)'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-red-950/40 backdrop-blur-md px-4 py-2 rounded-xl border border-red-500/30">
          <Compass className="w-5 h-5 text-red-400 animate-spin" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">CÍL</span>
            <span className="text-lg font-black text-red-300 font-mono">
              {phase === 'WALK_MEADOW' && `${distanceToMeadow} m`}
              {phase === 'CHAROSA_BOSS' && `${dodgesCount} / 5 Uhnutí`}
              {phase === 'WALK_CASTLE' && `${distanceToCastle} m`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Canvas / Visual Scene */}
      <div
        style={{ transform: step3dTransform, transition: 'transform 0.15s ease-out' }}
        className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden"
      >
        {phase === 'CHAROSA_BOSS' ? (
          <div className="w-full flex flex-col items-center justify-between h-full space-y-2">
            {/* Arena Battle Art */}
            <div className="flex items-center justify-center gap-12">
              <NinjaPavlikArt
                custom={pavlikCustom}
                size="lg"
                pose={isCharosaVulnerable ? 'attack' : 'dodge'}
                isWalking={isWalking}
                activeLeg={activeLeg}
              />
              <CharosaArt
                size="lg"
                pose={isCharosaVulnerable ? 'idle' : 'attack'}
                isWalking={isWalking}
                activeLeg={activeLeg}
              />
            </div>

            {/* Dodge or Jump Button */}
            {!isCharosaVulnerable ? (
              <button
                onClick={handleDodgeStrike}
                className="w-full max-w-md py-4 bg-red-800/80 hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-500 transition flex items-center justify-center gap-2 animate-pulse"
              >
                <ShieldAlert className="w-5 h-5" />
                <span>UHNUT BODECE (Úspěch: {dodgesCount} / 5)</span>
              </button>
            ) : (
              <button
                onClick={handleFinishCharosa}
                className="w-full max-w-md py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base uppercase tracking-widest rounded-xl shadow-2xl border border-emerald-400 transition flex items-center justify-center gap-2 animate-bounce"
              >
                <Sparkles className="w-6 h-6" />
                <span>SKOČIT & ZASADIT ÚDER ZBRANÍ ({pavlikCustom.weapon})!</span>
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <NinjaPavlikArt custom={pavlikCustom} size="lg" isWalking={isWalking} activeLeg={activeLeg} />
            <span className="text-xs font-mono text-red-300 uppercase font-bold">
              {phase === 'WALK_MEADOW' ? 'Pavlík jde k louce' : 'Pavlík kličkuje Praprapralesem k Oskuteru'}
            </span>
          </div>
        )}

        {isTrapped && (
          <div className="absolute inset-0 bg-red-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-pulse z-20">
            <ShieldAlert className="w-16 h-16 text-red-500 mb-2 animate-bounce" />
            <h3 className="text-2xl font-black text-white uppercase font-serif">
              ŠLAHOUNY ZACHYTILY PAVLÍKA!
            </h3>
            <p className="text-xs text-red-200 max-w-md my-2">
              Zbývá {trapTimer}s. Zběsile mačkej SLAHOUNY!
            </p>
            <button
              onClick={handleWiggleFree}
              className="mt-3 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition"
            >
              SLAHOUNY! (VYSEKEJ SE!)
            </button>
          </div>
        )}
      </div>

      {/* Controls & Log Footer */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-red-300">
          {log}
        </div>

        {phase === 'WALK_MEADOW' && (
          <button
            onClick={handleMeadowStep}
            disabled={isTrapped}
            className="w-full py-4 bg-red-800/80 hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-500 transition flex items-center justify-center gap-2"
          >
            <Footprints className="w-5 h-5" />
            <span>KROK NA LOUKU (10 METRŮ)</span>
          </button>
        )}

        {phase === 'WALK_CASTLE' && (
          <button
            onClick={handleCastleStep}
            disabled={isTrapped}
            className="w-full py-4 bg-red-800/80 hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-500 transition flex items-center justify-center gap-2"
          >
            <Footprints className="w-5 h-5" />
            <span>KROK K HRADU OSKUTER (25 METRŮ)</span>
          </button>
        )}
      </div>
    </div>
  );
};
