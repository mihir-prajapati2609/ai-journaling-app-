"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface BookOpenSequenceProps {
  isActive: boolean;
  onComplete: () => void;
}

/**
 * Multi-stage animation:
 * 1. Book approaches (scale up + come forward)
 * 2. Cover opens (rotateY reveal)
 * 3. Pages flutter/turn
 * 4. Camera zooms into the pages
 * 5. Fade to white → transition to auth
 */
export function BookOpenSequence({ isActive, onComplete }: BookOpenSequenceProps) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!isActive) return;

    // Stage progression timings
    const timers = [
      setTimeout(() => setStage(1), 100),    // Start approaching
      setTimeout(() => setStage(2), 1200),   // Open cover
      setTimeout(() => setStage(3), 2400),   // Pages flutter
      setTimeout(() => setStage(4), 3600),   // Zoom in
      setTimeout(() => setStage(5), 4800),   // Fade out → complete
      setTimeout(() => onComplete(), 5600),  // Navigation
    ];

    return () => timers.forEach(clearTimeout);
  }, [isActive, onComplete]);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center"
        initial={{ background: "transparent" }}
        animate={{
          background:
            stage >= 4
              ? "var(--bg-paper)"
              : "transparent",
        }}
        transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Overlay darkening */}
        <motion.div
          className="absolute inset-0 bg-black/0"
          animate={{
            backgroundColor:
              stage >= 1 && stage < 4
                ? "rgba(0,0,0,0.4)"
                : stage >= 4
                  ? "rgba(0,0,0,0)"
                  : "rgba(0,0,0,0)",
          }}
          transition={{ duration: 0.8 }}
        />

        {/* The approaching & opening book */}
        {stage < 5 && (
          <motion.div
            className="relative z-10"
            style={{ perspective: "1200px" }}
            animate={{
              scale: stage === 0 ? 1 : stage === 1 ? 1.4 : stage === 2 ? 1.6 : stage === 3 ? 2 : 4,
              y: stage >= 3 ? -20 : 0,
            }}
            transition={{ duration: 1.0, ease: [0.4, 0, 0.2, 1] }}
          >
            <div
              className="relative w-[240px] h-[340px]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Book cover — opens like a real book cover */}
              <motion.div
                className="absolute inset-0 rounded-r-lg rounded-l-sm origin-left"
                style={{
                  background:
                    "linear-gradient(145deg, #5C3A1E 0%, #3E2412 40%, #2A1808 100%)",
                  transformStyle: "preserve-3d",
                  backfaceVisibility: "hidden",
                  zIndex: 2,
                }}
                animate={{
                  rotateY: stage >= 2 ? -160 : 0,
                }}
                transition={{
                  duration: 1.2,
                  ease: [0.4, 0, 0.2, 1],
                }}
              >
                {/* Cover face content */}
                <div className="absolute inset-4 flex flex-col items-center justify-center border rounded-sm"
                  style={{ borderColor: "rgba(197, 165, 90, 0.4)" }}
                >
                  <div className="w-16 h-px mb-6" style={{ background: "linear-gradient(90deg, transparent, rgba(197, 165, 90, 0.6), transparent)" }} />
                  <h2
                    className="text-xl tracking-widest text-center"
                    style={{
                      color: "rgba(212, 186, 130, 0.9)",
                      fontFamily: "var(--font-serif)",
                      textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                    }}
                  >
                    SOUL<br />BOOK
                  </h2>
                  <div className="w-16 h-px mt-6" style={{ background: "linear-gradient(90deg, transparent, rgba(197, 165, 90, 0.6), transparent)" }} />
                </div>

                {/* Spine */}
                <div className="absolute left-0 top-0 bottom-0 w-4"
                  style={{
                    background: "linear-gradient(90deg, rgba(0,0,0,0.3) 0%, rgba(92, 58, 30, 0.8) 50%, rgba(0,0,0,0.15) 100%)",
                  }}
                />
              </motion.div>

              {/* Revealed pages underneath */}
              <div
                className="absolute inset-0 rounded-r-lg rounded-l-sm overflow-hidden"
                style={{
                  background: "var(--gradient-page)",
                  zIndex: 1,
                }}
              >
                {/* Page lines - resembling written text */}
                <div className="absolute inset-6 flex flex-col gap-3 pt-8">
                  {Array.from({ length: 14 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="h-[2px] rounded-full"
                      style={{
                        background: "var(--border-light)",
                        width: `${60 + Math.random() * 35}%`,
                      }}
                      initial={{ opacity: 0, scaleX: 0 }}
                      animate={{
                        opacity: stage >= 2 ? 0.6 : 0,
                        scaleX: stage >= 2 ? 1 : 0,
                      }}
                      transition={{
                        delay: 0.8 + i * 0.08,
                        duration: 0.4,
                        ease: "easeOut",
                      }}
                    />
                  ))}
                </div>

                {/* Page flutter effect - stacked pages turning */}
                {stage >= 3 &&
                  Array.from({ length: 4 }).map((_, i) => (
                    <motion.div
                      key={`page-${i}`}
                      className="absolute inset-0 origin-left rounded-r-lg"
                      style={{
                        background: `linear-gradient(90deg, #F5F0E8 ${i * 2}%, #FFFDF7 50%, #FAF5EB 100%)`,
                        zIndex: 10 + i,
                        boxShadow: "-2px 0 5px rgba(0,0,0,0.05)",
                      }}
                      initial={{ rotateY: 0 }}
                      animate={{ rotateY: -170 - i * 5 }}
                      transition={{
                        delay: i * 0.15,
                        duration: 0.8,
                        ease: [0.4, 0, 0.2, 1],
                      }}
                    />
                  ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Final fade to the auth page */}
        <motion.div
          className="absolute inset-0 z-20 pointer-events-none"
          style={{ background: "var(--bg-paper)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: stage >= 5 ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />

        {/* Subtle text that appears during the zoom */}
        {stage >= 3 && stage < 5 && (
          <motion.p
            className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 text-center font-serif text-lg tracking-wider"
            style={{ color: "var(--text-muted)" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 0.7, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            Your story begins here...
          </motion.p>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
