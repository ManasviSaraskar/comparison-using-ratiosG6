import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';

export default function BusyRestaurant({ onComplete, playAudio }) {
  const ROUNDS = [
    { start: 2 * 60 + 10, cook: 20, item: "🍔", name: "Burger", text: "The Burger started cooking at 2:10 PM. Since it takes exactly 20 minutes to cook (the Elapsed Time), it's perfectly done at 2:30 PM!" },
    { start: 15 * 60 + 45, cook: 35, item: "🍜", name: "Noodles", text: "The Noodles started at 3:45 PM. It took 35 minutes of cooking time (the Elapsed Time). So it finished exactly at 4:20 PM!" },
    { start: 17 * 60 + 30, cook: 75, item: "🦆", name: "Roast Duck", text: "The Roast Duck started at 5:30 PM. The Elapsed Time to cook was 1 hr 15 mins (75 mins), finishing perfectly at 6:45 PM!" }
  ];
  
  const [roundIndex, setRoundIndex] = useState(0);
  const currentRound = ROUNDS[roundIndex];
  
  const startMins = currentRound.start;
  const cookTime = currentRound.cook;
  
  const [elapsed, setElapsed] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [showLesson, setShowLesson] = useState(false);

  useEffect(() => {
    setElapsed(0);
    setIsDone(false);
    setShowLesson(false);
  }, [roundIndex]);
  
  const currentTotal = startMins + elapsed;
  const currentHours = Math.floor(currentTotal / 60);
  const currentMins = currentTotal % 60;
  
  const minuteAngle = currentMins * 6;
  const hourAngle = ((currentHours % 12) * 30) + (currentMins * 0.5);

  const formatTime = (total) => {
    let hrs = Math.floor(total / 60);
    const mins = Math.floor(total % 60);
    let ampm = "AM";
    if (hrs >= 12) { ampm = "PM"; if (hrs > 12) hrs -= 12; }
    if (hrs === 0) hrs = 12;
    return `${hrs}:${mins.toString().padStart(2, '0')} ${ampm}`;
  };

  const cookProgress = Math.min(1, elapsed / cookTime);
  const overcooked = elapsed > cookTime + 5;
  const perfect = elapsed === cookTime;

  // Handle Drag
  const sliderRef = useRef(null);
  
  const handlePointerMove = (e) => {
    if (!sliderRef.current || isDone) return;
    if (e.buttons !== 1) return; // Only if mouse down
    
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const pct = x / rect.width;
    
    const maxElapsed = cookTime + 30;
    const newElapsed = Math.round(pct * maxElapsed);
    
    if (newElapsed !== elapsed) {
      setElapsed(newElapsed);
      if (newElapsed % 5 === 0) {
        // playAudio && playAudio("tick");
      }
    }
  };

  useEffect(() => {
    if (perfect && !isDone && !showLesson) {
      // Small delay to let them hold it perfectly
      const t = setTimeout(() => {
        setIsDone(true);
        playAudio && playAudio("correct");
        setShowLesson(true);
      }, 500);
      return () => clearTimeout(t);
    }
  }, [perfect, isDone, showLesson]);

  return (
    <div className="w-full flex flex-col items-center p-8 rounded-2xl relative overflow-hidden" 
         style={{ background: 'linear-gradient(135deg, #2b1d3b 0%, #1a1025 100%)', minHeight: '550px', touchAction: 'none' }}>
      
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#ffb703 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

      {/* Top UI */}
      <div className="w-full flex justify-between items-start z-10 mb-8">
        <div className="bg-black/40 border border-white/10 p-4 rounded-2xl backdrop-blur-md shadow-lg">
          <div className="text-[#ffb703] font-black text-xl mb-1 uppercase tracking-wide flex items-center gap-2">
            <span>{currentRound.item}</span> {currentRound.name} Order
          </div>
          <div className="text-white/80 text-sm">Start Cooking: <strong className="text-white">{formatTime(startMins)}</strong></div>
          <div className="text-white/80 text-sm">Cook Time: <strong className="text-[#06d6a0]">{cookTime} mins</strong></div>
        </div>
        
        {/* Analog Wall Clock */}
        <div className="relative w-24 h-24 rounded-full border-4 border-[#ffb703]/30 bg-black/50 flex items-center justify-center shadow-lg">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="absolute w-1 h-2 bg-white/30" style={{ transform: `rotate(${i * 90}deg) translateY(-40px)` }} />
          ))}
          <motion.div className="absolute w-1.5 h-6 bg-white/80 rounded-full origin-bottom" style={{ bottom: '50%', rotate: hourAngle }} />
          <motion.div className="absolute w-1 h-9 bg-[#ffb703] rounded-full origin-bottom" style={{ bottom: '50%', rotate: minuteAngle }} />
          <div className="absolute w-2 h-2 bg-white rounded-full" />
        </div>
      </div>

      {/* The Cooking Station */}
      <div className="relative w-64 h-64 flex items-center justify-center z-10 mb-8">
        {/* Grill Plate */}
        <div className="absolute bottom-0 w-48 h-12 bg-gray-800 rounded-full border-t-4 border-gray-600 shadow-2xl" style={{ transform: 'perspective(100px) rotateX(20deg)' }} />
        
        {/* Steam Particles */}
        {elapsed > 0 && Array.from({ length: Math.floor(cookProgress * 15) }).map((_, i) => (
          <motion.div key={i} className="absolute w-4 h-4 bg-white/20 rounded-full blur-md"
            initial={{ opacity: 0, y: 0, scale: 0.5, x: (Math.random() - 0.5) * 60 }}
            animate={{ opacity: [0, 0.5, 0], y: -100 - Math.random() * 50, scale: 2 }}
            transition={{ duration: 2 + Math.random(), repeat: Infinity, delay: Math.random() * 2 }}
          />
        ))}

        {/* The Burger */}
        <motion.div 
          className="relative text-7xl z-10 filter drop-shadow-xl"
          animate={{ scale: overcooked ? 0.9 : 1 + cookProgress * 0.1, y: overcooked ? 10 : 0 }}
        >
          {overcooked ? '🔥' : currentRound.item}
          {/* Visual browning effect over the burger */}
          <motion.div className="absolute inset-0 bg-black/60 rounded-full mix-blend-multiply" 
                      style={{ opacity: Math.max(0, (elapsed - 20) / 10) }} />
        </motion.div>

        {/* Coins Explosion */}
        <AnimatePresence>
          {isDone && !showLesson && Array.from({ length: 8 }).map((_, i) => (
            <motion.div key={`coin-${i}`} className="absolute text-4xl z-20"
              initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
              animate={{ opacity: 0, scale: 1.5, x: (Math.random() - 0.5) * 200, y: -100 - Math.random() * 100 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              🪙
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Interactive Timer Slider */}
      <div className="w-full max-w-md z-10">
        <div className="flex justify-between text-white/50 text-sm font-bold mb-2 uppercase">
          <span>Current Time</span>
          <span className="text-[#06d6a0]">Elapsed: {elapsed}m</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-3xl font-mono text-white bg-black/40 px-4 py-2 rounded-lg border border-white/10 w-40 text-center shadow-inner">
            {formatTime(currentTotal)}
          </div>
          
          <div className="flex-1 h-12 relative flex items-center touch-none cursor-pointer group"
               ref={sliderRef}
               onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handlePointerMove(e); }}
               onPointerMove={handlePointerMove}
               onPointerUp={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
               onPointerCancel={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
          >
            {/* Track */}
            <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden shadow-inner relative">
              <motion.div className="h-full bg-gradient-to-r from-[#ffb703] to-[#ef476f]" style={{ width: `${(elapsed / (cookTime + 30)) * 100}%` }} />
              {/* Target Marker */}
              <div className="absolute top-0 bottom-0 w-1 bg-[#06d6a0] shadow-[0_0_8px_#06d6a0]" style={{ left: `${(cookTime / (cookTime + 30)) * 100}%` }} />
            </div>
            
            {/* Thumb */}
            <motion.div className="absolute w-8 h-8 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)] border-2 border-[#ffb703] group-active:scale-125 transition-transform"
                        style={{ left: `calc(${(elapsed / (cookTime + 30)) * 100}% - 16px)` }} />
          </div>
        </div>
      </div>

      {/* Success Dialog */}
      <AnimatePresence>
        {showLesson && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-[#1a1025] border border-[#ffb703] p-8 rounded-3xl max-w-lg text-center shadow-[0_0_40px_rgba(255,183,3,0.3)] mx-4">
              <div className="text-[#ffb703] text-5xl mb-4">👨‍🍳</div>
              <h3 className="text-2xl font-bold text-white mb-4">Chef's Lesson!</h3>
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
                className="bg-[#ffb703] text-black font-extrabold px-8 py-4 rounded-full text-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,183,3,0.4)]"
              >
                {roundIndex < ROUNDS.length - 1 ? 'Next Customer →' : 'Complete Phase →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
