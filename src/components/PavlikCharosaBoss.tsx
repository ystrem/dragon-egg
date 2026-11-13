import React, { useState, useEffect, useRef } from 'react';
import { PavlikCustomization } from '../types';
import { WEAPONS } from '../data/weapons';
import { soundEngine } from '../audio/soundEngine';
import { ShieldAlert, Footprints, Compass, Sparkles } from 'lucide-react';
import { PavlikCharosa3DArena } from './three/PavlikCharosa3DArena';
import {
  FloatingCombatOverlay,
  FloatingCombatEvent,
  CombatEventKind,
} from './FloatingCombatOverlay';

interface PavlikCharosaBossProps {
  pavlikCustom: PavlikCustomization;
  onReachCastle: () => void;
}

export const PavlikCharosaBoss: React.FC<PavlikCharosaBossProps> = ({ pavlikCustom, onReachCastle }) => {
  const [phase, setPhase] = useState<'WALK_MEADOW' | 'CHAROSA_BOSS' | 'WALK_CASTLE'>('WALK_MEADOW');
  const [distanceToMeadow, setDistanceToMeadow] = useState(80);
  const [distanceToCastle, setDistanceToCastle] = useState(550);
  const [dodgesCount, setDodgesCount] = useState(0);
  const [isCharosaVulnerable, setIsCharosaVulnerable] = useState(false);
  const [charosaHp, setCharosaHp] = useState(100);
  const [activeLeg, setActiveLeg] = useState<'LEFT' | 'RIGHT'>('LEFT');
  const [isWalking, setIsWalking] = useState(false);
  const [step3dTransform, setStep3dTransform] = useState('');
  const [isTrapped, setIsTrapped] = useState(false);
  const [trapTimer, setTrapTimer] = useState(30);
  const [log, setLog] = useState('Pavlík vyráží od Komenovy chaty. Červená šipka ukazuje 80 metrů na louku.');
  const [combatEvents, setCombatEvents] = useState<FloatingCombatEvent[]>([]);
  const nextEventId = useRef(1);

  const weaponInfo = WEAPONS.find((w) => w.name === pavlikCustom.weapon) || WEAPONS[0];

  const pushCombatEvent = (
    text: string,
    kind: CombatEventKind,
    subtext?: string,
    x?: number,
    y?: number
  ) => {
    const id = nextEventId.current++;
    const now = new Date().toLocaleTimeString('cs-CZ', {
      hour12: false,
      minute: '2-digit',
      second: '2-digit',
    });
    const newEvent: FloatingCombatEvent = {
      id,
      text,
      subtext,
      kind,
      x: x ?? 34 + Math.random() * 34,
      y: y ?? 30 + Math.random() * 28,
      timestamp: now,
    };

    setCombatEvents((prev) => [...prev.slice(-14), newEvent]);
    setTimeout(() => {
      setCombatEvents((prev) => prev.filter((ev) => ev.id !== id));
    }, 1500);
  };

  // Trap countdown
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
      setLog('Pavlík se vyprostil ze šlahounů!');
      pushCombatEvent('OSVOBOZEN!', 'ability', 'Vyproštění ze šlahounů', 50, 44);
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
      pushCombatEvent('PAST!', 'hazard', 'Šlahouny zachytily Pavlíka', 48, 38);
      return;
    }

    const nextDist = Math.max(0, distanceToMeadow - 10);
    setDistanceToMeadow(nextDist);
    pushCombatEvent('-10m', 'ability', 'Postup na louku', 46, 48);

    if (nextDist === 0) {
      setPhase('CHAROSA_BOSS');
      setCharosaHp(100);
      setLog('Pavlík dorazil na okraj louky! Z křoví vyrazila CHAROSA (démonická šelma s tělem geparda, obřími kly a jedovatým bodcem na ocase)! Uhni 5x bodci!');
      pushCombatEvent('BOSS: CHAROSA', 'hazard', 'Přepadení na louce!', 62, 34);
    } else {
      setLog(`Pavlík udělal krok (10m). Zbývá ${nextDist} m na louku.`);
    }
  };

  const handleDodgeStrike = () => {
    soundEngine.playHeavyStep(true);
    setIsWalking(true);
    setActiveLeg((prev) => (prev === 'LEFT' ? 'RIGHT' : 'LEFT'));
    setStep3dTransform('perspective(1000px) rotateY(-8deg) rotateX(8deg) translateZ(25px)');
    setTimeout(() => {
      setStep3dTransform('');
      setIsWalking(false);
    }, 220);

    const nextDodges = dodgesCount + 1;
    setDodgesCount(nextDodges);

    const counterChipDamage = Math.round(weaponInfo.speed * 0.08);
    setCharosaHp((prev) => Math.max(25, prev - 5));

    pushCombatEvent(
      `ÚHYB ${nextDodges}/5`,
      'dodge',
      'Bodec Charosy vykryt',
      35,
      36
    );

    if (nextDodges >= 5) {
      setIsCharosaVulnerable(true);
      soundEngine.playDragonRoar();
      setLog('Pavlík se úspěšně vyhnul všem 5 útokům bodce! Charosa se na moment unavila! Rychle zmáčkni SKOČIT a použij svou zbraň!');
      pushCombatEvent(
        `-${counterChipDamage} STAMINA`,
        'ability',
        'Charosa vyčerpána — ZÁSÁH OTEVŘEN!',
        64,
        32
      );
    } else {
      setLog(`Pavlík se hbitě vyhnul bodci Charosy! Útoky vykryty: ${nextDodges} / 5.`);
    }
  };

  const handleFinishCharosa = () => {
    if (!isCharosaVulnerable) return;
    soundEngine.playSwordSlash();
    const critDamage = weaponInfo.damage * 4;
    setCharosaHp(0);

    pushCombatEvent(
      `-${critDamage} DMG`,
      'crit',
      `${pavlikCustom.weapon} · Drtivý výpad!`,
      66,
      35
    );
    pushCombatEvent('CHAROSA PORAŽENA!', 'ability', 'Tělo šelmy se vypařilo', 52, 54);

    setPhase('WALK_CASTLE');
    setLog(`Pavlík vyskočil Charose na hlavu a zasadil drtivý úder zbraní (${pavlikCustom.weapon}) za ${critDamage} DMG! Charosa padla a její tělo se vypařilo! Nová šipka ukazuje 550 metrů na Západ k hradu Oskuter.`);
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
      pushCombatEvent('-100 HP', 'hazard', 'Smrtící šlahoun · Návrat k chatce', 48, 36);
      setDistanceToCastle(550);
      setPhase('WALK_MEADOW');
      setDistanceToMeadow(80);
      return;
    }

    const nextDist = Math.max(0, distanceToCastle - 25);
    setDistanceToCastle(nextDist);
    pushCombatEvent('-25m', 'ability', 'Postup k hradu Oskuter', 46, 48);

    if (nextDist === 0) {
      setLog('Stromy se rozestoupily a před Pavlíkem se tyčí majestátní a hrozivý hrad Oskuter!');
      pushCombatEvent('HRAD OSKUTER', 'ability', 'Cíl dosažen', 50, 36);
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
    pushCombatEvent(
      `-${weaponInfo.damage} SEK`,
      'damage',
      `Sekání šlahounů (${pavlikCustom.weapon})`,
      48,
      44
    );
    if (nextTimer === 0) {
      setIsTrapped(false);
      setLog('Pavlík přesekl šlahouny zbraní!');
      pushCombatEvent('PŘESEKNOUTO!', 'dodge', 'Šlahouny zničeny', 50, 34);
      setTrapTimer(30);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-950/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Header Info */}
      <div className="z-10 bg-black/80 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-red-400 font-mono uppercase tracking-widest font-bold">
            Hráč 1 • Ninja Pavlík ({pavlikCustom.weapon} · DMG {weaponInfo.damage})
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
            {phase === 'WALK_MEADOW' && 'Cesta na Louku (80 m)'}
            {phase === 'CHAROSA_BOSS' && 'Souboj s Prvním Bossem: Charosa'}
            {phase === 'WALK_CASTLE' && 'Cesta k Hradu Oskuter (550 m)'}
          </h2>
        </div>

        <div className="flex items-center gap-2 bg-red-950/90 px-4 py-2 rounded-xl border border-red-500/30">
          <Compass className="w-5 h-5 text-red-400" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-zinc-400 font-mono">CÍL</span>
            <span className="text-lg font-black text-red-300 font-mono tabular-nums">
              {phase === 'WALK_MEADOW' && `${distanceToMeadow} m`}
              {phase === 'CHAROSA_BOSS' && `${dodgesCount} / 5 Uhnutí`}
              {phase === 'WALK_CASTLE' && `${distanceToCastle} m`}
            </span>
          </div>
        </div>
      </div>

      {/* Main 3D Canvas / Visual Scene */}
      <div
        style={{ transform: step3dTransform, transition: 'transform 0.15s ease-out' }}
        className="z-10 my-3 relative w-full max-w-4xl flex-1 min-h-[300px] bg-[#0a090c] rounded-2xl border border-white/10 shadow-2xl mx-auto overflow-hidden"
      >
        {/* 3D Three.js Arena */}
        <PavlikCharosa3DArena
          pavlikCustom={pavlikCustom}
          phase={phase}
          isWalking={isWalking}
          isTrapped={isTrapped}
          isCharosaVulnerable={isCharosaVulnerable}
          dodgesCount={dodgesCount}
        />

        {/* Real-Time Floating Text & Combat Log Overlay */}
        <FloatingCombatOverlay events={combatEvents} title="Bojový záznam" />

        {/* Boss HUD & Action Overlay */}
        {phase === 'CHAROSA_BOSS' ? (
          <>
            <div className="absolute top-3 left-3 z-20 w-56 bg-black/85 border border-white/15 rounded-xl p-2.5 flex flex-col gap-1">
              <div className="flex justify-between text-[11px] font-mono text-zinc-300">
                <span className="font-bold text-red-300">Charosa</span>
                <span className="tabular-nums">{charosaHp}% HP</span>
              </div>
              <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-red-600 transition-all duration-200"
                  style={{ width: `${charosaHp}%` }}
                />
              </div>
            </div>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-full max-w-md px-4">
              {!isCharosaVulnerable ? (
                <button
                  onClick={handleDodgeStrike}
                  className="w-full py-3.5 bg-red-800/95 hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-400 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldAlert className="w-5 h-5" />
                  <span>UHNOUT BODCI (Úspěch: {dodgesCount} / 5)</span>
                </button>
              ) : (
                <button
                  onClick={handleFinishCharosa}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base uppercase tracking-widest rounded-xl shadow-2xl border border-emerald-400 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-6 h-6" />
                  <span>SKOČIT &amp; ZASADIT ÚDER ({pavlikCustom.weapon})!</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="absolute bottom-3 left-3 z-20 px-3 py-1.5 rounded-lg bg-black/85 border border-white/10 text-xs font-mono text-red-300">
            {phase === 'WALK_MEADOW' ? '3D Prapraprales · Cesta na louku' : '3D Prapraprales · K hradu Oskuter'}
          </div>
        )}

        {isTrapped && (
          <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center p-6 text-center z-30">
            <ShieldAlert className="w-16 h-16 text-red-400 mb-2" />
            <h3 className="text-2xl font-black text-white uppercase font-serif">
              ŠLAHOUNY ZACHYTILY PAVLÍKA!
            </h3>
            <p className="text-xs text-red-200 max-w-md my-2 tabular-nums">
              Zbývá {trapTimer}s. Zběsile mačkej SLAHOUNY!
            </p>
            <button
              onClick={handleWiggleFree}
              className="mt-3 px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition cursor-pointer"
            >
              SLAHOUNY! (VYSEKEJ SE!)
            </button>
          </div>
        )}
      </div>

      {/* Controls & Log Footer */}
      <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
        <div className="bg-black/85 border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-red-300">
          {log}
        </div>

        {phase === 'WALK_MEADOW' && (
          <button
            onClick={handleMeadowStep}
            disabled={isTrapped}
            className="w-full py-4 bg-red-800/80 hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-500 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Footprints className="w-5 h-5" />
            <span>KROK NA LOUKU (10 METRŮ)</span>
          </button>
        )}

        {phase === 'WALK_CASTLE' && (
          <button
            onClick={handleCastleStep}
            disabled={isTrapped}
            className="w-full py-4 bg-red-800/80 hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-red-500 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Footprints className="w-5 h-5" />
            <span>KROK K HRADU OSKUTER (25 METRŮ)</span>
          </button>
        )}
      </div>
    </div>
  );
};
