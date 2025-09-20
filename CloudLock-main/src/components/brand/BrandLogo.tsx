import { useState, useEffect, useRef } from "react";
import { extractDomain } from "@/utils/websiteInfo";
import { ColorOption } from "@/types";
import { LucideIcon } from "lucide-react";

interface BrandLogoProps {
  url?: string;
  color: ColorOption;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({ url, color, size = "md" }: BrandLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const faviconLoadTimerRef = useRef<number | null>(null);
  
  // Size mapping for the logo container
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base"
  };
  
  useEffect(() => {
    // Reset states when URL changes
    setIsLoading(true);
    
    // Clear any existing timeout
    if (faviconLoadTimerRef.current) {
      clearTimeout(faviconLoadTimerRef.current);
    }
    
    if (!url) {
      // Use CloudLock logo as default
      setLogoUrl("/lock-favicon.svg");
      setIsLoading(false);
      return;
    }
    
    const domain = extractDomain(url);
    
    // Handle known domains with specific logos
    if (domain) {
      const lowercaseDomain = domain.toLowerCase();
      
      // Use hardcoded paths for well-known sites to avoid loading delays
      if (lowercaseDomain.includes('amazon')) {
        setLogoUrl("/lovable-uploads/1095b2cd-f487-4ada-89f6-957055ad8398.png");
        setIsLoading(false);
        return;
      } else if (lowercaseDomain.includes('ebay')) {
        setLogoUrl("/lovable-uploads/1e5a0016-9472-44b8-a9a1-d4e6677d1e27.png");
        setIsLoading(false);
        return;
      } else if (lowercaseDomain.includes('macy')) {
        setLogoUrl("/lovable-uploads/69aa642b-c5cf-401b-bb55-0361eb933dda.png");
        setIsLoading(false);
        return;
      }
    }
    
    // Preload default icon immediately to prevent long delay
    setLogoUrl("/lock-favicon.svg");
    
    // Use Clearbit Logo API for high quality logos
    const clearbitLogoUrl = `https://logo.clearbit.com/${domain}?size=128`;
    
    // Use fallback to favicon.io service
    const faviconIoUrl = `https://icon.horse/icon/${domain}`;
    
    // Use Google's S2 favicon service as final fallback
    const cacheBuster = new Date().getTime();
    const googleFaviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128&cb=${cacheBuster}`;
    
    // Try Clearbit first
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    img.onload = () => {
      setLogoUrl(clearbitLogoUrl);
      setIsLoading(false);
    };
    
    img.onerror = () => {
      // If Clearbit fails, try favicon.io
      const faviconIoImg = new Image();
      faviconIoImg.crossOrigin = "anonymous";
      
      faviconIoImg.onload = () => {
        setLogoUrl(faviconIoUrl);
        setIsLoading(false);
      };
      
      faviconIoImg.onerror = () => {
        // If favicon.io fails, try Google's service
        const googleImg = new Image();
        googleImg.crossOrigin = "anonymous";
        
        googleImg.onload = () => {
          setLogoUrl(googleFaviconUrl);
          setIsLoading(false);
        };
        
        googleImg.onerror = () => {
          // If all services fail, keep using default logo
          setIsLoading(false);
        };
        
        googleImg.src = googleFaviconUrl;
      };
      
      faviconIoImg.src = faviconIoUrl;
    };
    
    img.src = clearbitLogoUrl;
    
    // Set a shorter timeout for favicon loading (500ms)
    faviconLoadTimerRef.current = window.setTimeout(() => {
      if (isLoading) {
        // If still loading after timeout, use default and keep trying in background
        setIsLoading(false);
      }
    }, 500);
    
    return () => {
      // Clean up timeout on unmount
      if (faviconLoadTimerRef.current) {
        clearTimeout(faviconLoadTimerRef.current);
      }
    };
  }, [url]);
  
  // Get background color based on selected card color with adjustment for contrast
  const getBackgroundColor = () => {
    switch (color) {
      case "red": return "bg-red-900";
      case "orange": return "bg-orange-900";
      case "amber": return "bg-amber-900";
      case "yellow": return "bg-yellow-900";
      case "lime": return "bg-lime-900";
      case "green": return "bg-green-900";
      case "emerald": return "bg-emerald-900";
      case "teal": return "bg-teal-900";
      case "cyan": return "bg-cyan-900";
      case "sky": return "bg-sky-900";
      case "blue": return "bg-blue-900";
      case "indigo": return "bg-indigo-900";
      case "violet": return "bg-violet-900";
      case "purple": return "bg-purple-900";
      case "fuchsia": return "bg-fuchsia-900";
      case "pink": return "bg-pink-900";
      case "rose": return "bg-rose-900";
      case "gray": return "bg-gray-900";
      default: return "bg-blue-900";
    }
  };
  
  if (isLoading) {
    // Show skeleton loader while loading
    return (
      <div 
        className={`${sizeClasses[size]} rounded-full bg-black/20 animate-pulse`}
        aria-hidden="true"
      />
    );
  }
  
  // Always show logo (either real favicon or default lock icon)
  return (
    <div className={`${sizeClasses[size]} rounded-full overflow-hidden flex items-center justify-center ${logoUrl === "/lock-favicon.svg" ? getBackgroundColor() : "bg-white"}`}>
      <img 
        src={logoUrl || "/lock-favicon.svg"} 
        alt=""
        className="w-full h-full object-contain" 
        loading="eager"
      />
    </div>
  );
}
