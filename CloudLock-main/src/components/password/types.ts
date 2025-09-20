
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface PasswordAssistantProps {
  onGeneratePassword: (password: string) => void;
  currentUrl?: string;
  onSuggestUrl?: (url: string) => void;
  onSuggestColor?: (color: ColorOption) => void;
}

// Import the ColorOption type from the global types
import { ColorOption } from "@/types";

// Array of popular websites to check in messages
export const popularSites = [
  "amazon", "google", "facebook", "twitter", "netflix", 
  "youtube", "linkedin", "apple", "microsoft", "github",
  "reddit", "instagram", "twitch", "spotify", "paypal",
  "walmart", "ebay", "etsy", "pinterest", "discord"
];
