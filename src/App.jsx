import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TimeJumpAdventure from './components/TimeJumpAdventure';
import HawkerCentreRush from './components/HawkerCentreRush';
import GalacticFuelMixer from './components/GalacticFuelMixer';
import { Volume2, VolumeX } from 'lucide-react';

// Global audio tracking variables
let currentAudio = null;
let isAudioMuted = false;
let lastPlayedFileKey = null;

const playAudio = (fileKey) => {
  lastPlayedFileKey = fileKey;
  if (isAudioMuted) return;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  currentAudio = new Audio(`/audio/${fileKey}.mp3`);
  currentAudio.play().catch(e => console.log('Audio play blocked:', e));
};

const stopAudio = () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
};

const PHASES = ["welcome", "wonder", "story", "simulate", "play", "reflect"];

const STATIC_QUESTIONS = [
  { id: "q1", prompt: "A basket has 2 red apples and 3 green apples. What is the ratio of red to green apples?", options: ["2 : 3", "3 : 2", "2 : 5"], correctAnswer: "2 : 3" },
  { id: "q2", prompt: "In a class, there are 12 boys and 8 girls. What is the ratio of boys to girls in simplest form?", options: ["3 : 2", "2 : 3", "12 : 8"], correctAnswer: "3 : 2" },
  { id: "q3", prompt: "Simplify the ratio: 15 : 20.", options: ["3 : 4", "4 : 5", "5 : 4"], correctAnswer: "3 : 4" },
  { id: "q4", prompt: "Which ratio is equivalent to 2 : 3?", options: ["4 : 6", "6 : 8", "3 : 2"], correctAnswer: "4 : 6" },
  { id: "q5", prompt: "Complete the equivalent ratio: 3 : 5 = 6 : ?", options: ["10", "8", "12"], correctAnswer: "10" },
  { id: "q6", prompt: "If a bag has 5 blue pens and 10 red pens, what is the ratio of blue pens to red pens in simplest form?", options: ["1 : 2", "2 : 1", "5 : 10"], correctAnswer: "1 : 2" },
  { id: "q7", prompt: "The ratio of cats to dogs is 4 : 5. If there are 20 dogs, how many cats are there?", options: ["16", "15", "25"], correctAnswer: "16" },
  { id: "q8", prompt: "Are 3 : 4 and 6 : 8 equivalent ratios?", options: ["Yes", "No", "Maybe"], correctAnswer: "Yes" },
  { id: "q9", prompt: "Riya has 2 red pens and 3 blue pens. Aman has 4 red pens and 5 blue pens. Who has a greater proportion of red pens?", options: ["Aman", "Riya", "They are equal"], correctAnswer: "Aman" },
  { id: "q10", prompt: "Write the ratio '3 to 7' using ratio notation.", options: ["3 : 7", "7 : 3", "3 / 10"], correctAnswer: "3 : 7" },
  { id: "q11", prompt: "In a fruit salad, the ratio of bananas to strawberries is 1 : 2. If you use 6 bananas, how many strawberries do you need?", options: ["12", "8", "10"], correctAnswer: "12" },
  { id: "q12", prompt: "Simplify the ratio: 18 : 24.", options: ["3 : 4", "2 : 3", "9 : 12"], correctAnswer: "3 : 4" },
  { id: "q13", prompt: "A recipe needs 3 cups of flour for every 2 cups of milk. What is the ratio of milk to flour?", options: ["2 : 3", "3 : 2", "3 : 5"], correctAnswer: "2 : 3" },
  { id: "q14", prompt: "Complete the equivalent ratio: 4 : 9 = 12 : ?", options: ["27", "18", "21"], correctAnswer: "27" },
  { id: "q15", prompt: "What is the simplest form of 10 : 30?", options: ["1 : 3", "3 : 1", "2 : 6"], correctAnswer: "1 : 3" },
  { id: "q16", prompt: "A box has 6 yellow toys and 9 green toys. What is the ratio of green toys to yellow toys in simplest form?", options: ["3 : 2", "2 : 3", "6 : 9"], correctAnswer: "3 : 2" },
  { id: "q17", prompt: "If the ratio of boys to girls is 1 : 1, what does that mean?", options: ["Equal boys and girls", "More boys", "More girls"], correctAnswer: "Equal boys and girls" },
  { id: "q18", prompt: "Compare ratios 1 : 2 and 2 : 5. Which ratio represents a larger proportion?", options: ["1 : 2", "2 : 5", "They are equal"], correctAnswer: "1 : 2" },
  { id: "q19", prompt: "A toy car factory produces 5 red cars for every 6 blue cars. What is the ratio of blue cars to red cars?", options: ["6 : 5", "5 : 6", "6 : 11"], correctAnswer: "6 : 5" },
  { id: "q20", prompt: "Complete the equivalent ratio: 5 : 6 = ? : 24", options: ["20", "15", "18"], correctAnswer: "20" }
];

