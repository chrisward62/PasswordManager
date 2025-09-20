
import { useEffect, useState, useRef } from "react";
import { useRealtime } from "@/contexts/RealtimeContext";
import { Wifi, WifiOff } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

export function RealtimeStatus() {
  const { isConnected } = useRealtime();
  const [showConnectionState, setShowConnectionState] = useState(true);
  const [displayedState, setDisplayedState] = useState(isConnected);
  const prevConnectedRef = useRef(isConnected);
  const hideTimerRef = useRef<number | null>(null);
  const stateTransitionTimerRef = useRef<number | null>(null);
  
  // Effect to handle connection state changes with transition delay
  // This helps prevent flickering when there are brief connection changes
  useEffect(() => {
    // Clear state transition timer if it exists
    if (stateTransitionTimerRef.current) {
      window.clearTimeout(stateTransitionTimerRef.current);
    }
    
    // Add a small delay before updating displayedState to avoid rapid flickering
    stateTransitionTimerRef.current = window.setTimeout(() => {
      setDisplayedState(isConnected);
      stateTransitionTimerRef.current = null;
    }, 500); // 500ms delay before showing state change
    
    // Clear any existing hide timer when connection state changes
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    
    // Always show when state changes
    setShowConnectionState(true);
    
    // If connected, set timer to fade after a delay
    if (isConnected) {
      hideTimerRef.current = window.setTimeout(() => {
        setShowConnectionState(false);
        hideTimerRef.current = null;
      }, 5000);
    }
    
    // Save current state for next comparison
    prevConnectedRef.current = isConnected;
    
    // Clean up timers on unmount or when effect reruns
    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
      if (stateTransitionTimerRef.current) {
        window.clearTimeout(stateTransitionTimerRef.current);
      }
    };
  }, [isConnected]);
  
  // When hovering, always show the connection state
  const handleMouseEnter = () => setShowConnectionState(true);
  const handleMouseLeave = () => {
    if (displayedState && !hideTimerRef.current) {
      // Only auto-hide if connected and no timer is already set
      hideTimerRef.current = window.setTimeout(() => {
        setShowConnectionState(false);
        hideTimerRef.current = null;
      }, 2000);
    }
  };

  return (
    <TooltipProvider>
      <Tooltip delayDuration={300}>
        <TooltipTrigger className="cursor-default">
          <Badge 
            variant={displayedState ? "outline" : "secondary"} 
            className={`flex items-center gap-1 px-2 py-1 transition-opacity duration-500 ${
              showConnectionState ? 'opacity-100' : 'opacity-50'
            } ${displayedState ? 'border-green-500' : 'border-gray-500'}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {displayedState ? (
              <>
                <Wifi size={14} className="text-green-500" />
                <span className="text-xs hidden sm:inline text-green-500">Connected</span>
              </>
            ) : (
              <>
                <WifiOff size={14} className="text-gray-500" />
                <span className="text-xs hidden sm:inline text-gray-500">Offline</span>
              </>
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          {displayedState ? (
            <p className="text-sm">Realtime sync active - Changes will sync across devices</p>
          ) : (
            <p className="text-sm">Realtime sync disconnected - Changes saved locally until reconnected</p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
