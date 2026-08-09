import React, { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface TenSecondsSilenceProps {
  onFinish: () => void;
  volume: number;
  durationSeconds?: number;
  customText?: string;
}

export const TenSecondsSilence: React.FC<TenSecondsSilenceProps> = ({
  onFinish,
  volume,
  durationSeconds = 10,
  customText,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);

  useEffect(() => {
    soundEngine.setVolume(volume);

    // Heartbeat every 1.5 seconds during the 10 seconds
    const heartbeatInterval = setInterval(() => {
      soundEngine.playHeartbeat();
    }, 1500);

    // Initial beat immediately
    soundEngine.playHeartbeat();

    // Timer countdown
    const countdownInterval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      clearInterval(heartbeatInterval);
      clearInterval(countdownInterval);
    };
  }, [volume, durationSeconds]);

  useEffect(() => {
    if (secondsLeft === 0) {
      const timer = setTimeout(() => {
        onFinish();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [secondsLeft, onFinish]);

  return (
    <div className="w-full h-full min-h-[500px] bg-black flex flex-col items-center justify-center font-sans select-none relative overflow-hidden">
      {/* Pitch black container */}
      <div className="text-center z-10 px-4">
        {/* Subtle glowing red pulse representing the black dragon egg inside the magma portal */}
        <div className="w-3 h-3 bg-red-600 rounded-full mx-auto mb-6 shadow-[0_0_20px_#ef4444] animate-ping opacity-75" />

        <p className="text-zinc-600 text-xs tracking-widest uppercase font-mono">
          {customText || '... '} {secondsLeft} s ...
        </p>
      </div>

      {/* Skip button for impatient users */}
      <button
        onClick={onFinish}
        className="absolute bottom-6 right-6 text-zinc-600 hover:text-red-400 text-xs underline font-mono transition"
      >
        [přeskočit {durationSeconds}s tmy]
      </button>
    </div>
  );
};
