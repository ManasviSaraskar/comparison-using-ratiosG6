import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GalacticFuelMixer({ onComplete, playAudio }) {
  const ROUNDS = [
    { 
      coreA: { dm: 2, plasma: 3 }, 
      coreB: { dm: 3, plasma: 5 }, 
      targetPlasma: 15,
      winner: 'A',
      explanation: "By scaling Core A by 5x and Core B by 3x, both have 15 Plasma. Core A has 10 Dark Matter while Core B only has 9. Core A has a higher concentration!" 
    },
    { 
      coreA: { dm: 1, plasma: 2 }, 
      coreB: { dm: 3, plasma: 8 }, 
      targetPlasma: 8,
      winner: 'A',
      explanation: "Scaling Core A by 4x gives 4 Dark Matter per 8 Plasma. Core B has 3 Dark Matter per 8 Plasma. Core A wins again!" 
    },
    { 
      coreA: { dm: 4, plasma: 5 }, 
      coreB: { dm: 5, plasma: 6 }, 
      targetPlasma: 30,
      winner: 'B',
      explanation: "Scaling Core A by 6x (24:30) and Core B by 5x (25:30). Core B has 25 Dark Matter compared to 24. Core B has a higher concentration!" 
    }
  ];
  
  const [roundIndex, setRoundIndex] = useState(0);
  const currentRound = ROUNDS[roundIndex];
  
  const [multA, setMultA] = useState(1);
  const [multB, setMultB] = useState(1);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showLesson, setShowLesson] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState(null);

  useEffect(() => {
    setMultA(1);
    setMultB(1);
    setHasInteracted(false);
    setShowLesson(false);
    setSelectedWinner(null);
  }, [roundIndex]);

  const currentPlasmaA = currentRound.coreA.plasma * multA;
  const currentPlasmaB = currentRound.coreB.plasma * multB;
  
  const currentDmA = currentRound.coreA.dm * multA;
  const currentDmB = currentRound.coreB.dm * multB;

  const plasmaMatched = currentPlasmaA === currentPlasmaB;

  const handlePointerMoveA = (e) => {
    if (e.buttons !== 1 || showLesson) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const pct = x / rect.width;
    const maxMult = 10; // Allow up to 10x multiplier
    const newMult = Math.max(1, Math.round(pct * maxMult));
    if (newMult !== multA) {
      setMultA(newMult);
      if (!hasInteracted) setHasInteracted(true);
    }
  };

  const handlePointerMoveB = (e) => {
    if (e.buttons !== 1 || showLesson) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const pct = x / rect.width;
    const maxMult = 10; // Allow up to 10x multiplier
    const newMult = Math.max(1, Math.round(pct * maxMult));
    if (newMult !== multB) {
      setMultB(newMult);
      if (!hasInteracted) setHasInteracted(true);
    }
  };

  const handleChoice = (choice) => {
    setSelectedWinner(choice);
    if (choice === currentRound.winner) {
      playAudio && playAudio("correct");
      setTimeout(() => setShowLesson(true), 500);
    } else {
      playAudio && playAudio("wrong");
    }
  };

  return (
    <div className="w-full flex flex-col items-center p-8 rounded-2xl relative overflow-hidden" 
         style={{ background: 'linear-gradient(135deg, #090a0f 0%, #1a1025 100%)', minHeight: '600px', touchAction: 'none' }}>
      
      {/* Background Stars/Particles */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="absolute bg-[#00f0ff] rounded-full blur-[1px]"
               style={{ width: Math.random()*3+1, height: Math.random()*3+1, 
                        left: `${Math.random()*100}%`, top: `${Math.random()*100}%`,
                        opacity: Math.random()*0.5 + 0.1,
                        boxShadow: '0 0 10px #00f0ff' }} />
        ))}
      </div>

      <div className="z-10 text-center mb-6">
        <h2 className="text-white font-extrabold text-4xl tracking-wider drop-shadow-[0_0_15px_#a200ff]">
          GALACTIC FUEL MIXER
        </h2>
        <p className="text-white/70 mt-2 text-lg">
          Which core has a higher concentration of <strong className="text-[#a200ff]">Dark Matter</strong>?
        </p>
        <p className="text-[#00f0ff]/80 text-sm mt-1 bg-[#00f0ff]/10 inline-block px-4 py-1 rounded-full border border-[#00f0ff]/30">
          Tip: Scale the ratios until their <strong className="text-[#00f0ff]">Plasma</strong> levels match!
        </p>
      </div>

      {/* The Cores Container */}
      <div className="flex gap-8 w-full max-w-3xl justify-center z-10 mb-8 flex-wrap">
        
        {/* CORE A */}
        <div className="flex flex-col items-center bg-black/40 p-6 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-sm relative w-[300px]">
          <h3 className="text-white/50 font-bold tracking-widest mb-4">CORE A (Ratio {currentRound.coreA.dm}:{currentRound.coreA.plasma})</h3>
          
          <div className="flex gap-6 items-end mb-6">
            {/* Dark Matter Bar */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-[#a200ff] font-bold">DM</span>
              <div className="w-12 h-40 bg-black/60 rounded-full border border-[#a200ff]/30 relative overflow-hidden shadow-inner">
                <motion.div 
                  className="absolute bottom-0 w-full bg-gradient-to-t from-[#5a00a3] to-[#a200ff] rounded-full shadow-[0_0_20px_#a200ff]"
                  style={{ height: `${Math.min(100, (currentDmA / 30) * 100)}%` }}
                  layout
                />
              </div>
              <span className="text-xl font-mono font-bold text-white mt-1">{currentDmA}</span>
            </div>
            
            {/* Plasma Bar */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-[#00f0ff] font-bold">PLASMA</span>
              <div className="w-12 h-40 bg-black/60 rounded-full border border-[#00f0ff]/30 relative overflow-hidden shadow-inner">
                <motion.div 
                  className="absolute bottom-0 w-full bg-gradient-to-t from-[#0080ff] to-[#00f0ff] rounded-full shadow-[0_0_20px_#00f0ff]"
                  style={{ height: `${Math.min(100, (currentPlasmaA / 30) * 100)}%` }}
                  layout
                />
              </div>
              <span className="text-xl font-mono font-bold text-white mt-1">{currentPlasmaA}</span>
            </div>
          </div>

          {/* Core A Slider */}
          <div className="w-full">
            <div className="flex justify-between text-xs text-white/40 font-bold mb-2">
              <span>Scale</span>
              <span className="text-white">{multA}x</span>
            </div>
            <div className="w-full h-8 relative flex items-center touch-none cursor-pointer group"
                 onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handlePointerMoveA(e); }}
                 onPointerMove={handlePointerMoveA}
                 onPointerUp={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-white/30" style={{ width: `${(multA / 10) * 100}%` }} />
              </div>
              <motion.div 
                className={`absolute w-6 h-6 bg-white rounded-full border-2 border-[#a200ff] shadow-[0_0_10px_#a200ff] group-active:scale-125 transition-transform ${!hasInteracted ? 'animate-pulse' : ''}`}
                style={{ left: `calc(${(multA / 10) * 100}% - 12px)` }} />
            </div>
          </div>

          <button 
            onClick={() => handleChoice('A')}
            disabled={!plasmaMatched || selectedWinner === 'A'}
            className={`mt-6 w-full py-3 rounded-xl font-bold transition-all ${plasmaMatched ? (selectedWinner === 'A' ? 'bg-[#a200ff] text-white shadow-[0_0_20px_#a200ff]' : 'bg-white/10 text-white hover:bg-[#a200ff]/20 hover:border-[#a200ff] border border-transparent') : 'bg-white/5 text-white/20 cursor-not-allowed'}`}
          >
            {selectedWinner === 'A' ? 'Selected!' : (plasmaMatched ? 'Select Core A' : 'Match Plasma First')}
          </button>
        </div>

        {/* CORE B */}
        <div className="flex flex-col items-center bg-black/40 p-6 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-sm relative w-[300px]">
          <h3 className="text-white/50 font-bold tracking-widest mb-4">CORE B (Ratio {currentRound.coreB.dm}:{currentRound.coreB.plasma})</h3>
          
          <div className="flex gap-6 items-end mb-6">
            {/* Dark Matter Bar */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-[#a200ff] font-bold">DM</span>
              <div className="w-12 h-40 bg-black/60 rounded-full border border-[#a200ff]/30 relative overflow-hidden shadow-inner">
                <motion.div 
                  className="absolute bottom-0 w-full bg-gradient-to-t from-[#5a00a3] to-[#a200ff] rounded-full shadow-[0_0_20px_#a200ff]"
                  style={{ height: `${Math.min(100, (currentDmB / 30) * 100)}%` }}
                  layout
                />
              </div>
              <span className="text-xl font-mono font-bold text-white mt-1">{currentDmB}</span>
            </div>
            
            {/* Plasma Bar */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-[#00f0ff] font-bold">PLASMA</span>
              <div className="w-12 h-40 bg-black/60 rounded-full border border-[#00f0ff]/30 relative overflow-hidden shadow-inner">
                <motion.div 
                  className="absolute bottom-0 w-full bg-gradient-to-t from-[#0080ff] to-[#00f0ff] rounded-full shadow-[0_0_20px_#00f0ff]"
                  style={{ height: `${Math.min(100, (currentPlasmaB / 30) * 100)}%` }}
                  layout
                />
              </div>
              <span className="text-xl font-mono font-bold text-white mt-1">{currentPlasmaB}</span>
            </div>
          </div>

          {/* Core B Slider */}
          <div className="w-full">
            <div className="flex justify-between text-xs text-white/40 font-bold mb-2">
              <span>Scale</span>
              <span className="text-white">{multB}x</span>
            </div>
            <div className="w-full h-8 relative flex items-center touch-none cursor-pointer group"
                 onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handlePointerMoveB(e); }}
                 onPointerMove={handlePointerMoveB}
                 onPointerUp={(e) => e.currentTarget.releasePointerCapture(e.pointerId)}>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-white/30" style={{ width: `${(multB / 10) * 100}%` }} />
              </div>
              <motion.div 
                className={`absolute w-6 h-6 bg-white rounded-full border-2 border-[#00f0ff] shadow-[0_0_10px_#00f0ff] group-active:scale-125 transition-transform ${!hasInteracted ? 'animate-pulse' : ''}`}
                style={{ left: `calc(${(multB / 10) * 100}% - 12px)` }} />
            </div>
          </div>

          <button 
            onClick={() => handleChoice('B')}
            disabled={!plasmaMatched || selectedWinner === 'B'}
            className={`mt-6 w-full py-3 rounded-xl font-bold transition-all ${plasmaMatched ? (selectedWinner === 'B' ? 'bg-[#00f0ff] text-black shadow-[0_0_20px_#00f0ff]' : 'bg-white/10 text-white hover:bg-[#00f0ff]/20 hover:border-[#00f0ff] border border-transparent') : 'bg-white/5 text-white/20 cursor-not-allowed'}`}
          >
            {selectedWinner === 'B' ? 'Selected!' : (plasmaMatched ? 'Select Core B' : 'Match Plasma First')}
          </button>
        </div>

      </div>

      {/* Success Dialog */}
      <AnimatePresence>
        {showLesson && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-[#1a1025] border border-[#a200ff] p-8 rounded-3xl max-w-lg text-center shadow-[0_0_40px_rgba(162,0,255,0.3)] mx-4">
              <div className="text-[#a200ff] text-5xl mb-4">🏆</div>
              <h3 className="text-2xl font-bold text-white mb-4">Excellent Comparison!</h3>
              <p className="text-lg text-white/80 leading-relaxed mb-8">
                {currentRound.explanation}
              </p>
              <button 
                onClick={() => {
                  if (roundIndex < ROUNDS.length - 1) {
                    setRoundIndex(r => r + 1);
                  } else {
                    onComplete();
                  }
                }} 
                className="bg-gradient-to-r from-[#a200ff] to-[#00f0ff] text-white font-extrabold px-8 py-4 rounded-full text-xl hover:scale-105 transition-transform shadow-[0_0_20px_rgba(0,240,255,0.4)]"
              >
                {roundIndex < ROUNDS.length - 1 ? 'Next Comparison →' : 'Complete Phase →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
