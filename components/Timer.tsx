import React, { useState, useEffect, useRef } from 'react';

interface TimerProps {
  durationInMinutes: number;
  onComplete?: () => void;
  isLarge?: boolean;
}

export const Timer: React.FC<TimerProps> = ({ durationInMinutes, onComplete, isLarge = false }) => {
  const [timeLeft, setTimeLeft] = useState(durationInMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  useEffect(() => {
    if (timeLeft <= 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsRunning(false);
      audioRef.current?.play();
      if (onComplete) onComplete();
    }
  }, [timeLeft, onComplete]);

  const toggleTimer = () => {
    if (!isStarted) {
      setIsStarted(true);
    }
    setIsRunning(prev => !prev);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const progress = ((durationInMinutes * 60 - timeLeft) / (durationInMinutes * 60)) * 100;

  const getButtonText = () => {
    if (!isStarted) return 'Start';
    return isRunning ? 'Pause' : 'Resume';
  };

  const getButtonClasses = () => {
    // Green for 'Start' and 'Resume', Amber for 'Pause'
    if (!isRunning) return 'bg-green-500 text-white';
    return 'bg-amber-500 text-white';
  };


  return (
    <div className={`relative p-4 rounded-lg overflow-hidden ${isLarge ? 'bg-slate-200' : 'bg-sky-50 border border-sky-200'}`}>
       <div 
         className="absolute top-0 left-0 bottom-0 bg-sky-200"
         style={{ width: `${progress}%` }}
       ></div>
       <div className="relative flex items-center justify-between gap-4">
         <div className="flex items-center gap-2">
           <span className={`font-bold ${isLarge ? 'text-3xl' : 'text-lg'} text-slate-700`}>
             {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
           </span>
           <span className="text-slate-500 text-sm">/ {durationInMinutes}:00</span>
         </div>
         <button 
           onClick={toggleTimer} 
           className={`px-4 py-2 text-sm font-semibold rounded-md ${getButtonClasses()}`}
           disabled={timeLeft <= 0}
         >
           {timeLeft <=0 ? 'Done' : getButtonText()}
         </button>
       </div>
    </div>
  );
};
