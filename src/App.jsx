import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TimeJumpAdventure from './components/TimeJumpAdventure';
import HawkerCentreRush from './components/HawkerCentreRush';
import TimeDetective from './components/TimeDetective';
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
  { id: "q1", prompt: "A movie starts at 4:00 PM and lasts 2 hours. When does it end?", options: ["5:00 PM", "6:00 PM", "4:20 PM"], correctAnswer: "6:00 PM" },
  { id: "q2", prompt: "You order a pizza at 6:15 PM. It arrives at 6:45 PM. What is the elapsed time?", options: ["15 mins", "30 mins", "45 mins"], correctAnswer: "30 mins" },
  { id: "q3", prompt: "A race ends at 10:20 AM. It took 50 minutes. When did it start?", options: ["9:30 AM", "11:10 AM", "9:50 AM"], correctAnswer: "9:30 AM" },
  { id: "q4", prompt: "School starts at 8:00 AM. The lesson lasts 45 minutes. When does it end?", options: ["8:30 AM", "8:45 AM", "9:00 AM"], correctAnswer: "8:45 AM" },
  { id: "q5", prompt: "Start = 2:15 PM. Elapsed = 40 minutes. End time?", options: ["2:55 PM", "3:05 PM", "2:45 PM"], correctAnswer: "2:55 PM" },
  { id: "q6", prompt: "End = 5:20 PM. Elapsed = 35 minutes. Start time?", options: ["4:45 PM", "5:00 PM", "4:35 PM"], correctAnswer: "4:45 PM" },
  { id: "q7", prompt: "Start = 10:10 AM. End = 11:25 AM. Elapsed time?", options: ["1 hr 15 min", "1 hr", "45 min"], correctAnswer: "1 hr 15 min" },
  { id: "q8", prompt: "4:45 PM + 30 mins = ?", options: ["5:15 PM", "5:05 PM", "4:75 PM"], correctAnswer: "5:15 PM" },
  { id: "q9", prompt: "A bus leaves at 7:00 AM and arrives at 8:30 AM. How long was the trip?", options: ["1 hour", "1.5 hours", "2 hours"], correctAnswer: "1.5 hours" },
  { id: "q10", prompt: "You slept at 9:00 PM and woke at 7:00 AM. How long did you sleep?", options: ["8 hours", "9 hours", "10 hours"], correctAnswer: "10 hours" },
  { id: "q11", prompt: "Cooking started at 3:00 PM and finished at 3:45 PM. What is the elapsed time?", options: ["30 mins", "45 mins", "1 hour"], correctAnswer: "45 mins" },
  { id: "q12", prompt: "A birthday party starts at 1:00 PM and lasts 3 hours. When does it end?", options: ["3:00 PM", "4:00 PM", "5:00 PM"], correctAnswer: "4:00 PM" },
  { id: "q13", prompt: "The dentist appointment ended at 11:15 AM. It lasted 30 minutes. When did it start?", options: ["10:30 AM", "10:45 AM", "11:00 AM"], correctAnswer: "10:45 AM" },
  { id: "q14", prompt: "Soccer practice runs from 4:30 PM to 6:00 PM. How long is practice?", options: ["1 hour", "1 hr 30 min", "2 hours"], correctAnswer: "1 hr 30 min" },
  { id: "q15", prompt: "Start = 9:50 AM. Elapsed = 25 minutes. End time?", options: ["10:05 AM", "10:15 AM", "10:25 AM"], correctAnswer: "10:15 AM" },
  { id: "q16", prompt: "End = 2:40 PM. Elapsed = 1 hour. Start time?", options: ["1:00 PM", "1:40 PM", "3:40 PM"], correctAnswer: "1:40 PM" },
  { id: "q17", prompt: "A train departs at 6:20 AM and arrives at 9:50 AM. How long is the journey?", options: ["2 hr 30 min", "3 hours", "3 hr 30 min"], correctAnswer: "3 hr 30 min" },
  { id: "q18", prompt: "Library opens at 10:00 AM and closes at 6:00 PM. How many hours is it open?", options: ["6 hours", "7 hours", "8 hours"], correctAnswer: "8 hours" },
  { id: "q19", prompt: "Start = 12:00 PM (noon). End = 12:45 PM. Elapsed time?", options: ["15 mins", "30 mins", "45 mins"], correctAnswer: "45 mins" },
  { id: "q20", prompt: "A TV show starts at 7:30 PM and lasts 1 hour 30 minutes. When does it end?", options: ["8:30 PM", "9:00 PM", "9:30 PM"], correctAnswer: "9:00 PM" }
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
         <div className="floating-number" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>{'⏰'}</div>
         <div className="floating-number" style={{ top: '30%', right: '20%', animationDelay: '2s' }}>{'⏱️'}</div>
         <div className="floating-number" style={{ bottom: '20%', left: '30%', animationDelay: '4s' }}>{'🕐'}</div>
         <div className="floating-number" style={{ bottom: '40%', right: '10%', animationDelay: '6s' }}>{'⌚'}</div>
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
      <div className="intro-badge">✨ · Grade 1 Maths</div>
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Elapsed Time</span>{' '}
        <span style={{ color: 'var(--text-primary)' }}>- The Waiting Game</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: 4, fontFamily: 'var(--font-display)' }}>
        Lesson: Calculate Start Time, Elapsed Time, and End Time
      </p>

      <div className="mascot-container">
        <div className="mascot">⏱️</div>
        <div className="speech-bubble">
          Let's discover how time passes! ⏰
        </div>
      </div>

      <p className="intro-desc">
        Jump into the <strong style={{ color: 'var(--gold)' }}>Time Machine</strong> and master every time problem!
      </p>

      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {[
            { icon: "🔍", label: "Wonder", desc: "A pizza mystery" },
            { icon: "📖", label: "Story", desc: "Real-life time" },
            { icon: "🧪", label: "Simulate", desc: "Time Sandbox" },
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
    // The user requested: "enter hote hi us page ki voice sunai deni chaiye"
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
          <div className="mascot thinking">⏱️</div>
        </div>
        
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`} style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
          <div className="wonder-emoji" style={{ fontSize: '3.5rem', marginBottom: '15px' }}>🍕⏰❓</div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.8rem', lineHeight: '1.5', color: '#fff', textAlign: 'center' }}>
            You order a pizza at 6:00 PM and it arrives at 6:30 PM. You waited 30 minutes! Where did those 30 minutes go? That's called Elapsed Time! 🚀
          </h2>
        </div>
        
        <button className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`} onClick={handleDiscover} id="discover-btn" style={{ marginTop: '30px' }}>
          <span className="wonder-btn-sparkle">📖</span>
          Explore Time Stories →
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
      title: "Pizza Delivery",
      text: "You order a delicious pizza at 6:15 PM. It finally arrives at 6:45 PM. The elapsed time you spent waiting is 30 minutes!",
      audio: "story1",
      image: "/story1.png",
    },
    {
      title: "Movie Time",
      text: "The epic sci-fi movie starts at 4:00 PM and lasts for 2 hours. That means the movie ends at 6:00 PM. Elapsed time = 2 hours!",
      audio: "story2",
      image: "/story2.png",
    },
    {
      title: "The Big Race",
      text: "The race starts at 9:30 AM and the runner crosses the finish line at 10:20 AM. The elapsed time is 50 minutes!",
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
        
        {/* Left Side: Image area */}
        <div style={{ flex: 1, position: "relative", background: "#090a15", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <img src={steps[step].image} alt={steps[step].title} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "80px", background: "linear-gradient(to left, #1d1f3b, transparent)" }} />
          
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
  { id: 0, title: 'Time Machine', icon: '⏰' },
  { id: 1, title: 'Busy Restaurant', icon: '🍔' },
  { id: 2, title: 'Time Portal', icon: '🌀' },
];
function SimulatePhase({ onNext, onBack }) {
  const [station, setStation] = useState(0);
  const nextStation = () => { if (station < 2) setStation(s => s + 1); else onNext(); };

  return (
    <div className="simulate-phase w-full flex flex-col items-center">
      <div className="simulate-header w-full max-w-4xl text-center" style={{ marginBottom: '32px' }}>
        <h3 className="simulate-label flex items-center justify-center gap-3" style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
          🧪 Time Sandbox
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
        {station === 0 && <TimeJumpAdventure onComplete={nextStation} playAudio={playAudio} />}
        {station === 1 && <HawkerCentreRush onComplete={nextStation} playAudio={playAudio} />}
        {station === 2 && <TimeDetective onComplete={nextStation} playAudio={playAudio} />}
      </div>

      <div className="sim-nav w-full max-w-4xl" style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>← Back</button>
        <button onClick={() => { stopAudio(); onNext(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>Skip Phase →</button>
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
  
    const QUIZ = STATIC_QUESTIONS.map(q => ({
    type: "mcq",
    q: q.prompt,
    audio: q.id,
    opts: q.options,
    ans: q.correctAnswer
  }));

  useEffect(() => {
    stopAudio();
    if (qIndex === 0) {
      playAudio("practice_intro");
      setTimeout(() => playAudio(QUIZ[qIndex].audio), 4000); // give intro time to play
    } else {
      playAudio(QUIZ[qIndex].audio);
    }
  }, [qIndex]);

  const handleAns = (val) => {
    if (val === QUIZ[qIndex].ans) {
      playAudio("correct");
      setScore(s => s + 1);
    } else {
      playAudio("wrong");
    }
    
    setTimeout(() => {
      if (qIndex < QUIZ.length - 1) {
        setQIndex(qIndex + 1);
      } else {
        stopAudio();
        onComplete({ correct: score + (val === QUIZ[qIndex].ans ? 1 : 0), total: QUIZ.length, xp: (score + (val === QUIZ[qIndex].ans ? 1 : 0)) * 10 });
      }
    }, 1500); // Increased wait time so user can hear the correct/wrong sound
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
        {QUIZ[qIndex].label && (
          <div style={{ fontSize: '3rem', fontWeight: 'bold', margin: '20px 0', background: 'rgba(0,0,0,0.3)', padding: '15px 40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', zIndex: 10 }}>
            {QUIZ[qIndex].label}
          </div>
        )}
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center', zIndex: 10, marginTop: '30px', width: '100%' }}>
          {QUIZ[qIndex].opts.map(opt => (
            <button key={opt} className="btn btn-primary" style={{ fontSize: '1.8rem', padding: '20px 40px', minWidth: '180px' }} onClick={() => handleAns(opt)}>
              {opt}
            </button>
          ))}
        </div>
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
        <p className="text-lg text-white/70 mb-8">What did you learn about Elapsed Time today? Write it in your journal!</p>
        
        <div className="flex gap-4">
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline">← Back</button>
          <button onClick={() => { stopAudio(); onRestart(); }} className="btn btn-primary">Play Again 🔄</button>
        </div>
      </div>
    </div>
  );
}
