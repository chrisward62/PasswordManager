
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Moon, Sun, Monitor, Lock } from "lucide-react";
import { RealtimeStatus } from "@/components/realtime/RealtimeStatus"; 
import { BrandLogo } from "@/components/brand";

export function Header() {
  const { logout } = useAuth();
  const [theme, setTheme] = useState<"system" | "dark" | "light">(
    () => (localStorage.getItem("theme") as "system" | "dark" | "light") || "dark"
  );
  
  // Apply theme on mount and whenever it changes
  useEffect(() => {
    const root = document.documentElement;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    
    // Apply the selected theme or system preference
    const activeTheme = theme === "system" ? systemTheme : theme;
    
    // Remove both classes first
    root.classList.remove("dark", "light");
    
    // Add the appropriate theme class
    root.classList.add(activeTheme);
    
    // Save to localStorage
    localStorage.setItem("theme", theme);
  }, [theme]);
  
  const handleThemeChange = (newTheme: "system" | "dark" | "light") => {
    setTheme(newTheme);
  };

  return (
    <header className="border-b border-gray-800 dark:border-gray-800 light:border-gray-200 px-4 py-3 flex items-center justify-between bg-background shadow-sm">
      <div className="flex items-center">
        <BrandLogo size="sm" color="blue" />
        <div className="ml-2">
          <h1 className="text-xl font-bold">CloudLock Manager</h1>
          <p className="text-xs text-muted-foreground">AI-Secured Password Manager</p>
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        {/* RealtimeStatus with improved visibility */}
        <RealtimeStatus />
        
        <div className="flex bg-secondary rounded-full p-1 shadow-inner">
          <button
            className={`rounded-full p-1.5 transition-all ${theme === 'light' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            onClick={() => handleThemeChange("light")}
            aria-label="Light mode"
          >
            <Sun className="h-4 w-4" />
          </button>
          <button
            className={`rounded-full p-1.5 transition-all ${theme === 'dark' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            onClick={() => handleThemeChange("dark")}
            aria-label="Dark mode"
          >
            <Moon className="h-4 w-4" />
          </button>
          <button
            className={`rounded-full p-1.5 transition-all ${theme === 'system' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            onClick={() => handleThemeChange("system")}
            aria-label="System preference"
          >
            <Monitor className="h-4 w-4" />
          </button>
        </div>
        
        <Button variant="outline" onClick={logout} className="ml-2 shadow-sm hover:bg-secondary">
          Sign Out
        </Button>
      </div>
    </header>
  );
}
