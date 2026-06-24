"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Globe,
  User,
  Mail,
  Lock,
  Palette,
  ArrowRight,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";

type Step = 1 | 2 | 3 | 4 | 5;

interface FormData {
  language: "english" | "hinglish" | "both" | "";
  name: string;
  email: string;
  password: string;
  theme: "classic-paper" | "midnight-library" | "autumn-journal" | "";
}

const STEP_CONFIG = [
  {
    step: 1,
    title: "Choose Your Language",
    subtitle: "How do you prefer to express yourself?",
    icon: Globe,
  },
  {
    step: 2,
    title: "What Should We Call You?",
    subtitle: "Your name will personalize your sanctuary.",
    icon: User,
  },
  {
    step: 3,
    title: "Your Sacred Key",
    subtitle: "An email to keep your sanctuary safe.",
    icon: Mail,
  },
  {
    step: 4,
    title: "Seal Your Sanctuary",
    subtitle: "A password protects every page you write.",
    icon: Lock,
  },
  {
    step: 5,
    title: "Choose Your Atmosphere",
    subtitle: "Set the mood of your personal sanctuary.",
    icon: Palette,
  },
];

const THEMES = [
  {
    id: "classic-paper" as const,
    name: "Classic Paper",
    description: "Warm parchment, golden accents, sunlit library",
    colors: ["#F5F0E8", "#8B6914", "#A0522D", "#2C1810"],
  },
  {
    id: "midnight-library" as const,
    name: "Midnight Library",
    description: "Deep navy, antique gold, candlelit mystery",
    colors: ["#0A1628", "#C5A55A", "#1A2A44", "#E8DFD0"],
  },
  {
    id: "autumn-journal" as const,
    name: "Autumn Journal",
    description: "Burnt orange, forest green, falling leaves",
    colors: ["#F2E8D5", "#C4621A", "#2D5016", "#3D2B1F"],
  },
];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 200 : -200,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 200 : -200,
    opacity: 0,
  }),
};

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [direction, setDirection] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    language: "",
    name: "",
    email: "",
    password: "",
    theme: "",
  });

  const currentConfig = STEP_CONFIG[step - 1];
  const StepIcon = currentConfig.icon;

  const canProceed = () => {
    switch (step) {
      case 1: return formData.language !== "";
      case 2: return formData.name.trim().length >= 2;
      case 3: return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
      case 4: return formData.password.length >= 6;
      case 5: return formData.theme !== "";
      default: return false;
    }
  };

  const nextStep = () => {
    if (step < 5) {
      setDirection(1);
      setStep((s) => (s + 1) as Step);
    } else {
      handleRegister();
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setDirection(-1);
      setStep((s) => (s - 1) as Step);
    }
  };

  const handleRegister = async () => {
    setIsLoading(true);
    try {
      const { createClient } = await import('@/utils/supabase/client');
      const supabase = createClient();

      // 1. Sign up user with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            language_preference: formData.language,
            theme_preference: formData.theme,
          }
        }
      });

      if (authError) throw authError;

      // Note: Because we have RLS, the actual insert into public.users
      // should ideally be done via a Supabase Postgres Trigger on auth.users insert.
      // But for this frontend version, if RLS allows it, we can insert it here.
      // Alternatively, assuming trigger handles it, we just route to home.
      
      router.push("/home");
      router.refresh();
    } catch (err: any) {
      console.error("Registration failed:", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0" style={{ background: "var(--gradient-warm)" }} />
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.1) 100%)",
        }}
      />

      <motion.div
        className="relative z-10 w-full max-w-lg mx-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              className="h-1 rounded-full"
              style={{
                background: i + 1 <= step ? "var(--accent)" : "var(--border)",
                width: i + 1 === step ? "2rem" : "0.75rem",
              }}
              layout
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>

        {/* Card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-paper)",
            boxShadow: "var(--shadow-xl)",
            border: "1px solid var(--border-light)",
          }}
        >
          <div className="h-1" style={{ background: "var(--gradient-accent)" }} />

          <div className="px-8 py-10 md:px-10 md:py-12">
            {/* Step icon */}
            <motion.div
              key={`icon-${step}`}
              className="mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-5"
              style={{
                background: "var(--accent-glow)",
                border: "1px solid var(--border)",
              }}
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <StepIcon className="w-5 h-5" style={{ color: "var(--accent)" }} />
            </motion.div>

            {/* Step header */}
            <motion.div
              key={`header-${step}`}
              className="text-center mb-8"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
            >
              <h1
                className="text-xl md:text-2xl font-serif font-medium mb-1.5"
                style={{ color: "var(--text-primary)", fontFamily: "var(--font-serif)" }}
              >
                {currentConfig.title}
              </h1>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                {currentConfig.subtitle}
              </p>
            </motion.div>

            {/* Step content */}
            <div className="relative min-h-[180px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  {/* Step 1: Language */}
                  {step === 1 && (
                    <div className="space-y-3">
                      {(
                        [
                          { id: "english", label: "English", desc: "Express purely in English" },
                          { id: "hinglish", label: "Hinglish", desc: "Mix of Hindi & English — however you feel" },
                          { id: "both", label: "Both", desc: "Switch between languages freely" },
                        ] as const
                      ).map((lang) => (
                        <button
                          key={lang.id}
                          onClick={() => setFormData({ ...formData, language: lang.id })}
                          className="w-full text-left p-4 rounded-xl transition-all duration-300"
                          style={{
                            background:
                              formData.language === lang.id
                                ? "var(--accent-glow)"
                                : "var(--bg-secondary)",
                            border: `1.5px solid ${formData.language === lang.id ? "var(--accent)" : "var(--border-light)"}`,
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p
                                className="font-medium text-sm"
                                style={{ color: "var(--text-primary)" }}
                              >
                                {lang.label}
                              </p>
                              <p
                                className="text-xs mt-0.5"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {lang.desc}
                              </p>
                            </div>
                            {formData.language === lang.id && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-6 h-6 rounded-full flex items-center justify-center"
                                style={{ background: "var(--accent)" }}
                              >
                                <Check className="w-3.5 h-3.5" style={{ color: "var(--text-on-accent)" }} />
                              </motion.div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Step 2: Name */}
                  {step === 2 && (
                    <div>
                      <input
                        id="register-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your name"
                        autoFocus
                        className="w-full px-4 py-3.5 rounded-lg text-sm transition-all duration-300 outline-none"
                        style={{
                          background: "var(--bg-secondary)",
                          border: "1px solid var(--border-light)",
                          color: "var(--text-primary)",
                          fontFamily: "var(--font-body)",
                          fontSize: "1rem",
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
                      {formData.name.trim().length >= 2 && (
                        <motion.p
                          className="mt-3 text-sm font-serif italic"
                          style={{ color: "var(--text-muted)" }}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          Welcome, {formData.name}. Your story is about to begin.
                        </motion.p>
                      )}
                    </div>
                  )}

                  {/* Step 3: Email */}
                  {step === 3 && (
                    <div>
                      <div className="relative">
                        <Mail
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                          style={{ color: "var(--text-muted)" }}
                        />
                        <input
                          id="register-email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="your@email.com"
                          autoFocus
                          className="w-full pl-10 pr-4 py-3.5 rounded-lg text-sm transition-all duration-300 outline-none"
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
                    </div>
                  )}

                  {/* Step 4: Password */}
                  {step === 4 && (
                    <div>
                      <div className="relative">
                        <Lock
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                          style={{ color: "var(--text-muted)" }}
                        />
                        <input
                          id="register-password"
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder="Minimum 6 characters"
                          autoFocus
                          className="w-full pl-10 pr-12 py-3.5 rounded-lg text-sm transition-all duration-300 outline-none"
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
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {/* Password strength */}
                      {formData.password.length > 0 && (
                        <div className="mt-3 flex gap-1.5">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <div
                              key={i}
                              className="h-1 flex-1 rounded-full transition-all duration-300"
                              style={{
                                background:
                                  formData.password.length > i * 3
                                    ? formData.password.length >= 12
                                      ? "var(--mood-peaceful)"
                                      : formData.password.length >= 8
                                        ? "var(--accent)"
                                        : "var(--accent-warm)"
                                    : "var(--border-light)",
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Step 5: Theme */}
                  {step === 5 && (
                    <div className="space-y-3">
                      {THEMES.map((theme) => (
                        <button
                          key={theme.id}
                          onClick={() => setFormData({ ...formData, theme: theme.id })}
                          className="w-full text-left p-4 rounded-xl transition-all duration-300"
                          style={{
                            background:
                              formData.theme === theme.id
                                ? "var(--accent-glow)"
                                : "var(--bg-secondary)",
                            border: `1.5px solid ${formData.theme === theme.id ? "var(--accent)" : "var(--border-light)"}`,
                          }}
                        >
                          <div className="flex items-center gap-4">
                            {/* Color swatches */}
                            <div className="flex gap-1 shrink-0">
                              {theme.colors.map((c, ci) => (
                                <div
                                  key={ci}
                                  className="w-5 h-5 rounded-full border"
                                  style={{
                                    background: c,
                                    borderColor: "var(--border-light)",
                                  }}
                                />
                              ))}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>
                                {theme.name}
                              </p>
                              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                                {theme.description}
                              </p>
                            </div>
                            {formData.theme === theme.id && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                                style={{ background: "var(--accent)" }}
                              >
                                <Check className="w-3.5 h-3.5" style={{ color: "var(--text-on-accent)" }} />
                              </motion.div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between mt-8">
              <button
                onClick={step === 1 ? () => router.push("/login") : prevStep}
                className="flex items-center gap-1.5 text-sm transition-colors hover:opacity-80 py-2 px-3 rounded-lg"
                style={{ color: "var(--text-muted)" }}
              >
                <ArrowLeft className="w-4 h-4" />
                {step === 1 ? "Back to Login" : "Back"}
              </button>

              <button
                onClick={nextStep}
                disabled={!canProceed() || isLoading}
                className="flex items-center gap-2 py-2.5 px-6 rounded-lg text-sm font-medium tracking-wider transition-all duration-300 hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: canProceed() ? "var(--gradient-accent)" : "var(--border)",
                  color: canProceed() ? "var(--text-on-accent)" : "var(--text-muted)",
                }}
              >
                {isLoading ? (
                  <motion.div
                    className="w-5 h-5 rounded-full border-2 border-current border-t-transparent"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                ) : step === 5 ? (
                  <>
                    Begin Journey
                    <Check className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Step counter */}
        <p
          className="text-center mt-4 text-xs tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          Step {step} of 5
        </p>
      </motion.div>
    </main>
  );
}
