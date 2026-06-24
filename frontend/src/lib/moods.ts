import {
  Smile, 
  Frown, 
  Wind, 
  Feather, 
  Flame, 
  Zap, 
  Heart, 
  Brain, 
  Moon, 
  Star, 
  Cloud, 
  Sun
} from "lucide-react";

export const MOODS_CONFIG = [
  { icon: Smile, label: "Happy", value: "happy", color: "var(--mood-peaceful)" },
  { icon: Frown, label: "Sad", value: "sad", color: "var(--chart-6)" },
  { icon: Wind, label: "Anxious", value: "anxious", color: "var(--chart-3)" },
  { icon: Feather, label: "Peaceful", value: "peaceful", color: "var(--chart-4)" },
  { icon: Flame, label: "Angry", value: "angry", color: "var(--chart-1)" },
  { icon: Zap, label: "Excited", value: "excited", color: "var(--chart-5)" },
  { icon: Heart, label: "Grateful", value: "grateful", color: "var(--chart-2)" },
  { icon: Brain, label: "Reflective", value: "reflective", color: "var(--accent)" },
  { icon: Moon, label: "Tired", value: "tired", color: "var(--text-muted)" },
  { icon: Star, label: "Loved", value: "loved", color: "var(--chart-2)" },
  { icon: Cloud, label: "Numb", value: "numb", color: "var(--text-muted)" },
  { icon: Sun, label: "Hopeful", value: "hopeful", color: "var(--accent-warm)" },
];

export const getMoodConfig = (value: string) => {
  return MOODS_CONFIG.find(m => m.value === value) || MOODS_CONFIG[7]; // Default to Reflective
};