export default function App() {
  useEffect(() => {
    // Preload heavy images
    const imagesToPreload = ["/story1.png", "/story2.png", "/story3.png"];
    imagesToPreload.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);
  const [phase, setPhase] = useState("welcome");
  const [muted, setMuted] = useState(false);
  const [playScore, setPlayScore] = useState({ correct: 0, total: 20, xp: 0 });

  const phaseIndex = PHASES.indexOf(phase);

  const handleNext = () => {
    if (phaseIndex < PHASES.length - 1) {
      setPhase(PHASES[phaseIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (phaseIndex > 0) {
      setPhase(PHASES[phaseIndex - 1]);
    }
  };

  const toggleMute = () => {
    isAudioMuted = !isAudioMuted;
    setMuted(isAudioMuted);
    if (isAudioMuted) {
      stopAudio();
    } else {
      if (lastPlayedFileKey) {
        if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
        currentAudio = new Audio(`/audio/${lastPlayedFileKey}.mp3`);
        currentAudio.play().catch(e=>console.log(e));
      }
    }
  };

  useEffect(() => { return () => stopAudio(); }, [phase]);

  return (
    <>
      <div className="floating-numbers">
         <div className="floating-number" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>{'🔴'}</div>
         <div className="floating-number" style={{ top: '30%', right: '20%', animationDelay: '2s' }}>{'🔵'}</div>
         <div className="floating-number" style={{ bottom: '20%', left: '30%', animationDelay: '4s' }}>{'🍭'}</div>
         <div className="floating-number" style={{ bottom: '40%', right: '10%', animationDelay: '6s' }}>{'⚖️'}</div>
      </div>
      <div className="app-container">
        {/* Audio Mute Button */}
        <button 
          onClick={toggleMute} 
          className="audio-toggle-btn"
          aria-label="Toggle audio mute"
        >
          {muted ? <VolumeX className="w-6 h-6 text-red-400" /> : <Volume2 className="w-6 h-6 text-white" />}
        </button>

        {/* Home Button */}
        {phase !== "welcome" && (
          <button className="home-btn" onClick={() => { stopAudio(); setPhase("welcome"); }}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {phase !== "welcome" && (
          <div className="journey-bar">
            {[
              { id: "wonder", label: "Wonder", icon: "🔍" },
              { id: "story", label: "Story", icon: "📖" },
              { id: "simulate", label: "Simulate", icon: "🧪" },
              { id: "play", label: "Practice", icon: "🎮" },
              { id: "reflect", label: "Reflect", icon: "📓" }
            ].map((step, idx) => {
              const isActive = phase === step.id;
              const isPast = PHASES.indexOf(phase) > PHASES.indexOf(step.id);
              return (
                <div key={step.id} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isPast ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isPast ? '✓' : step.icon}</div>
                    <div className="journey-step-label">{step.label}</div>
                  </div>
                  {idx < 4 && (
                    <div className={`journey-connector ${PHASES.indexOf(phase) > PHASES.indexOf(step.id) ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Main app content frame */}
        <AnimatePresence mode="wait">
          {phase === "welcome" && <WelcomeScreen onStart={handleNext} />}
          {phase === "wonder" && <WonderPhase onNext={handleNext} onBack={() => setPhase("welcome")} />}
          {phase === "story" && <StoryPhase onNext={handleNext} onBack={() => setPhase("wonder")} />}
          {phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} />}
          {phase === "play" && <PracticePhase onComplete={(results) => { setPlayScore(results); handleNext(); }} onBack={() => setPhase("simulate")} />}
          {phase === "reflect" && <ReflectPhase score={playScore} onRestart={() => setPhase("welcome")} onBack={() => setPhase("play")} />}
        </AnimatePresence>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                WELCOME SCREEN                              */
/* -------------------------------------------------------------------------- */
function WelcomeScreen({ onStart }) {
  const [learningStarted, setLearningStarted] = useState(false);
  return (
    <div className="intro-screen">
      <div className="intro-badge">✨ · Grade 6 Maths</div>
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Comparison Using Ratios</span>{' '}
        <span style={{ color: 'var(--text-primary)' }}>- Match & Scale!</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginTop: 8, fontFamily: 'var(--font-display)', fontWeight: 'bold' }}>
        Lesson: Learn to read, write, simplify, scale, and compare ratios
      </p>

      <div className="mascot-container">
        <div className="mascot" style={{ fontSize: '4.5rem' }}>🔴:🔵</div>
        <div className="speech-bubble">
          Let's discover how we compare quantities using ratios! 🔴🔵
        </div>
      </div>

      <p className="intro-desc">
        Jump into the <strong style={{ color: 'var(--gold)' }}>Ratio Sandbox</strong> and master comparing quantities!
      </p>

      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {[
            { icon: "🔍", label: "Wonder", desc: "A candy mystery" },
            { icon: "📖", label: "Story", desc: "Real-life ratios" },
            { icon: "🧪", label: "Simulate", desc: "Ratio Sandbox" },
            { icon: "🎮", label: "Practice", desc: "Quiz challenges" },
            { icon: "📓", label: "Reflect", desc: "Journal log" }
          ].map((p, i, arr) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < arr.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {!learningStarted ? (
        <button className="btn btn-primary btn-lg intro-start-btn" onClick={() => { stopAudio(); playAudio("welcome"); setLearningStarted(true); }}>
          Start Learning
        </button>
      ) : (
        <button className="btn btn-primary btn-lg intro-start-btn" style={{ marginTop: '20px' }} onClick={() => { stopAudio(); onStart(); }}>
          🚀 Begin Your Journey!
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                1. WONDER PHASE                             */
/* -------------------------------------------------------------------------- */
function WonderPhase({ onNext, onBack }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    playAudio("wonder_fixed");
    const t1 = setTimeout(() => setStage(1), 1000);
    const t2 = setTimeout(() => setStage(2), 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleDiscover = () => {
    stopAudio();
    setTimeout(() => onNext(), 500);
  };

  return (
    <div className="wonder-phase">
      <div className="wonder-particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="wonder-particle" style={{
            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`, animationDuration: `${8 + Math.random() * 12}s`,
            fontSize: `${1.2 + Math.random() * 1.5}rem`,
          }}>✨</span>
        ))}
      </div>
      <div className="wonder-content">
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`}>
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>
        <div className={`wonder-mascot ${stage >= 1 ? 'visible' : ''}`} style={{ marginBottom: '24px' }}>
          <div className="mascot thinking" style={{ fontSize: '4rem' }}>🔴</div>
        </div>
        
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`} style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
          <div className="wonder-emoji" style={{ fontSize: '3.5rem', marginBottom: '15px' }}>🍬🔴🔵❓</div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.8rem', lineHeight: '1.5', color: '#fff', textAlign: 'center' }}>
            If you have 8 red candies and 4 blue candies, the ratio is 8 : 4. That means there are 2 red candies for every 1 blue candy! Ratios show us how quantities compare. 🚀
          </h2>
        </div>
        
        <button className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`} onClick={handleDiscover} id="discover-btn" style={{ marginTop: '30px' }}>
          <span className="wonder-btn-sparkle">📖</span>
          Explore Ratio Stories →
        </button>
        <div style={{ marginTop: '30px' }}>
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                2. STORY PHASE                              */
/* -------------------------------------------------------------------------- */
function StoryPhase({ onNext, onBack }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "The Candy Bag",
      text: "A candy bag has 6 red candies and 3 blue candies. The ratio of red to blue is 6 : 3, which simplifies to 2 : 1! That means there are 2 red candies for every 1 blue candy.",
      audio: "story1",
      image: "/story1.png",
    },
    {
      title: "Baking Cupcakes",
      text: "A recipe needs 2 cups of flour for every 1 cup of sugar. The ratio of flour to sugar is 2 : 1. To make a larger batch, we scale it! Multiplying both by 3 gives 6 : 3.",
      audio: "story2",
      image: "/story2.png",
    },
    {
      title: "Classroom Ratios",
      text: "In a science club, there are 8 girls and 12 boys. The ratio of girls to boys is 8 : 12, which simplifies to 2 : 3. Remember, order matters: the ratio of boys to girls is 3 : 2!",
      audio: "story3",
      image: "/story3.png",
    }
  ];

  useEffect(() => {
    stopAudio();
    playAudio(steps[step].audio);
  }, [step]);

  return (
    <div className="story-phase w-full flex flex-col items-center">
      <div className="story-card shadow-2xl" style={{ width: "100%", maxWidth: "1000px", minHeight: "500px", background: "#1d1f3b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "24px", display: "flex", overflow: "hidden", flexDirection: "row" }}>
        
        {/* Left Side: Animated Image area */}
        <div style={{ flex: 1, position: "relative", background: "#090a15", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px", overflow: "hidden" }}>
          <motion.img 
            key={`img-${step}`}
            src={steps[step].image} 
            alt={steps[step].title} 
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }} 
          />
          {/* Animated sparkle particles over image */}
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div key={i}
              className="absolute rounded-full pointer-events-none"
              style={{
                width: 6 + Math.random() * 8, height: 6 + Math.random() * 8,
                left: `${10 + Math.random() * 80}%`, top: `${10 + Math.random() * 80}%`,
                background: ['#ffb703','#00f0ff','#a200ff','#ffffff'][i % 4],
                boxShadow: `0 0 12px 4px ${['#ffb703','#00f0ff','#a200ff','#ffffff'][i % 4]}`,
              }}
              animate={{ y: [0, -18, 0], opacity: [0.2, 1, 0.2], scale: [0.8, 1.4, 0.8] }}
              transition={{ duration: 2.5 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
            />
          ))}
          {/* Right gradient fade into card */}
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "80px", background: "linear-gradient(to left, #1d1f3b, transparent)", zIndex: 2 }} />
          {/* Bottom gradient */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "60px", background: "linear-gradient(to top, #090a15, transparent)", zIndex: 2 }} />
        </div>

        {/* Right Side: Content area */}
        <div style={{ flex: 1, padding: "40px", display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "left", zIndex: 10, fontSize: "1.5rem" }}>
          <motion.h2 
            key={`title-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-display font-black text-[#ffb703] mb-6 drop-shadow-md" style={{ fontSize: "3rem" }}
          >
            {steps[step].title}
          </motion.h2>

          <motion.p 
            key={`text-${step}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-white/90 font-medium" style={{ fontSize: "1.8rem", lineHeight: "1.6" }}
          >
            {steps[step].text}
          </motion.p>
        </div>

      </div>

      {/* Nav */}
      <div className="flex justify-between w-full max-w-6xl mt-8 px-4 items-center">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline text-lg">← Back</button>
        <div className="flex gap-2">
          {steps.map((_, i) => (
            <div key={i} className={`w-3 h-3 rounded-full transition-all ${i === step ? 'bg-[#ffb703] scale-125' : 'bg-white/20'}`} />
          ))}
        </div>
        <button 
          onClick={() => {
            stopAudio();
            if (step < steps.length - 1) setStep(step + 1);
            else onNext();
          }} 
          className="btn btn-primary text-lg"
        >
          {step < steps.length - 1 ? 'Next →' : 'To Sandbox →'}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               3. SIMULATE PHASE                            */
/* -------------------------------------------------------------------------- */
const STATIONS = [
  { id: 0, title: 'Fuel Comparator', icon: '🌌' },
  { id: 1, title: 'Recipe Kitchen', icon: '🧁' },
  { id: 2, title: 'Ratio Scaling Machine', icon: '🔴' },
];
function SimulatePhase({ onNext, onBack }) {
  const [station, setStation] = useState(0);
  const nextStation = () => { if (station < 2) setStation(s => s + 1); else onNext(); };

  return (
    <div className="simulate-phase w-full flex flex-col items-center">
      <div className="simulate-header w-full max-w-4xl text-center" style={{ marginBottom: '32px' }}>
        <h3 className="simulate-label flex items-center justify-center gap-3" style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
          🧪 Ratio Sandbox
          <button onClick={() => playAudio("simulate")} className="btn btn-sm btn-outline" style={{ padding: '8px', border: 'none' }}>🔊</button>
        </h3>
      </div>

      <div className="progress-dots" style={{ marginBottom: '32px' }}>
        {STATIONS.map((s, i) => (
          <div key={i} className="simulate-dot-wrapper">
            <div className={`progress-dot ${i === station ? 'active' : i < station ? 'completed' : ''}`} style={{ width: '16px', height: '16px', marginBottom: '8px' }} />
            <span className="simulate-dot-label" style={{ fontSize: '1.5rem' }}>{s.icon}</span>
          </div>
        ))}
      </div>

      <div className="w-full max-w-4xl mt-6" style={{ minHeight: '550px' }}>
        {station === 0 && <GalacticFuelMixer onComplete={nextStation} playAudio={playAudio} />}
        {station === 1 && <HawkerCentreRush onComplete={nextStation} playAudio={playAudio} />}
        {station === 2 && <TimeJumpAdventure onComplete={nextStation} playAudio={playAudio} />}
      </div>

      <div className="sim-nav w-full max-w-4xl" style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>← Back</button>
        <div style={{ display: 'flex', gap: '16px' }}>
          {station < 2 && (
            <button onClick={() => { stopAudio(); nextStation(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>Skip Simulation →</button>
          )}
          <button onClick={() => { stopAudio(); onNext(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>Skip Phase ⏭</button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                4. PLAY PHASE                               */
/* -------------------------------------------------------------------------- */
function PracticePhase({ onComplete, onBack }) {
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null); // null | { correct: bool, selectedOpt }
  
  const QUIZ = STATIC_QUESTIONS.map(q => ({
    type: "mcq",
    q: q.prompt,
    audio: q.id,
    opts: q.options,
    ans: q.correctAnswer,
    explanation: q.explanation || null
  }));

  useEffect(() => {
    stopAudio();
    if (qIndex === 0) {
      playAudio("practice_intro");
      setTimeout(() => playAudio(QUIZ[qIndex].audio), 4000);
    } else {
      playAudio(QUIZ[qIndex].audio);
    }
  }, [qIndex]);

  const handleAns = (val) => {
    if (feedback) return; // prevent double-clicking
    const isCorrect = val === QUIZ[qIndex].ans;
    if (isCorrect) {
      playAudio("correct");
      setScore(s => s + 1);
    } else {
      playAudio("wrong");
    }
    setFeedback({ correct: isCorrect, selected: val });
  };

  const handleNext = () => {
    setFeedback(null);
    if (qIndex < QUIZ.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      stopAudio();
      // score state is already updated from setScore in handleAns
      setScore(finalScore => {
        onComplete({ correct: finalScore, total: QUIZ.length, xp: finalScore * 10 });
        return finalScore;
      });
    }
  };

  return (
    <div className="practice-phase w-full flex flex-col items-center justify-center" style={{ minHeight: "100vh", paddingTop: "80px", paddingBottom: "40px" }}>
      <div className="glass-card w-full max-w-4xl mt-6 p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden" style={{ minHeight: "500px", justifyContent: "center" }}>
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb703] opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#06D6A0] opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <h2 style={{ fontSize: '2.5rem', color: 'var(--gold)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', zIndex: 10 }}>
          <span>🎮</span> Quiz Time! ({qIndex + 1}/{QUIZ.length})
        </h2>
        <h3 style={{ fontSize: '2.2rem', marginBottom: '30px', color: '#fff', maxWidth: '800px', lineHeight: '1.4', zIndex: 10 }}>
          {QUIZ[qIndex].q}
        </h3>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center', zIndex: 10, marginTop: '30px', width: '100%' }}>
          {QUIZ[qIndex].opts.map(opt => (
            <button
              key={opt}
              className="btn btn-primary"
              style={{
                fontSize: '1.8rem', padding: '20px 40px', minWidth: '180px',
                opacity: feedback ? (opt === QUIZ[qIndex].ans ? 1 : opt === feedback.selected ? 0.5 : 0.4) : 1,
                background: feedback
                  ? opt === QUIZ[qIndex].ans
                    ? 'rgba(6,214,160,0.5)'
                    : opt === feedback.selected
                    ? 'rgba(239,83,80,0.5)'
                    : undefined
                  : undefined,
                border: feedback
                  ? opt === QUIZ[qIndex].ans
                    ? '2px solid #06D6A0'
                    : opt === feedback.selected
                    ? '2px solid #ef5350'
                    : undefined
                  : undefined,
                cursor: feedback ? 'default' : 'pointer',
                pointerEvents: feedback ? 'none' : 'auto',
                transition: 'all 0.3s ease'
              }}
              onClick={() => handleAns(opt)}
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Feedback Dialog */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="absolute inset-0 flex items-end justify-center z-20 pb-8 px-8"
            >
              <div
                className="w-full max-w-2xl rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-4"
                style={{
                  background: 'rgba(20, 14, 60, 0.97)',
                  border: feedback.correct
                    ? '2px solid var(--gold)'
                    : '2px solid var(--red)',
                  backdropFilter: 'blur(16px)',
                  boxShadow: feedback.correct
                    ? '0 0 30px rgba(255,193,7,0.25), 0 8px 32px rgba(0,0,0,0.5)'
                    : '0 0 30px rgba(239,83,80,0.25), 0 8px 32px rgba(0,0,0,0.5)'
                }}
              >
                <div style={{ fontSize: '2.8rem' }}>{feedback.correct ? '🎉' : '😬'}</div>
                <p style={{
                  fontSize: '1.8rem', fontWeight: 'bold', textAlign: 'center', margin: 0,
                  color: feedback.correct ? 'var(--gold)' : 'var(--red-light)',
                  fontFamily: 'var(--font-display)'
                }}>
                  {feedback.correct ? 'Correct! Well done!' : `Oops! The answer is: ${QUIZ[qIndex].ans}`}
                </p>
                {!feedback.correct && QUIZ[qIndex].explanation && (
                  <p style={{
                    fontSize: '1.3rem', color: 'var(--text-secondary)',
                    textAlign: 'center', margin: 0, lineHeight: '1.5'
                  }}>
                    {QUIZ[qIndex].explanation}
                  </p>
                )}
                <button
                  onClick={handleNext}
                  className="btn btn-primary"
                  style={{
                    marginTop: '8px', fontSize: '1.5rem', padding: '14px 40px',
                    fontWeight: 'bold'
                  }}
                >
                  {qIndex < QUIZ.length - 1 ? 'Next Question →' : 'See Results 🏆'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="w-full max-w-4xl mt-8">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>← Back</button>
      </div>
    </div>
  );
}


/* -------------------------------------------------------------------------- */
/*                                5. REFLECT PHASE                            */
/* -------------------------------------------------------------------------- */
function ReflectPhase({ score, onRestart, onBack }) {
  useEffect(() => {
    stopAudio();
    playAudio("reflect");
  }, []);

  return (
    <div className="reflect-phase w-full flex flex-col items-center">
      <div className="glass-card w-full max-w-3xl p-10 flex flex-col items-center text-center">
        <h2 className="text-[#06D6A0] font-black mb-4" style={{ fontSize: "5rem" }}>Great Job! 🏆</h2>
        <p className="text-xl text-white/80 mb-8">You scored {score.correct} out of {score.total}!</p>
        <div className="text-8xl mb-8 animate-bounce">📓</div>
        <p className="text-lg text-white/70 mb-8">What did you learn about Comparison Using Ratios today? Write it in your journal!</p>
        
        <div className="flex gap-4">
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline">← Back</button>
          <button onClick={() => { stopAudio(); onRestart(); }} className="btn btn-primary">Play Again 🔄</button>
        </div>
      </div>
    </div>
  );
}

