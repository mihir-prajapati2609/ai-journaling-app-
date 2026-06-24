import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Get time-appropriate greeting
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "The night is yours";
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  if (hour < 21) return "Good Evening";
  return "Good Night";
}

/**
 * Generate a random delay for stagger animations
 */
export function staggerDelay(index: number, base: number = 100): string {
  return `${index * base}ms`;
}
