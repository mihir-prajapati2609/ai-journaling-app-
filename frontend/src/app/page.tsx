"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ParticleField } from "@/components/landing/ParticleField";
import { FloatingBook } from "@/components/landing/FloatingBook";

export default function LandingPage() {
  const [bookClicked, setBookClicked] = useState(false);
  const router = useRouter();

  const handleBookClick = useCallback(() => {
    setBookClicked(true);
    setTimeout(() => {
      router.push("/login");
    }, 1200);
  }, [router]);

  return (
    <main className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center">
      {/* Background layers */}
      {/* Layer 1: Warm gradient */}
      <div
        className="fixed inset-0 z-0"
        style={{
          background: "var(--gradient-warm)",
        }}
      />

      {/* Layer 2: Subtle paper texture */}
      <div
        className="fixed inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(139, 105, 20, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(160, 82, 45, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(139, 105, 20, 0.08) 0%, transparent 70%)
          `,
        }}
      />

      {/* Layer 3: Vignette */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.15) 100%)",
        }}
      />

      {/* Particles */}
      <ParticleField />

      {/* Content: centered book */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        animate={{
          opacity: bookClicked ? 0 : 1,
          scale: bookClicked ? 5 : 1,
          y: bookClicked ? 200 : 0,
        }}
        transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Tagline above book */}
        <motion.div
          className="text-center mb-10 md:mb-14"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: bookClicked ? 0 : 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <h1
            className="font-serif text-3xl md:text-5xl font-light tracking-wide"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-serif)",
            }}
          >
            SoulBook
          </h1>
          <motion.div
            className="mx-auto mt-3 h-px w-20 md:w-28"
            style={{
              background:
                "linear-gradient(90deg, transparent, var(--accent-soft), transparent)",
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          />
          <motion.p
            className="mt-3 md:mt-4 text-xs md:text-sm tracking-[0.25em] uppercase font-serif"
            style={{ color: "var(--text-muted)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.9 }}
          >
            Your Mind, Memory & Manifestation
          </motion.p>
        </motion.div>

        {/* The Book */}
        <FloatingBook onClick={handleBookClick} isAnimating={bookClicked} />
      </motion.div>

      {/* Screen flash transition */}
      <motion.div
        className="fixed inset-0 z-50 pointer-events-none"
        style={{ background: "var(--bg-primary)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: bookClicked ? 1 : 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      />

      {/* Bottom ambient text */}
      <motion.div
        className="fixed bottom-8 left-0 right-0 text-center z-10 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: bookClicked ? 0 : 0.4 }}
        transition={{ duration: 0.6, delay: 1.5 }}
      >
        <p
          className="text-xs tracking-widest uppercase font-serif"
          style={{ color: "var(--text-muted)" }}
        >
          Every page remembers your journey
        </p>
      </motion.div>
    </main>
  );
}
