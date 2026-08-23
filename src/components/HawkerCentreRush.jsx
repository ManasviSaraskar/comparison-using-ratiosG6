import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BusyRestaurant({ onComplete, playAudio }) {
  const ROUNDS = [
    { 
      name: "Strawberry Waffles", 
      item: "🍓", 
      fixedItem: "🫐", 
      fixedCount: 9, 
      targetCount: 6, 
      ratioText: "2 : 3",
      text: "Since the recipe requires Strawberry to Blueberry in a 2 : 3 ratio, and we have 9 Blueberries (3 times 3), we need exactly 6 Strawberries (2 times 3). 6 : 9 is equivalent to 2 : 3!" 
    },
    { 
      name: "Kiwi Orange Juice", 
      item: "🥝", 
      fixedItem: "🍊", 
      fixedCount: 8, 
      targetCount: 6, 
      ratioText: "3 : 4",
      text: "For a Kiwi to Orange ratio of 3 : 4, with 8 Oranges, we multiply both parts by 2. That means we need 6 Kiwis! 6 : 8 is equivalent to 3 : 4." 
    },
    { 
      name: "Chocolate Waffles", 
      item: "🍫", 
      fixedItem: "🍒", 
      fixedCount: 4, 
      targetCount: 10, 
      ratioText: "5 : 2",
      text: "For a Chocolate to Cherry ratio of 5 : 2, with 4 Cherries, we multiply both parts by 2. That gives us 10 Chocolate chips! 10 : 4 is equivalent to 5 : 2." 
    }
  ];
  
  const [roundIndex, setRoundIndex] = useState(0);
  const currentRound = ROUNDS[roundIndex];
  
  const targetCount = currentRound.targetCount;
  
  const [addedCount, setAddedCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [showLesson, setShowLesson] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    setAddedCount(0);
    setIsDone(false);
    setShowLesson(false);
    setHasInteracted(false);
  }, [roundIndex]);
  
  const perfect = addedCount === targetCount;
  const overloaded = addedCount > targetCount;

  // Handle Drag
  const sliderRef = useRef(null);
  
  const handlePointerMove = (e) => {
    if (!sliderRef.current || isDone) return;
    if (e.buttons !== 1) return; // Only if mouse down
    
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const pct = x / rect.width;
    
    // Allow adding up to 12 items
    const newAdded = Math.round(pct * 12);
    
    if (newAdded !== addedCount) {
      setAddedCount(newAdded);
      if (!hasInteracted) setHasInteracted(true);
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
      <div className="w-full flex justify-between items-start z-10 mb-8 gap-4 flex-wrap">
        <div className="bg-black/40 border border-white/10 p-4 rounded-2xl backdrop-blur-md shadow-lg min-w-[220px]">
          <div className="text-[#ffb703] font-black text-xl mb-1 uppercase tracking-wide flex items-center gap-2">
            <span>🧁</span> {currentRound.name}
          </div>
          <div className="text-white/80 text-sm">Target Ratio: <strong className="text-[#ffb703]">{currentRound.ratioText}</strong></div>
          <div className="text-white/80 text-sm">Fixed Base: <strong className="text-white">{currentRound.fixedCount} {currentRound.fixedItem}</strong></div>
        </div>
        
        {/* Ratio Gauge Indicator */}
        <div className="relative w-24 h-24 rounded-full border-4 border-[#ffb703]/30 bg-black/50 flex flex-col items-center justify-center shadow-lg text-center p-1">
          <div className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Ratio</div>
          <div className="text-xl font-black text-[#ffb703] font-mono">
            {addedCount}:{currentRound.fixedCount}
          </div>
        </div>
      </div>

      {/* The Cooking Station / Plate */}
      <div className="relative w-72 h-72 flex items-center justify-center z-10 mb-8">
        {/* Glowing Glass Plate/Bowl */}
        <div className="absolute bottom-4 w-72 h-28 bg-white/5 rounded-[50%] border border-white/20 shadow-[0_10px_40px_rgba(0,0,0,0.5),_inset_0_10px_20px_rgba(255,183,3,0.1)] backdrop-blur-md" style={{ transform: 'perspective(150px) rotateX(15deg)' }} />
        
        {/* Sparkle Particles when adding ingredients */}
        {addedCount > 0 && Array.from({ length: Math.floor((addedCount / targetCount) * 15) }).map((_, i) => (
          <motion.div key={i} className="absolute w-4 h-4 bg-[#ffb703]/30 rounded-full blur-sm"
            initial={{ opacity: 0, y: 0, scale: 0.5, x: (Math.random() - 0.5) * 80 }}
            animate={{ opacity: [0, 0.6, 0], y: -80 - Math.random() * 40, scale: 1.5 }}
            transition={{ duration: 1.5 + Math.random(), repeat: Infinity, delay: Math.random() * 1.5 }}
          />
        ))}

        {/* Display Ingredients on Plate */}
        <div className="relative w-64 h-56 flex flex-wrap gap-2 items-end justify-center z-10 content-end pb-8">
          {/* Base Items (Fixed) */}
          {Array.from({ length: currentRound.fixedCount }).map((_, i) => (
            <motion.span 
              key={`fixed-${i}`} 
              className="text-4xl filter drop-shadow-lg select-none"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
            >
              {currentRound.fixedItem}
            </motion.span>
          ))}
          {/* Added Items (Slider Controlled) */}
          {Array.from({ length: addedCount }).map((_, i) => (
            <motion.span 
              key={`added-${i}`} 
              className="text-4xl filter drop-shadow-lg select-none"
              initial={{ scale: 0, rotate: -45, y: 20 }}
              animate={{ scale: 1, rotate: 0, y: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
              {currentRound.item}
            </motion.span>
          ))}
        </div>

        {/* Overloaded Warning */}
        <AnimatePresence>
          {overloaded && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5, x: "-50%", y: "-50%" }} 
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }} 
              exit={{ opacity: 0, scale: 0.5, x: "-50%", y: "-50%" }}
              className="absolute top-1/2 left-1/2 text-2xl font-black text-white bg-red-600/95 px-6 py-3 rounded-2xl z-30 shadow-2xl border-2 border-red-400 backdrop-blur-md whitespace-nowrap"
            >
              ⚠️ Too Much!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Coins Explosion on Success */}
        <AnimatePresence>
          {isDone && !showLesson && Array.from({ length: 8 }).map((_, i) => (
            <motion.div key={`coin-${i}`} className="absolute text-4xl z-20"
              initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
              animate={{ opacity: 0, scale: 1.5, x: (Math.random() - 0.5) * 200, y: -100 - Math.random() * 100 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              ✨
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Interactive Ingredient Slider */}
      <div className="w-full max-w-md z-10">
        <div className="flex justify-between text-white/50 text-sm font-bold mb-2 uppercase">
          <span>Add {currentRound.item}</span>
          <span className="text-[#06d6a0]">Current: {addedCount} / {targetCount}</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-3xl font-mono text-white bg-black/40 px-4 py-2 rounded-lg border border-white/10 w-36 text-center shadow-inner">
            {addedCount} {currentRound.item}
          </div>
          
          <div className="flex-1 h-12 relative flex items-center touch-none cursor-pointer group mt-4"
               ref={sliderRef}
               onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handlePointerMove(e); }}
               onPointerMove={handlePointerMove}
               onPointerUp={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
               onPointerCancel={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}
          >
            {/* Pulsing Hint */}
            {!hasInteracted && (
              <motion.div 
                className="absolute -top-8 -left-12 text-[#ffb703] font-bold text-sm whitespace-nowrap bg-black/50 px-3 py-1 rounded-full border border-[#ffb703]/50 pointer-events-none"
                animate={{ y: [0, -5, 0], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                👉 Slide to add ingredients!
              </motion.div>
            )}

            {/* Track */}
            <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden shadow-inner relative">
              <motion.div className="h-full bg-gradient-to-r from-[#ffb703] to-[#ef476f]" style={{ width: `${(addedCount / 12) * 100}%` }} />
              {/* Target Marker */}
              <div className="absolute top-0 bottom-0 w-1 bg-[#06d6a0] shadow-[0_0_8px_#06d6a0]" style={{ left: `${(targetCount / 12) * 100}%` }} />
            </div>
            
            {/* Thumb */}
            <motion.div className={`absolute w-8 h-8 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)] border-2 border-[#ffb703] group-active:scale-125 transition-transform ${!hasInteracted ? 'animate-pulse' : ''}`}
                        style={{ left: `calc(${(addedCount / 12) * 100}% - 16px)` }} />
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
              <div className="text-[#ffb703] text-5xl mb-4">👩‍🍳</div>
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
                {roundIndex < ROUNDS.length - 1 ? 'Next Recipe →' : 'Complete Phase →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
