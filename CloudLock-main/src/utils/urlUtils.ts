
import { getWebsiteInfo, extractDomain } from "@/utils/websiteInfo";
import { ColorOption } from "@/types";
import { popularSites } from "@/components/password/types";

/**
 * Extract URLs from user messages
 */
export function extractUrlsFromMessage(message: string): string[] {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return message.match(urlRegex) || [];
}

/**
 * Detect and extract URLs and colors from Claude responses
 */
export function processResponseForUrls(
  responseText: string,
  onSuggestUrl?: (url: string) => void,
  onSuggestColor?: (color: ColorOption) => void
): void {
  if (!onSuggestUrl && !onSuggestColor) return;
  
  console.log("Processing response for URL/color suggestions:", responseText);
  
  let detectedUrl = null;
  let detectedColor = null;
  
  // First try to find URLs with standard pattern matching
  const urlRegex = /https?:\/\/[^\s,.)]+(?:\.[^\s,.)]+)+/gi;
  const explicitUrls = responseText.match(urlRegex);
  
  if (explicitUrls && explicitUrls.length > 0) {
    detectedUrl = explicitUrls[0].trim().replace(/[.,;]$/, '');
    console.log("Explicit URL found:", detectedUrl);
    
    if (onSuggestUrl && detectedUrl) {
      onSuggestUrl(detectedUrl);
    }
  }
  
  // Look for website mentions by name
  if (!detectedUrl) {
    // Check for common website names in the response
    const websiteRegex = /\b(amazon|ebay|macy'?s|facebook|twitter|instagram|linkedin|github|youtube|google|apple|microsoft|reddit|netflix)\b/i;
    const websiteMatch = responseText.match(websiteRegex);
    
    if (websiteMatch && websiteMatch[1]) {
      let siteName = websiteMatch[1].toLowerCase();
      
      // Handle special cases
      if (siteName === "amazon") {
        detectedUrl = "https://www.amazon.com";
      } else if (siteName === "ebay") {
        detectedUrl = "https://www.ebay.com";
      } else if (siteName === "macy" || siteName === "macy's" || siteName === "macys") {
        detectedUrl = "https://www.macys.com";
      } else {
        // For other sites, check our website info map
        for (const site of popularSites) {
          if (site.toLowerCase().includes(siteName) || siteName.includes(site.toLowerCase())) {
            const domainSuffix = site === "github" ? ".com" : 
                               site === "twitch" ? ".tv" : 
                               ".com";
            detectedUrl = `https://www.${site}${domainSuffix}`;
            break;
          }
        }
      }
      
      console.log("Website name mentioned, using URL:", detectedUrl);
      if (onSuggestUrl && detectedUrl) {
        onSuggestUrl(detectedUrl);
      }
    }
  }
  
  // Enhanced color detection patterns with improved precision
  const colorOptions = ["red", "orange", "amber", "yellow", "lime", "green", "emerald", "teal", 
                       "cyan", "sky", "blue", "indigo", "violet", "purple", "fuchsia", "pink", "rose"];
  
  const colorPatterns = [
    new RegExp(`(?:color|theme)[^.]*?\\b(${colorOptions.join('|')})\\b`, 'i'),
    new RegExp(`suggest(?:ing)?[^.]*?\\b(${colorOptions.join('|')})\\b`, 'i'),
    new RegExp(`recommend(?:ing)?[^.]*?\\b(${colorOptions.join('|')})\\b`, 'i'),
    new RegExp(`(?:use|using|choose|choosing|select|selecting)[^.]*?\\b(${colorOptions.join('|')})\\b`, 'i'),
    new RegExp(`(?:card|theme|brand) (?:color|theme)[^.]*?\\b(${colorOptions.join('|')})\\b`, 'i'),
  ];
  
  // Try each color pattern
  for (const pattern of colorPatterns) {
    const match = responseText.match(pattern);
    if (match && match[1] && onSuggestColor) {
      const suggestedColor = match[1].toLowerCase() as ColorOption;
      console.log("Color suggestion found via pattern matching:", suggestedColor);
      detectedColor = suggestedColor;
      break;
    }
  }
  
  // Direct color mention check if no pattern matched
  if (!detectedColor && onSuggestColor) {
    for (const color of colorOptions) {
      if (responseText.toLowerCase().includes(color)) {
        // Only consider it a color suggestion if it's mentioned in context
        const colorIndex = responseText.toLowerCase().indexOf(color);
        const contextFragment = responseText.substring(Math.max(0, colorIndex - 30), Math.min(responseText.length, colorIndex + 30));
        
        if (contextFragment.match(/\b(color|theme|suggest|recommend|card)\b/i)) {
          console.log("Color mention found in response context:", color);
          detectedColor = color as ColorOption;
          break;
        }
      }
    }
  }
  
  // Try to get website info if we have a URL but no color
  if (detectedUrl && !detectedColor && onSuggestColor) {
    const websiteInfo = getWebsiteInfo(detectedUrl);
    if (websiteInfo && websiteInfo.color) {
      console.log("Color found for URL from website info:", websiteInfo.color);
      detectedColor = websiteInfo.color as ColorOption;
    }
  }
  
  // If we have a detected color, apply it
  if (detectedColor && onSuggestColor) {
    onSuggestColor(detectedColor);
  }
  
  // If still no URL detected but we need one, try website name detection
  if (!detectedUrl && onSuggestUrl) {
    for (const site of popularSites) {
      const siteRegex = new RegExp(`\\b${site}\\b`, 'i');
      if (siteRegex.test(responseText.toLowerCase()) && !responseText.toLowerCase().includes("example")) {
        const domainSuffix = site === "github" ? ".com" : 
                            site === "twitch" ? ".tv" : 
                            ".com";
        const fullDomain = site + domainSuffix;
        const urlWithWww = `https://www.${fullDomain}`;
        
        console.log("Website name mentioned in response:", site);
        const siteInfo = getWebsiteInfo(urlWithWww);
        
        if (siteInfo) {
          console.log("Website info found for:", siteInfo.url);
          
          if (onSuggestUrl) {
            onSuggestUrl(siteInfo.url);
          }
          
          // Set the color as well if handler is available and no color detected yet
          if (onSuggestColor && siteInfo.color && !detectedColor) {
            console.log("Color suggestion found from website info:", siteInfo.color);
            onSuggestColor(siteInfo.color as ColorOption);
          }
          return;
        }
      }
    }
  }
}
