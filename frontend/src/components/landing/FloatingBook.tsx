"use client";

import { motion } from "framer-motion";

interface FloatingBookProps {
  onClick: () => void;
  isAnimating: boolean;
}

export function FloatingBook({ onClick, isAnimating }: FloatingBookProps) {
  return (
    <motion.div
      className="relative cursor-pointer select-none"
      onClick={!isAnimating ? onClick : undefined}
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1], delay: 0.3 }}
    >
      {/* Glow underneath the book */}
      <motion.div
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[220px] h-[30px] rounded-[50%]"
        style={{
          background: "var(--accent-glow)",
          filter: "blur(20px)",
        }}
        animate={{
          opacity: [0.3, 0.6, 0.3],
          scaleX: [0.9, 1.1, 0.9],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Book container with 3D perspective */}
      <motion.div
        className="relative"
        style={{ perspective: "1000px" }}
        animate={
          !isAnimating
            ? {
                y: [0, -8, -4, -10, 0],
                rotateX: [2, 3, 1, 2, 2],
                rotateY: [-1, 1, -2, 0, -1],
              }
            : {}
        }
        transition={
          !isAnimating
            ? {
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : {}
        }
      >
        {/* Book body */}
        <div
          className="relative w-[200px] h-[280px] md:w-[240px] md:h-[340px]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Book cover - front */}
          <div
            className="absolute inset-0 rounded-r-lg rounded-l-sm overflow-hidden"
            style={{
              background: "linear-gradient(145deg, #5C3A1E 0%, #3E2412 40%, #2A1808 100%)",
              boxShadow: "var(--shadow-book)",
              transformStyle: "preserve-3d",
              transform: "translateZ(12px)",
            }}
          >
            {/* Leather grain texture overlay */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `
                  radial-gradient(ellipse at 20% 50%, rgba(255,255,255,0.08) 0%, transparent 50%),
                  repeating-linear-gradient(
                    45deg,
                    transparent,
                    transparent 2px,
                    rgba(0,0,0,0.03) 2px,
                    rgba(0,0,0,0.03) 4px
                  )
                `,
              }}
            />

            {/* Gold embossed border */}
            <div
              className="absolute inset-3 md:inset-4 rounded-sm border"
              style={{
                borderColor: "rgba(197, 165, 90, 0.4)",
                boxShadow: "inset 0 0 20px rgba(197, 165, 90, 0.05)",
              }}
            >
              {/* Corner ornaments */}
              {[
                "top-0 left-0",
                "top-0 right-0 rotate-90",
                "bottom-0 right-0 rotate-180",
                "bottom-0 left-0 -rotate-90",
              ].map((pos, i) => (
                <div
                  key={i}
                  className={`absolute ${pos} w-5 h-5 md:w-6 md:h-6`}
                  style={{
                    borderTop: "2px solid rgba(197, 165, 90, 0.5)",
                    borderLeft: "2px solid rgba(197, 165, 90, 0.5)",
                  }}
                />
              ))}

              {/* Title area */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-4 md:px-6">
                {/* Decorative top line */}
                <div
                  className="w-12 md:w-16 h-px mb-4 md:mb-6"
                  style={{
                    background: "linear-gradient(90deg, transparent, rgba(197, 165, 90, 0.6), transparent)",
                  }}
                />

                {/* Title */}
                <h2
                  className="text-center font-serif text-lg md:text-xl tracking-widest"
                  style={{
                    color: "rgba(212, 186, 130, 0.9)",
                    textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                    fontFamily: "var(--font-serif)",
                    fontWeight: 400,
                    letterSpacing: "0.15em",
                  }}
                >
                  SOUL
                  <br />
                  BOOK
                </h2>

                {/* Subtitle */}
                <p
                  className="text-center text-[8px] md:text-[10px] mt-2 md:mt-3 tracking-[0.2em] uppercase"
                  style={{
                    color: "rgba(197, 165, 90, 0.5)",
                    fontFamily: "var(--font-serif)",
                  }}
                >
                  Your Sanctuary
                </p>

                {/* Decorative bottom line */}
                <div
                  className="w-12 md:w-16 h-px mt-4 md:mt-6"
                  style={{
                    background: "linear-gradient(90deg, transparent, rgba(197, 165, 90, 0.6), transparent)",
                  }}
                />
              </div>
            </div>

            {/* Spine highlight */}
            <div
              className="absolute left-0 top-0 bottom-0 w-3 md:w-4"
              style={{
                background: "linear-gradient(90deg, rgba(0,0,0,0.3) 0%, rgba(92, 58, 30, 0.8) 50%, rgba(0,0,0,0.15) 100%)",
              }}
            />
          </div>

          {/* Book pages (side view) */}
          <div
            className="absolute top-2 right-0 bottom-2 w-3"
            style={{
              background: "linear-gradient(90deg, #E8DCC6 0%, #F5F0E8 30%, #EDE6D6 70%, #D4C5A9 100%)",
              transform: "translateZ(6px) translateX(2px)",
              borderRadius: "0 2px 2px 0",
              boxShadow: "1px 0 3px rgba(0,0,0,0.1)",
            }}
          >
            {/* Page lines */}
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-full"
                style={{
                  height: "1px",
                  background: "rgba(0,0,0,0.05)",
                  top: `${(i + 1) * 6}%`,
                }}
              />
            ))}
          </div>

          {/* Back cover shadow */}
          <div
            className="absolute inset-0 rounded-r-lg rounded-l-sm"
            style={{
              background: "linear-gradient(145deg, #3E2412 0%, #2A1808 100%)",
              transform: "translateZ(-2px)",
              boxShadow: "2px 2px 8px rgba(0,0,0,0.3)",
            }}
          />
        </div>
      </motion.div>

      {/* "Click to open" hint */}
      <motion.p
        className="text-center mt-8 md:mt-10 text-sm tracking-widest uppercase font-serif"
        style={{ color: "var(--text-muted)" }}
        animate={{
          opacity: [0.4, 0.8, 0.4],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        Open Your Book
      </motion.p>
    </motion.div>
  );
}
