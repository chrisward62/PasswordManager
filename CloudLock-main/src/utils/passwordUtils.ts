
import { ColorOption } from "@/types";

/**
 * Generates a strong password with mixed characters
 * @returns A string containing a strong password
 */
export const generateStrongPassword = (): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_-+=";
  let result = "";
  for (let i = 0; i < 16; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Evaluates password strength
 * @param password The password to evaluate
 * @returns An object containing strength evaluation and score
 */
export const evaluatePasswordStrength = (password: string): { strength: string; score: number } => {
  if (!password) return { strength: "Weak", score: 0 };
  
  let score = 0;
  
  // Length check
  if (password.length >= 8) score += 1;
  
  // Uppercase check
  if (/[A-Z]/.test(password)) score += 1;
  
  // Lowercase check
  if (/[a-z]/.test(password)) score += 1;
  
  // Number check
  if (/[0-9]/.test(password)) score += 1;
  
  // Special character check
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  
  let strength = "Weak";
  if (score >= 5) strength = "Strong";
  else if (score >= 3) strength = "Medium";
  
  return { strength, score };
};

/**
 * Determines appropriate text color based on background color
 */
export const getTextColorForBackground = (color: ColorOption): string => {
  // Colors that need dark text
  const lightColors: ColorOption[] = ["yellow", "lime", "amber", "white"];
  return lightColors.includes(color) ? "text-gray-800" : "text-white";
};

// All available color options for the app
export const colorOptions: ColorOption[] = [
  "red", "orange", "amber", "yellow", "lime", "green", 
  "emerald", "teal", "cyan", "sky", "blue", "indigo",
  "violet", "purple", "fuchsia", "pink", "rose", 
  "slate", "gray", "zinc", "neutral", "stone", "black", "white"
];
