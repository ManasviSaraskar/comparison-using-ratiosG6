import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function TimeMachine({ onComplete, playAudio }) {
  const ROUNDS = [
    { startRatio: { red: 2, blue: 3 }, targetMultiplier: 3, label: "6 : 9", text: "You scaled the ratio 2 : 3 by multiplying both parts by 3 to get 6 : 9! These are equivalent ratios." },
    { startRatio: { red: 1, blue: 4 }, targetMultiplier: 3, label: "3 : 12", text: "Scaling the ratio 1 : 4 by a factor of 3 gives 3 : 12. Both parts are multiplied by 3!" },
    { startRatio: { red: 3, blue: 5 }, targetMultiplier: 2, label: "6 : 10", text: "Multiplying both parts of the ratio 3 : 5 by 2 results in 6 : 10. They are equivalent ratios!" }
  ];
  
  const [roundIndex, setRoundIndex] = useState(0);
  const currentRound = ROUNDS[roundIndex];
  
  const startRatio = currentRound.startRatio;
  const targetMultiplier = currentRound.targetMultiplier;
  
  const [multiplier, setMultiplier] = useState(1.0);
  const [isDragging, setIsDragging] = useState(false);
  const [showLesson, setShowLesson] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  
  const clockRef = useRef(null);
  const prevAngleRef = useRef(0);
  const multiplierRef = useRef(1.0);

  // Update refs and state when round changes
  useEffect(() => {
    setMultiplier(1.0);
    multiplierRef.current = 1.0;
    setShowLesson(false);
    setHasInteracted(false);
  }, [roundIndex]);
  
  const roundedMultiplier = Math.round(multiplier);
  const redCount = startRatio.red * roundedMultiplier;
  const blueCount = startRatio.blue * roundedMultiplier;
  
  // Angle: 1x is 0deg, 2x is 90deg, 3x is 180deg, 4x is 270deg (90 degrees per multiplier step)
  const dialAngle = (multiplier - 1) * 90;
  
  const getAngle = (clientX, clientY) => {
    if (!clockRef.current) return 0;
    const rect = clockRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let angle = Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
    angle += 90; // Shift so 0 is top (12 o'clock)
    if (angle < 0) angle += 360;
    return angle;
  };

  const handlePointerDown = (e) => {
    setIsDragging(true);
    prevAngleRef.current = getAngle(e.clientX, e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    
    const newAngle = getAngle(e.clientX, e.clientY);
    let deltaAngle = newAngle - prevAngleRef.current;
    
    // Handle wrap-around
    if (deltaAngle > 180) deltaAngle -= 360;
    if (deltaAngle < -180) deltaAngle += 360;
    
    // Convert angle delta to multiplier units (90 degrees = 1x multiplier)
    const deltaMultiplier = deltaAngle / 90;
    
    let nextMultiplier = multiplierRef.current + deltaMultiplier;
    
    // Constrain to not go backwards below 1x or past 4x by too much
    if (nextMultiplier < 1.0) nextMultiplier = 1.0;
    if (nextMultiplier > 4.2) nextMultiplier = 4.2;
    
    multiplierRef.current = nextMultiplier;
    setMultiplier(nextMultiplier);
    
    if (!hasInteracted) setHasInteracted(true);
    
    prevAngleRef.current = newAngle;
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    // Snap to nearest integer multiplier
    const snapped = Math.round(multiplierRef.current);
    if (Math.abs(multiplierRef.current - snapped) < 0.3) {
      setMultiplier(snapped);
      multiplierRef.current = snapped;
    }
  };

  const progress = Math.max(0, Math.min(1, (multiplier - 1) / (targetMultiplier - 1)));
  const isDone = roundedMultiplier === targetMultiplier;

  useEffect(() => {
    if (isDone && !isDragging && !showLesson) {
      playAudio && playAudio("correct");
      setShowLesson(true);
    }
  }, [isDone, isDragging, showLesson]);

  return (
    <div className="w-full flex flex-col items-center p-8 rounded-2xl relative overflow-hidden" 
         style={{ background: 'linear-gradient(135deg, #0d1117 0%, #161b22 100%)', minHeight: '550px' }}>
      
      {/* Dynamic Background Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 15 }).map((_, i) => (
          <motion.div key={i} className="absolute bg-[#58a6ff] rounded-full blur-[2px]"
            style={{ width: Math.random() * 4 + 2, height: Math.random() * 4 + 2, 
                     left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ y: [0, -50, 0], opacity: [0.1, 0.4, 0.1] }}
            transition={{ duration: Math.random() * 4 + 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      <h2 className="text-[#58a6ff] font-extrabold text-3xl mb-1 z-10 drop-shadow-[0_0_10px_rgba(88,166,255,0.5)]">
        RATIO SCALING MACHINE
      </h2>
      <p className="text-white/60 mb-6 z-10 text-lg font-medium tracking-wide text-center">
        Scale the ratio by {targetMultiplier}x to reach {currentRound.label}.
      </p>

      {/* Interactive Dial & Visuals */}
      <div className="flex flex-col md:flex-row gap-12 items-center z-10 w-full justify-center flex-wrap mt-2">
        
        {/* Dial (Interactive) */}
        <div 
          ref={clockRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative w-56 h-56 rounded-full border-4 border-white/20 bg-black/40 shadow-[0_0_30px_rgba(0,0,0,0.5)] touch-none cursor-grab active:cursor-grabbing flex items-center justify-center backdrop-blur-md ${!hasInteracted ? 'animate-pulse' : ''}`}
        >
          {/* Pulsing Hint */}
          {!hasInteracted && (
            <motion.div 
              className="absolute top-1/2 right-[105%] -translate-y-1/2 text-[#58a6ff] font-bold text-sm whitespace-nowrap bg-black/70 px-4 py-2 rounded-full border border-[#58a6ff]/50 pointer-events-none z-30 shadow-lg"
              animate={{ x: [0, -5, 0], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              Rotate dial! 👉
            </motion.div>
          )}

          {/* Tick marks for 1x, 2x, 3x, 4x */}
          {[1, 2, 3, 4].map((m, i) => (
            <div key={i} className="absolute flex flex-col items-center" 
                 style={{ transform: `rotate(${i * 90}deg) translateY(-90px)` }}>
              <div className="w-1 h-2 bg-white/50" />
              <span className="text-[10px] font-black text-white/60 mt-1" style={{ transform: `rotate(${-i * 90}deg)` }}>{m}x</span>
            </div>
          ))}

          {/* Dial Pointer */}
          <motion.div className="absolute w-2 h-20 bg-[#58a6ff] rounded-full origin-bottom shadow-[0_0_10px_#58a6ff]"
                      style={{ bottom: '50%', rotate: dialAngle }} />

          {/* Center Display - shows the actual quantities of circles */}
          <div className="absolute w-32 h-32 bg-black/60 rounded-full z-10 shadow-inner flex flex-col items-center justify-center p-2 border border-white/10">
            <div className="grid grid-cols-5 gap-1 items-center justify-center overflow-hidden max-h-[75px]">
              {Array.from({ length: redCount }).map((_, i) => (
                <div key={`red-${i}`} className="w-3 h-3 rounded-full bg-[#ef476f] border border-white/20 shadow-sm" />
              ))}
              {Array.from({ length: blueCount }).map((_, i) => (
                <div key={`blue-${i}`} className="w-3 h-3 rounded-full bg-[#58a6ff] border border-white/20 shadow-sm" />
              ))}
            </div>
            <div className="text-white font-mono text-lg mt-1 font-bold">
              {redCount} : {blueCount}
            </div>
          </div>
        </div>

        {/* Digital Readout & Total */}
        <div className="flex flex-col gap-6 items-center">
          <div className="bg-black/50 border border-white/10 px-8 py-4 rounded-2xl shadow-inner backdrop-blur-sm min-w-[180px] text-center">
            <div className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Multiplier</div>
            <div className="text-4xl font-mono text-white tracking-tight">
              {multiplier.toFixed(1)}x
            </div>
          </div>
          
          <AnimatePresence>
            {isDone && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, y: 20 }} 
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-[#238636]/20 border border-[#238636]/50 px-8 py-4 rounded-2xl backdrop-blur-sm min-w-[180px] text-center shadow-[0_0_20px_rgba(35,134,54,0.3)]"
              >
                <div className="text-[#3fb950] text-xs font-bold uppercase tracking-widest mb-1">Equivalent Ratio</div>
                <div className="text-3xl font-black text-white">
                  {currentRound.label}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Futuristic Timeline (Moved to bottom to reduce clutter up top) */}
      <div className="w-full max-w-lg mt-12 relative z-10">
        {/* Track */}
        <div className="w-full h-2 bg-white/10 rounded-full relative overflow-hidden shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-[#58a6ff] to-[#3fb950]"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        
        {/* The Train / Ship */}
        <motion.div 
          className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center bg-[#238636] text-white p-1.5 rounded-full shadow-[0_0_15px_#238636]"
          style={{ left: `calc(${progress * 100}% - 15px)` }}
          animate={{ scale: isDragging ? 1.1 : 1 }}
        >
          <Sparkles size={16} />
        </motion.div>

        {/* Dynamic Labels */}
        <div className="absolute top-6 w-full flex justify-between px-2 text-xs font-bold text-white/40">
          <span>Start ({startRatio.red} : {startRatio.blue})</span>
          <span className={isDone ? "text-[#3fb950] drop-shadow-[0_0_8px_#3fb950]" : ""}>
            Target ({currentRound.label})
          </span>
        </div>
      </div>

      {/* Educational Overlay / Next Button */}
      <AnimatePresence>
        {showLesson && !isDragging && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-[#161b22] border border-[#3fb950] p-8 rounded-3xl max-w-lg text-center shadow-[0_0_40px_rgba(63,185,80,0.3)] mx-4">
              <div className="text-[#3fb950] text-5xl mb-4">🚀</div>
              <h3 className="text-2xl font-bold text-white mb-4">Mission Accomplished!</h3>
              <p className="text-lg text-white/80 leading-relaxed mb-8">
                {currentRound.text}
              </p>
              
              <button 
                onClick={() => {
                  if (roundIndex < ROUNDS.length - 1) {
                    setRoundIndex(r => r + 1);
                  } else {
                    onComplete();
                  }
                }} 
                className="bg-[#3fb950] text-white font-extrabold px-8 py-4 rounded-full text-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(63,185,80,0.4)]"
              >
                {roundIndex < ROUNDS.length - 1 ? 'Next Mission →' : 'Complete Phase →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

