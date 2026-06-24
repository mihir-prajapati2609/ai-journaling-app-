"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wind } from "lucide-react";

interface BreathingExerciseProps {
  isOpen: boolean;
  onClose: () => void;
}

type Phase = "idle" | "inhale" | "hold" | "exhale";

export function BreathingExercise({ isOpen, onClose }: BreathingExerciseProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [cycles, setCycles] = useState(0);

  // Constants for 4-7-8 breathing method
  const INHALE_MS = 4000;
  const HOLD_MS = 7000;
  const EXHALE_MS = 8000;

  const runCycle = useCallback(() => {
    // 1. Inhale
    setPhase("inhale");
    
    // 2. Hold
    const holdTimer = setTimeout(() => {
      setPhase("hold");
    }, INHALE_MS);

    // 3. Exhale
    const exhaleTimer = setTimeout(() => {
      setPhase("exhale");
    }, INHALE_MS + HOLD_MS);

    // 4. End cycle
    const endTimer = setTimeout(() => {
      setCycles((c) => c + 1);
      // Automatically restart cycle unless closed
      runCycle();
    }, INHALE_MS + HOLD_MS + EXHALE_MS);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(exhaleTimer);
      clearTimeout(endTimer);
    };
  }, []);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    
    if (phase !== "idle") {
      // If we somehow change phase while running, the runCycle function itself manages timeouts internally recursively.
      // Actually, we should trigger runCycle once when state shifts from idle to starting.
    }
    
    return () => {
      if (cleanup) cleanup();
    };
  }, [phase, runCycle]);

  // A better way to manage the cycle
  useEffect(() => {
    if (phase === "idle" || !isOpen) return;

    let holdTimer: NodeJS.Timeout;
    let exhaleTimer: NodeJS.Timeout;
    let endTimer: NodeJS.Timeout;

    if (phase === "inhale") {
      holdTimer = setTimeout(() => setPhase("hold"), INHALE_MS);
    } else if (phase === "hold") {
      exhaleTimer = setTimeout(() => setPhase("exhale"), HOLD_MS);
    } else if (phase === "exhale") {
      endTimer = setTimeout(() => {
        setCycles(c => c + 1);
        setPhase("inhale");
      }, EXHALE_MS);
    }

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(exhaleTimer);
      clearTimeout(endTimer);
    };
  }, [phase, isOpen]);

  // Reset state when closing
  useEffect(() => {
    if (!isOpen) {
      setPhase("idle");
      setCycles(0);
    }
  }, [isOpen]);

  const handleStart = () => {
    setPhase("inhale");
  };

  const getOrbSize = () => {
    switch (phase) {
      case "idle": return 1;
      case "inhale": return 2.5; // Expands over 4s
      case "hold": return 2.6; // Slight pulse/hold
      case "exhale": return 1; // Contracts over 8s
      default: return 1;
    }
  };

  const getTransitionDuration = () => {
    switch (phase) {
      case "inhale": return INHALE_MS / 1000;
      case "hold": return HOLD_MS / 1000;
      case "exhale": return EXHALE_MS / 1000;
      default: return 1;
    }
  };

  const getPhaseText = () => {
    switch (phase) {
      case "idle": return "Ready to reset your nervous system?";
      case "inhale": return "Breathe in deeply...";
      case "hold": return "Hold it gently...";
      case "exhale": return "Exhale slowly...";
      default: return "";
    }
  };

  const getFeedbackMessage = () => {
    if (cycles === 0) return "Let's begin the journey.";
    if (cycles === 1) return "You're doing great. Feel the tension leaving.";
    if (cycles === 2) return "Your heart rate is slowing down.";
    if (cycles >= 3) return "Your nervous system is resetting.";
    return "";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Deep immersive background */}
          <div className="absolute inset-0" style={{ background: "var(--bg-primary)" }} />
          
          <motion.div 
            className="absolute inset-0 opacity-50"
            style={{
              background: "radial-gradient(circle at center, var(--accent-glow) 0%, transparent 70%)"
            }}
            animate={{
              opacity: phase === "inhale" ? 0.8 : phase === "hold" ? 0.6 : 0.2,
              scale: phase === "inhale" ? 1.5 : phase === "hold" ? 1.6 : 1,
            }}
            transition={{
              duration: getTransitionDuration(),
              ease: "easeInOut"
            }}
          />

          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-10 p-3 rounded-full hover:bg-black/10 transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            <X className="w-6 h-6" />
          </button>

          <div className="relative z-10 flex flex-col items-center justify-center w-full h-full max-w-md px-6 text-center">
            
            {/* The Breathing Orb */}
            <div className="relative w-48 h-48 flex items-center justify-center mb-16 mt-8">
              <motion.div
                className="absolute w-24 h-24 rounded-full border border-opacity-50"
                style={{ 
                  borderColor: "var(--accent)", 
                  background: "var(--accent-glow)",
                  boxShadow: "0 0 40px var(--accent-glow)"
                }}
                animate={{
                  scale: getOrbSize(),
                  opacity: phase === "exhale" ? 0.3 : 1,
                }}
                transition={{
                  duration: getTransitionDuration(),
                  ease: "easeInOut"
                }}
              />
              
              {/* Inner core */}
              <motion.div
                className="absolute w-12 h-12 rounded-full"
                style={{ background: "var(--accent)", boxShadow: "0 0 20px var(--accent)" }}
                animate={{
                  scale: phase === "idle" ? 1 : phase === "inhale" ? 1.5 : phase === "hold" ? 1.6 : 1,
                  opacity: phase === "exhale" ? 0.6 : 1,
                }}
                transition={{
                  duration: getTransitionDuration(),
                  ease: "easeInOut"
                }}
              />
            </div>

            {/* Instruction Text */}
            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="min-h-[80px]"
              >
                <h2 
                  className="text-3xl font-serif font-light mb-3"
                  style={{ color: "var(--text-primary)" }}
                >
                  {getPhaseText()}
                </h2>
                
                {phase !== "idle" && (
                  <p 
                    className="text-sm uppercase tracking-widest"
                    style={{ color: "var(--accent)" }}
                  >
                    {phase === "inhale" && "4 Seconds"}
                    {phase === "hold" && "7 Seconds"}
                    {phase === "exhale" && "8 Seconds"}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Gamified Feedback & Controls */}
            <div className="mt-12 min-h-[60px] flex flex-col items-center">
              {phase === "idle" ? (
                <button
                  onClick={handleStart}
                  className="flex items-center gap-3 px-8 py-4 rounded-full transition-all hover:scale-105 active:scale-95"
                  style={{ 
                    background: "var(--text-primary)", 
                    color: "var(--bg-primary)",
                    boxShadow: "var(--shadow-lg)"
                  }}
                >
                  <Wind className="w-5 h-5" />
                  <span className="font-medium tracking-wide">Start Journey</span>
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <p className="text-xs uppercase tracking-[0.2em] mb-2" style={{ color: "var(--text-muted)" }}>
                    Cycles Completed: {cycles}
                  </p>
                  <p className="text-sm font-serif italic" style={{ color: "var(--text-secondary)" }}>
                    {getFeedbackMessage()}
                  </p>
                </motion.div>
              )}
            </div>
            
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
