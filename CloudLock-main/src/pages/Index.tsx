
import { useAuth } from "@/contexts/AuthContext";
import Dashboard from "./Dashboard";
import LoginPage from "./LoginPage";
import { useEffect, useState } from "react";

const Index = () => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [showLoading, setShowLoading] = useState(true);
  
  // Preload important images
  useEffect(() => {
    // Preload main background image
    const preloadImages = [
      "/lovable-uploads/1095b2cd-f487-4ada-89f6-957055ad8398.png"
    ];
    
    preloadImages.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);
  
  useEffect(() => {
    // Only show loading indicator for a reasonable time
    if (!isLoading) {
      setShowLoading(false);
    } else {
      // Set a timeout to hide the loading indicator after 2 seconds
      // to prevent infinite loading states
      const timer = setTimeout(() => {
        setShowLoading(false);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [user, isLoading, isAuthenticated]);
  
  if (showLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cloudlock-navy">
        <div className="animate-pulse text-xl text-blue-500">Loading CloudLock Manager...</div>
      </div>
    );
  }
  
  return isAuthenticated && user ? <Dashboard /> : <LoginPage />;
};

export default Index;
