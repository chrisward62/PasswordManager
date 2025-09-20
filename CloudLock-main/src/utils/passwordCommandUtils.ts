
import { generateStrongPassword } from "@/utils/passwordUtils";
import { getWebsiteInfo } from "@/utils/websiteInfo";
import { ColorOption } from "@/types";
import { popularSites } from "@/components/password/types";
import { extractUrlsFromMessage } from "@/utils/urlUtils";

/**
 * Processes local commands in user messages without needing to call the AI
 */
export function processLocalCommands(
  message: string,
  onGeneratePassword: (password: string) => void,
  onSuggestUrl?: (url: string) => void,
  onSuggestColor?: (color: ColorOption) => void
): boolean {
  const messageLower = message.toLowerCase();
  
  // Check for URLs in the user message and extract them
  const urlMatches = extractUrlsFromMessage(message);
  
  if (urlMatches.length > 0 && onSuggestUrl) {
    const detectedUrl = urlMatches[0];
    const websiteInfo = getWebsiteInfo(detectedUrl);
    
    if (websiteInfo && onSuggestColor) {
      onSuggestUrl(websiteInfo.url);
      onSuggestColor(websiteInfo.color as ColorOption);
      return true;
    } else {
      // Still set the URL even if we don't have color info
      onSuggestUrl(detectedUrl);
      return true;
    }
  }
  else if (messageLower.includes("generate password")) {
    const newPassword = generateStrongPassword();
    onGeneratePassword(newPassword);
    return true;
  } 
  // Check for URL/color suggestion requests
  else if (/suggest (url|color|website) for/i.test(messageLower) || 
          messageLower.includes("recommend") ||
          /i( am|'m) using/i.test(messageLower)) {
    
    // Extract website name from message
    let foundSite = null;
    for (const site of popularSites) {
      if (messageLower.includes(site)) {
        foundSite = site;
        break;
      }
    }
    
    if (foundSite && onSuggestUrl) {
      const domainSuffix = foundSite === "github" ? ".com" : 
                       foundSite === "twitch" ? ".tv" : 
                       ".com";
      const fullDomain = foundSite + domainSuffix;
      const siteInfo = getWebsiteInfo(fullDomain);
      
      if (siteInfo) {
        onSuggestUrl(siteInfo.url);
        if (onSuggestColor) {
          onSuggestColor(siteInfo.color as ColorOption);
        }
        return true;
      }
    }
  }
  
  return false; // No local command was processed
}

/**
 * Processes AI responses for password-related commands
 */
export function processAIResponseForPasswordCommands(
  response: string,
  onGeneratePassword: (password: string) => void
): void {
  const responseLower = response.toLowerCase();
  
  if (responseLower.includes("generated a strong password") || 
      responseLower.includes("created a password")) {
    const newPassword = generateStrongPassword();
    onGeneratePassword(newPassword);
  }
}
