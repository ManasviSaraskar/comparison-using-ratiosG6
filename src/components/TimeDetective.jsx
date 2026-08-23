import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TimePortal({ onComplete, playAudio }) {
  const ROUNDS = [
    { 
      chaoticRatio: "12 : 18", 
      target: "2 : 3", 
      options: ["1 : 2", "2 : 3", "3 : 4", "3 : 5"],
      text: "The chaotic ratio 12 : 18 has been simplified! Dividing both parts by 6 gives the simplest form 2 : 3. You stabilized the portal!" 
    },
    { 
      chaoticRatio: "15 : 25", 
      target: "3 : 5", 
      options: ["2 : 3", "3 : 4", "3 : 5", "4 : 5"],
      text: "The chaotic ratio 15 : 25 has been simplified! Dividing both parts by 5 gives the simplest form 3 : 5. Awesome work!" 
    },
    { 
      chaoticRatio: "8 : 12", 
      target: "2 : 3", 
      options: ["1 : 2", "2 : 3", "3 : 4", "5 : 6"],
      text: "The chaotic ratio 8 : 12 has been simplified! Dividing both parts by 4 gives the simplest form 2 : 3. The portal is completely stable!" 
    }
  ];
  
  const [roundIndex, setRoundIndex] = useState(0);
  const currentRound = ROUNDS[roundIndex];
  
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isRescued, setIsRescued] = useState(false);
  const [showLesson, setShowLesson] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    setSelectedIndex(0); // Reset selection
    setIsRescued(false);
    setShowLesson(false);
    setHasInteracted(false);
  }, [roundIndex]);
  
  const sliderRef = useRef(null);

  const handlePointerMove = (e) => {
    if (!sliderRef.current || isRescued) return;
    if (e.buttons !== 1) return;
    
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const pct = x / rect.width;
    
    // Map slider percentage to options array index (0 to options.length - 1)
    const newIdx = Math.round(pct * (currentRound.options.length - 1));
    if (newIdx !== selectedIndex) {
      setSelectedIndex(newIdx);
      if (!hasInteracted) setHasInteracted(true);
    }
  };

  const currentSelection = currentRound.options[selectedIndex];
  const isPerfect = currentSelection === currentRound.target;
  
  // Calculate portal stability styling
  let portalColor = "#ef476f"; // Red (Far/Incorrect)
  let portalShake = 15;
  
  if (isPerfect) {
    portalColor = "#06d6a0"; // Green (Perfect/Correct)
    portalShake = 0;
  }

  // Hold exactly on target to rescue
  useEffect(() => {
    if (isPerfect && !isRescued && !showLesson) {
      const t = setTimeout(() => {
        setIsRescued(true);
        playAudio && playAudio("correct");
        setShowLesson(true);
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [isPerfect, isRescued, showLesson]);

  return (
    <div className="w-full flex flex-col items-center justify-center p-8 rounded-2xl relative overflow-hidden" 
         style={{ background: 'radial-gradient(circle at center, #1a1a2e 0%, #0f0f1a 100%)', minHeight: '600px', touchAction: 'none' }}>
      
      {/* Background Starfield */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className="absolute bg-white rounded-full"
               style={{ width: Math.random()*2+1, height: Math.random()*2+1, 
                        left: `${Math.random()*100}%`, top: `${Math.random()*100}%`,
                        opacity: Math.random()*0.5 + 0.1 }} />
        ))}
      </div>

      <div className="z-10 text-center mb-8">
        <h2 className="text-[#a2d2ff] font-extrabold text-3xl mb-2 tracking-widest uppercase shadow-black drop-shadow-md">
          Ratio Sync Portal
        </h2>
        <div className="bg-black/40 border border-white/10 px-6 py-3 rounded-full backdrop-blur-md">
          <span className="text-white/80 font-bold">Chaotic Ratio: </span>
          <strong className="text-[#a2d2ff] text-2xl ml-1 font-mono">{currentRound.chaoticRatio}</strong>
        </div>
      </div>

      {/* The Portal */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-12 z-10">
        
        {/* Portal Rings */}
        <motion.div 
          className="absolute inset-0 rounded-full border-[8px] opacity-80"
          style={{ borderColor: portalColor, filter: `drop-shadow(0 0 20px ${portalColor})` }}
          animate={{ 
            x: isRescued ? 0 : [0, portalShake, -portalShake, 0],
            y: isRescued ? 0 : [0, -portalShake, portalShake, 0],
            rotate: 360,
            scale: isRescued ? [1, 1.2, 0] : 1
          }}
          transition={{ 
            x: { duration: 0.1, repeat: Infinity, repeatType: 'mirror' },
            y: { duration: 0.15, repeat: Infinity, repeatType: 'mirror' },
            rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
            scale: { duration: 1, ease: 'easeInOut' }
          }}
        />
        <motion.div 
          className="absolute inset-4 rounded-full border-[4px] border-dashed opacity-50"
          style={{ borderColor: portalColor }}
          animate={{ 
            rotate: -360,
            scale: isRescued ? [1, 1.5, 0] : 1
          }}
          transition={{ 
            rotate: { duration: 15, repeat: Infinity, ease: 'linear' },
            scale: { duration: 1, ease: 'easeInOut' }
          }}
        />

        {/* Trapped Astronaut */}
        <AnimatePresence>
          {!isRescued ? (
            <motion.div 
              key="astronaut"
              className="text-6xl absolute z-10 filter drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]"
              animate={{ 
                rotate: [0, 10, -10, 0], 
                scale: [1, 1.1, 0.9, 1] 
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              exit={{ scale: 3, opacity: 0, rotate: 360, transition: { duration: 1 } }}
            >
              👨‍🚀
            </motion.div>
          ) : (
            <motion.div 
              key="rescued"
              className="text-8xl absolute z-20 filter drop-shadow-[0_0_30px_#06d6a0]"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring', bounce: 0.6 }}
            >
              🎉
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Inner glow / singularity */}
        <motion.div 
          className="absolute inset-8 rounded-full opacity-30"
          style={{ background: `radial-gradient(circle, ${portalColor} 0%, transparent 70%)` }}
          animate={{ scale: isPerfect && !isRescued ? [1, 1.2, 1] : 1 }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
      </div>

      {/* Sync Controller */}
      <div className="w-full max-w-lg z-10 flex flex-col gap-4 bg-black/30 p-6 rounded-2xl border border-white/5 backdrop-blur-md">
        
        <div className="flex justify-between items-end">
          <div className="text-white/50 font-bold text-sm uppercase">Simplest Form Sync</div>
          <div className="text-3xl font-mono tracking-tight text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
            {currentSelection}
          </div>
        </div>

        <div className="h-16 relative flex items-center touch-none cursor-pointer group mt-4"
             ref={sliderRef}
             onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handlePointerMove(e); }}
             onPointerMove={handlePointerMove}
             onPointerUp={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
             onPointerCancel={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
        >
          {/* Pulsing Hint */}
          {!hasInteracted && (
            <motion.div 
              className="absolute -top-10 left-1/2 -translate-x-1/2 text-[#06d6a0] font-bold text-sm whitespace-nowrap bg-black/50 px-3 py-1 rounded-full border border-[#06d6a0]/50 pointer-events-none z-10"
              animate={{ y: [0, -5, 0], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              👉 Slide to sync!
            </motion.div>
          )}

          {/* Track */}
          <div className="w-full h-4 bg-white/10 rounded-full relative shadow-inner overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-900 to-purple-600 opacity-50" 
                 style={{ width: `${(selectedIndex / (currentRound.options.length - 1)) * 100}%` }} />
          </div>

          {/* Thumb */}
          <motion.div 
            className={`absolute w-10 h-10 rounded-full border-4 shadow-[0_0_20px_rgba(255,255,255,0.4)] flex items-center justify-center bg-black group-active:scale-110 transition-transform ${!hasInteracted ? 'animate-pulse' : ''}`}
            style={{ 
              left: `calc(${(selectedIndex / (currentRound.options.length - 1)) * 100}% - 20px)`,
              borderColor: portalColor 
            }}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: portalColor }} />
          </motion.div>
        </div>

      </div>

      <AnimatePresence>
        {showLesson && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-[#0f0f1a] border border-[#a2d2ff] p-8 rounded-3xl max-w-lg text-center shadow-[0_0_40px_rgba(162,210,255,0.3)] mx-4">
              <div className="text-[#a2d2ff] text-5xl mb-4">🕵️‍♂️</div>
              <h3 className="text-2xl font-bold text-white mb-4">Detective's Log!</h3>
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
                className="bg-[#a2d2ff] text-black font-extrabold px-8 py-4 rounded-full text-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(162,210,255,0.4)]"
              >
                {roundIndex < ROUNDS.length - 1 ? 'Next Portal →' : 'Complete Phase →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
