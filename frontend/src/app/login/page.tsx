"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Lock, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    try {
      const { createClient } = await import('@/utils/supabase/client');
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      router.push("/home");
      router.refresh();
    } catch (err: any) {
      console.error("Login failed:", err.message);
      // Optional: Add a toast notification here
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div
        className="fixed inset-0"
        style={{ background: "var(--gradient-warm)" }}
      />

      {/* Subtle texture overlay */}
      <div
        className="fixed inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 50px, rgba(0,0,0,0.03) 50px, rgba(0,0,0,0.03) 51px)",
        }}
      />

      {/* Vignette */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.1) 100%)",
        }}
      />

      {/* Auth card — styled as a protected diary page */}
      <motion.div
        className="relative z-10 w-full max-w-md mx-4"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
      >
        {/* Card */}
        <div
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-paper)",
            boxShadow: "var(--shadow-xl)",
            border: "1px solid var(--border-light)",
          }}
        >
          {/* Top decorative band */}
          <div
            className="h-1"
            style={{ background: "var(--gradient-accent)" }}
          />

          <div className="px-8 py-10 md:px-10 md:py-12">
            {/* Lock icon */}
            <motion.div
              className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-6"
              style={{
                background: "var(--accent-glow)",
                border: "1px solid var(--border)",
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            >
              <Lock
                className="w-6 h-6"
                style={{ color: "var(--accent)" }}
              />
            </motion.div>

            {/* Welcome text */}
            <motion.div
              className="text-center mb-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              <h1
                className="text-2xl md:text-3xl font-serif font-medium mb-2"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-serif)",
                }}
              >
                Welcome Back To Your Sanctuary
              </h1>
              <p
                className="text-sm"
                style={{ color: "var(--text-muted)", fontFamily: "var(--font-body)" }}
              >
                Your thoughts are waiting.
              </p>
            </motion.div>

            {/* Login form */}
            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium tracking-wider uppercase mb-2"
                  style={{ color: "var(--text-muted)", fontFamily: "var(--font-sans)" }}
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-lg text-sm transition-all duration-300 outline-none"
                    style={{
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-light)",
                      color: "var(--text-primary)",
                      fontFamily: "var(--font-body)",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--border-focus)";
                      e.target.style.boxShadow = "0 0 0 3px var(--accent-glow)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--border-light)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                </div>
              </motion.div>

              {/* Password */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium tracking-wider uppercase mb-2"
                  style={{ color: "var(--text-muted)", fontFamily: "var(--font-sans)" }}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-12 py-3 rounded-lg text-sm transition-all duration-300 outline-none"
                    style={{
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-light)",
                      color: "var(--text-primary)",
                      fontFamily: "var(--font-body)",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "var(--border-focus)";
                      e.target.style.boxShadow = "0 0 0 3px var(--accent-glow)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "var(--border-light)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                    style={{ color: "var(--text-muted)" }}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </motion.div>

              {/* Submit button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                <button
                  id="login-submit"
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-lg text-sm font-medium tracking-wider uppercase flex items-center justify-center gap-2 transition-all duration-300 hover:shadow-lg active:scale-[0.98] disabled:opacity-60"
                  style={{
                    background: "var(--gradient-accent)",
                    color: "var(--text-on-accent)",
                    fontFamily: "var(--font-sans)",
                    boxShadow: "var(--shadow-md)",
                  }}
                >
                  {isLoading ? (
                    <motion.div
                      className="w-5 h-5 rounded-full border-2 border-current border-t-transparent"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <>
                      Enter Your Sanctuary
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.div>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px" style={{ background: "var(--border-light)" }} />
              <span className="text-xs tracking-wider" style={{ color: "var(--text-muted)" }}>
                or
              </span>
              <div className="flex-1 h-px" style={{ background: "var(--border-light)" }} />
            </div>

            {/* Register link */}
            <motion.div
              className="text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              <p
                className="text-sm"
                style={{ color: "var(--text-muted)", fontFamily: "var(--font-body)" }}
              >
                New to SoulBook?{" "}
                <button
                  onClick={() => router.push("/register")}
                  className="font-medium underline underline-offset-4 transition-colors hover:opacity-80"
                  style={{ color: "var(--accent)" }}
                >
                  Begin Your Journey
                </button>
              </p>
            </motion.div>
          </div>

          {/* Bottom decorative quote */}
          <div
            className="px-8 py-4 text-center border-t"
            style={{
              borderColor: "var(--border-light)",
              background: "var(--bg-elevated)",
            }}
          >
            <p
              className="text-xs italic"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-serif)",
              }}
            >
              &ldquo;Every page remembers your journey.&rdquo;
            </p>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
