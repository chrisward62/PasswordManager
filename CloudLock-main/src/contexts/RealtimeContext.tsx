
import { createContext, useContext, useEffect, useState, ReactNode, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";
import { useAuth } from "./AuthContext";
import { toast } from "sonner";

interface RealtimeContextType {
  isConnected: boolean;
  lastEvent: any | null;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [lastEvent, setLastEvent] = useState<any | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState<number>(0);
  const [connectionTimestamp, setConnectionTimestamp] = useState<number>(0);
  
  // Add debounce timer refs to prevent rapid connection state changes
  const connectionDebounceTimerRef = useRef<number | null>(null);
  const disconnectionDebounceTimerRef = useRef<number | null>(null);
  const disconnectedTimeRef = useRef<number | null>(null);
  const stableConnectionTimerRef = useRef<number | null>(null);
  
  // Connection stability check - helps prevent false disconnections
  const checkConnectionStability = () => {
    if (stableConnectionTimerRef.current) {
      window.clearTimeout(stableConnectionTimerRef.current);
    }
    
    // Set a timer to check if connection is stable for 5 seconds
    stableConnectionTimerRef.current = window.setTimeout(() => {
      console.log("Connection stable for 5 seconds");
      stableConnectionTimerRef.current = null;
    }, 5000);
  };

  // Clear all timers when component unmounts
  const clearAllTimers = () => {
    if (connectionDebounceTimerRef.current) {
      window.clearTimeout(connectionDebounceTimerRef.current);
      connectionDebounceTimerRef.current = null;
    }
    if (disconnectionDebounceTimerRef.current) {
      window.clearTimeout(disconnectionDebounceTimerRef.current);
      disconnectionDebounceTimerRef.current = null;
    }
    if (stableConnectionTimerRef.current) {
      window.clearTimeout(stableConnectionTimerRef.current);
      stableConnectionTimerRef.current = null;
    }
  };

  // Set up the realtime channel when user logs in
  useEffect(() => {
    if (!user) {
      // If no user, disconnect from any existing channel
      if (channel) {
        console.log("Unsubscribing from realtime channel");
        channel.unsubscribe();
        setChannel(null);
        setIsConnected(false);
      }
      // Clear all timers
      clearAllTimers();
      return;
    }

    let reconnectTimer: number | undefined;
    const maxReconnectAttempts = 5;
    const debounceDelay = 3000; // 3 seconds debounce for more stability
    const stableThreshold = 5000; // 5 seconds of stability before accepting state change

    const setupRealtimeChannel = () => {
      // Create a new channel for the cloudlock database changes
      const newChannel = supabase
        .channel("cloudlock-realtime")
        .on("system", { event: "connected" }, () => {
          console.log("Realtime connected!");
          
          // Clear any pending disconnection timer
          if (disconnectionDebounceTimerRef.current) {
            window.clearTimeout(disconnectionDebounceTimerRef.current);
            disconnectionDebounceTimerRef.current = null;
          }
          
          // Reset the disconnected time
          disconnectedTimeRef.current = null;
          
          // Set connected state after debounce to prevent rapid toggling
          if (!connectionDebounceTimerRef.current) {
            connectionDebounceTimerRef.current = window.setTimeout(() => {
              setIsConnected(true);
              setConnectionTimestamp(Date.now());
              setReconnectAttempts(0);
              checkConnectionStability();
              
              // Only show connection toast if we had been disconnected before
              if (reconnectAttempts > 0) {
                toast.success("Realtime sync reconnected", { 
                  id: "realtime-connected",
                  description: "Your changes will sync across devices" 
                });
              }
              connectionDebounceTimerRef.current = null;
            }, debounceDelay);
          }
        })
        .on("system", { event: "disconnected" }, () => {
          console.log("Realtime disconnected!");
          
          // Record when we first detected disconnection
          if (!disconnectedTimeRef.current) {
            disconnectedTimeRef.current = Date.now();
          }
          
          // Don't process disconnection immediately
          // Only process it if we've been disconnected for the debounce period
          const timeDisconnected = Date.now() - (disconnectedTimeRef.current || 0);
          
          // Clear any pending connection timer
          if (connectionDebounceTimerRef.current) {
            window.clearTimeout(connectionDebounceTimerRef.current);
            connectionDebounceTimerRef.current = null;
          }
          
          // Set disconnected state after debounce to prevent rapid toggling
          if (!disconnectionDebounceTimerRef.current && timeDisconnected > stableThreshold) {
            disconnectionDebounceTimerRef.current = window.setTimeout(() => {
              setIsConnected(false);
              
              // Only show toast for disconnection if we had been connected for at least 5 seconds
              // This prevents toast spam during frequent reconnection attempts
              if (Date.now() - connectionTimestamp > 5000) {
                toast.error("Realtime sync disconnected", {
                  id: "realtime-disconnected",
                  description: "Changes saved locally, will sync when connection restored"
                });
              }
              
              // Attempt to reconnect if we haven't exceeded max attempts
              if (reconnectAttempts < maxReconnectAttempts) {
                setReconnectAttempts(prev => prev + 1);
                const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000); // Exponential backoff with 30s max
                console.log(`Attempting to reconnect in ${delay/1000}s (${reconnectAttempts + 1}/${maxReconnectAttempts})...`);
                reconnectTimer = window.setTimeout(() => {
                  if (newChannel) {
                    newChannel.unsubscribe();
                  }
                  setupRealtimeChannel();
                }, delay);
              }
              
              disconnectionDebounceTimerRef.current = null;
            }, debounceDelay);
          }
        })
        // Listen for password changes
        .on(
          "postgres_changes",
          {
            event: "*", // Listen for all events (INSERT, UPDATE, DELETE)
            schema: "public",
            table: "passwords",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            console.log("Password change received:", payload);
            setLastEvent(payload);
          }
        )
        // Listen for password category changes
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "password_categories",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            console.log("Category change received:", payload);
            setLastEvent(payload);
          }
        )
        // Listen for password share changes
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "password_shares",
            filter: `shared_by=eq.${user.id}`,
          },
          (payload) => {
            console.log("Share change received:", payload);
            setLastEvent(payload);
          }
        )
        .subscribe((status, err) => {
          if (status === "SUBSCRIBED") {
            console.log("Realtime subscription successful");
          }
          
          if (status === "CHANNEL_ERROR") {
            console.error("Realtime subscription error:", err);
            setIsConnected(false);
            toast.error("Realtime sync error", {
              id: "realtime-error",
              description: "Unable to connect to realtime updates"
            });
          }
        });
      
      setChannel(newChannel);
    };
    
    // Initial setup
    setupRealtimeChannel();

    // Clean up function to unsubscribe when component unmounts or user changes
    return () => {
      clearAllTimers();
      
      if (channel) {
        channel.unsubscribe();
      }
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
    };
  }, [user]);

  return (
    <RealtimeContext.Provider value={{ isConnected, lastEvent }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (context === undefined) {
    throw new Error("useRealtime must be used within a RealtimeProvider");
  }
  return context;
};
