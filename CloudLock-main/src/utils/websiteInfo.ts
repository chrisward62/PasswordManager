
// Common websites with their URLs, colors, and descriptions
export interface WebsiteInfo {
  name: string;
  url: string;
  color: string;
  description: string;
}

// Map of website domains to their info
export const websiteInfoMap: Record<string, WebsiteInfo> = {
  "amazon.com": {
    name: "Amazon",
    url: "https://www.amazon.com",
    color: "amber",
    description: "Amazon online shopping platform"
  },
  "facebook.com": {
    name: "Facebook",
    url: "https://www.facebook.com",
    color: "blue",
    description: "Facebook social media platform"
  },
  "google.com": {
    name: "Google",
    url: "https://www.google.com",
    color: "blue",
    description: "Google search engine"
  },
  "instagram.com": {
    name: "Instagram",
    url: "https://www.instagram.com",
    color: "purple",
    description: "Instagram photo sharing platform"
  },
  "netflix.com": {
    name: "Netflix",
    url: "https://www.netflix.com",
    color: "red",
    description: "Netflix streaming service"
  },
  "twitter.com": {
    name: "Twitter",
    url: "https://twitter.com",
    color: "blue",
    description: "Twitter social media platform"
  },
  "youtube.com": {
    name: "YouTube",
    url: "https://www.youtube.com",
    color: "red",
    description: "YouTube video sharing platform"
  },
  "linkedin.com": {
    name: "LinkedIn",
    url: "https://www.linkedin.com",
    color: "blue",
    description: "LinkedIn professional networking site"
  },
  "apple.com": {
    name: "Apple",
    url: "https://www.apple.com",
    color: "gray",
    description: "Apple Inc. official website"
  },
  "microsoft.com": {
    name: "Microsoft",
    url: "https://www.microsoft.com",
    color: "blue",
    description: "Microsoft official website"
  },
  "github.com": {
    name: "GitHub",
    url: "https://github.com",
    color: "gray",
    description: "GitHub code hosting platform"
  },
  "reddit.com": {
    name: "Reddit",
    url: "https://www.reddit.com",
    color: "orange",
    description: "Reddit discussion platform"
  },
  "twitch.tv": {
    name: "Twitch",
    url: "https://www.twitch.tv",
    color: "purple",
    description: "Twitch streaming platform"
  },
  "spotify.com": {
    name: "Spotify",
    url: "https://www.spotify.com",
    color: "green",
    description: "Spotify music streaming service"
  },
  "paypal.com": {
    name: "PayPal",
    url: "https://www.paypal.com",
    color: "blue",
    description: "PayPal payment service"
  },
  "walmart.com": {
    name: "Walmart",
    url: "https://www.walmart.com",
    color: "blue",
    description: "Walmart online shopping"
  },
  "ebay.com": {
    name: "eBay",
    url: "https://www.ebay.com",
    color: "red",
    description: "eBay online marketplace"
  },
  "etsy.com": {
    name: "Etsy",
    url: "https://www.etsy.com",
    color: "orange",
    description: "Etsy handcrafted marketplace"
  },
  "pinterest.com": {
    name: "Pinterest",
    url: "https://www.pinterest.com",
    color: "red",
    description: "Pinterest image sharing platform"
  },
  "discord.com": {
    name: "Discord",
    url: "https://discord.com",
    color: "purple",
    description: "Discord chat platform"
  }
};

// Function to extract domain from URL
export function extractDomain(url: string): string {
  try {
    // Handle URLs with or without protocol
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    
    const urlObj = new URL(url);
    // Get domain without www prefix
    let domain = urlObj.hostname.replace(/^www\./, '');
    return domain;
  } catch (e) {
    console.log("Invalid URL format", url);
    return "";
  }
}

// Function to get website info from URL
export function getWebsiteInfo(url: string): WebsiteInfo | null {
  if (!url) return null;
  
  const domain = extractDomain(url);
  
  // Check for exact matches
  if (websiteInfoMap[domain]) {
    return websiteInfoMap[domain];
  }
  
  // Check for partial matches (for subdomains)
  for (const key in websiteInfoMap) {
    if (domain.includes(key) || key.includes(domain)) {
      return websiteInfoMap[key];
    }
  }
  
  return null;
}
