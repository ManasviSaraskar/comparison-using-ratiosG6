import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import { Train } from 'lucide-react';

export default function TimeMachine({ onComplete, playAudio }) {
  const ROUNDS = [
    { start: 9 * 60 + 25, target: 11 * 60 + 10, label: "1 hr 45 min", text: "You traveled 1 hour and 45 minutes into the future to arrive at 11:10 AM! That travel time is the Elapsed Time." },
    { start: 13 * 60 + 15, target: 15 * 60 + 30, label: "2 hr 15 min", text: "You started at 1:15 PM and traveled 2 hours and 15 minutes forward to reach 3:30 PM. That's the Elapsed Time!" },
    { start: 16 * 60 + 50, target: 18 * 60 + 20, label: "1 hr 30 min", text: "From 4:50 PM to 6:20 PM, you moved exactly 1 hour and 30 minutes. Great job finding the Elapsed Time!" }
  ];
  
  const [roundIndex, setRoundIndex] = useState(0);
  const currentRound = ROUNDS[roundIndex];
  
  const startMins = currentRound.start;
  const targetMins = currentRound.target;
  
  const [totalMinutes, setTotalMinutes] = useState(startMins);
  const [isDragging, setIsDragging] = useState(false);
  const [showLesson, setShowLesson] = useState(false);
  
  const clockRef = useRef(null);
  const prevAngleRef = useRef(0);
  const totalMinsRef = useRef(startMins);

  // Update refs and state when round changes
  useEffect(() => {
    setTotalMinutes(currentRound.start);
    totalMinsRef.current = currentRound.start;
    setShowLesson(false);
  }, [roundIndex]);
  
  const currentHours = Math.floor(totalMinutes / 60);
  const currentMins = totalMinutes % 60;
  
  // Calculate angles (0 degrees is 12 o'clock, but in SVG math 0 is 3 o'clock. 
  // Let's use CSS rotation where 0deg is top).
  const minuteAngle = currentMins * 6; // 360 / 60
  const hourAngle = ((currentHours % 12) * 30) + (currentMins * 0.5); // 360 / 12 = 30
  
  const formatTime = (total) => {
    let hrs = Math.floor(total / 60);
    const mins = total % 60;
    let ampm = "AM";
    if (hrs >= 12) { ampm = "PM"; if (hrs > 12) hrs -= 12; }
    if (hrs === 0) hrs = 12;
    return `${hrs}:${mins.toString().padStart(2, '0')} ${ampm}`;
  };

  const getAngle = (clientX, clientY) => {
    if (!clockRef.current) return 0;
    const rect = clockRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Math.atan2 gives angle from 3 o'clock. We want 12 o'clock to be 0.
    let angle = Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
    angle += 90; // Shift so 0 is top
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
    
    // Convert angle delta to minutes (6 degrees = 1 min)
    const deltaMins = deltaAngle / 6;
    
    let nextMins = totalMinsRef.current + deltaMins;
    
    // Constrain to not go backwards before start or past target by too much
    if (nextMins < startMins) nextMins = startMins;
    if (nextMins > targetMins + 60) nextMins = targetMins + 60;
    
    totalMinsRef.current = nextMins;
    setTotalMinutes(Math.round(nextMins));
    
    prevAngleRef.current = newAngle;
    
    // Optional: play subtle tick sound every few minutes
    if (Math.round(nextMins) % 5 === 0 && Math.round(nextMins) !== totalMinutes) {
      // playAudio && playAudio("tick");
    }
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    
    // Snap to target if very close
    if (Math.abs(totalMinsRef.current - targetMins) < 5) {
      setTotalMinutes(targetMins);
      totalMinsRef.current = targetMins;
    }
  };

  const progress = Math.max(0, Math.min(1, (totalMinutes - startMins) / (targetMins - startMins)));
  const isDone = totalMinutes >= targetMins;

  useEffect(() => {
    if (isDone && !isDragging && !showLesson) {
      playAudio && playAudio("correct");
      setShowLesson(true);
    }
  }, [isDone, isDragging, showLesson]);

  // Waypoints for timeline
  const elapsed = totalMinutes - startMins;
  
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

      <h2 className="text-[#58a6ff] font-extrabold text-4xl mb-2 z-10 drop-shadow-[0_0_10px_rgba(88,166,255,0.5)]">
        TIME MACHINE
      </h2>
      <p className="text-white/60 mb-6 z-10 text-xl font-medium tracking-wide">
        Grab the minute hand. Advance time to reach {formatTime(targetMins)}.
      </p>

      {/* Futuristic Timeline */}
      <div className="w-full max-w-2xl mb-12 relative z-10 mt-4">
        {/* Track */}
        <div className="w-full h-3 bg-white/10 rounded-full relative overflow-hidden shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-[#58a6ff] to-[#3fb950]"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        
        {/* The Train / Ship */}
        <motion.div 
          className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center bg-[#238636] text-white p-2 rounded-full shadow-[0_0_15px_#238636]"
          style={{ left: `calc(${progress * 100}% - 20px)` }}
          animate={{ scale: isDragging ? 1.1 : 1 }}
        >
          <Train size={24} />
        </motion.div>

        {/* Dynamic Labels */}
        <div className="absolute top-8 w-full flex justify-between px-2 text-sm font-bold text-white/40">
          <span>{formatTime(startMins)}</span>
          <span className={isDone ? "text-[#3fb950] drop-shadow-[0_0_8px_#3fb950]" : ""}>
            {formatTime(targetMins)}
          </span>
        </div>
      </div>

      {/* Clock Area */}
      <div className="flex gap-16 items-center z-10 w-full justify-center">
        
        {/* Analog Clock (Interactive) */}
        <div 
          ref={clockRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-64 h-64 rounded-full border-4 border-white/20 bg-black/40 shadow-[0_0_30px_rgba(0,0,0,0.5)] touch-none cursor-grab active:cursor-grabbing flex items-center justify-center backdrop-blur-md"
        >
          {/* Tick marks */}
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="absolute w-1 h-3 bg-white/30" 
                 style={{ transform: `rotate(${i * 30}deg) translateY(-110px)` }} />
          ))}

          {/* Hour Hand */}
          <motion.div className="absolute w-2 h-16 bg-white/80 rounded-full origin-bottom"
                      style={{ bottom: '50%', rotate: hourAngle }} />
          
          {/* Minute Hand */}
          <motion.div className="absolute w-1.5 h-24 bg-[#58a6ff] rounded-full origin-bottom shadow-[0_0_10px_#58a6ff]"
                      style={{ bottom: '50%', rotate: minuteAngle }} />

          {/* Center Dot */}
          <div className="absolute w-4 h-4 bg-white rounded-full z-10 shadow-[0_0_10px_white]" />
        </div>

        {/* Digital Readout & Total */}
        <div className="flex flex-col gap-6 items-center">
          <div className="bg-black/50 border border-white/10 p-6 rounded-2xl shadow-inner backdrop-blur-sm min-w-[200px] text-center">
            <div className="text-white/40 text-sm font-bold uppercase tracking-widest mb-2">Arrival Time</div>
            <div className="text-5xl font-mono text-white tracking-tight">
              {formatTime(totalMinutes)}
            </div>
          </div>
          
          <AnimatePresence>
            {isDone && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, y: 20 }} 
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-[#238636]/20 border border-[#238636]/50 p-6 rounded-2xl backdrop-blur-sm min-w-[200px] text-center shadow-[0_0_20px_rgba(35,134,54,0.3)]"
              >
                <div className="text-[#3fb950] text-sm font-bold uppercase tracking-widest mb-2">Total Elapsed Time</div>
                <div className="text-4xl font-black text-white">
                  {currentRound.label}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
