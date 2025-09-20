
import { useState, useEffect } from "react";
import { Lock, Shield, CloudLightning, Smartphone } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { TutorialButton } from "@/components/tutorial/TutorialModal";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { user, session, logout } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    await logout();
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-[#101625] to-[#11192a] text-white overflow-y-auto">
      {/* Left side - Feature cards with staggered layout on desktop */}
      <div className="w-full md:w-1/2 p-6 flex flex-col justify-center space-y-8 md:space-y-12 md:px-10">
        {/* First card - shifted left */}
        <div className="neo-card p-6 w-full sm:w-3/4 mx-auto md:mr-auto md:ml-6 transform md:-translate-x-4 transition-all duration-300 hover:scale-105 hover:shadow-card-hover border-[3px] border-solid border-[#1e90ff]">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-full bg-blue-600/20">
              <Shield className="h-6 w-6 text-blue-500" />
            </div>
            <h2 className="text-2xl font-bold text-white">Password Security</h2>
          </div>
          <p className="text-gray-300 mt-2">
            Military-grade encryption keeps your credentials safe from hackers and data breaches
          </p>
        </div>
        
        {/* Second card - centered */}
        <div className="neo-card p-6 w-full sm:w-3/4 mx-auto transition-all duration-300 hover:scale-105 hover:shadow-card-hover border-[3px] border-solid border-[#1e90ff]">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-full bg-purple-600/20">
              <CloudLightning className="h-6 w-6 text-purple-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Cloud Sync</h2>
          </div>
          <p className="text-gray-300 mt-2">
            Access your passwords from any device with secure cloud synchronization
          </p>
        </div>
        
        {/* Third card - shifted right */}
        <div className="neo-card p-6 w-full sm:w-3/4 mx-auto md:ml-auto md:mr-6 transform md:translate-x-4 transition-all duration-300 hover:scale-105 hover:shadow-card-hover border-[3px] border-solid border-[#1e90ff]">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-full bg-emerald-600/20">
              <Smartphone className="h-6 w-6 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Mobile App</h2>
          </div>
          <p className="text-gray-300 mt-2">
            Take your passwords anywhere with our secure mobile application
          </p>
        </div>
      </div>
      
      {/* Right side - Login form or Welcome message */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-6 md:p-8">
        {user ? (
          <div className="w-full max-w-md neo-card p-6 shadow-neo transition-all duration-300 hover:shadow-card-hover border-[3px] border-solid border-[#1e90ff] text-center">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Lock className="h-6 w-6 text-blue-500" />
              <h1 className="text-2xl font-bold text-white">CloudLock</h1>
            </div>
            <h2 className="text-xl font-semibold mb-4">Welcome, {user.email}</h2>
            <button
              onClick={handleLogout}
              disabled={isLoading}
              className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 transform hover:-translate-y-0.5 shadow-md hover:shadow-lg"
            >
              {isLoading ? "Signing out..." : "Sign Out"}
            </button>
          </div>
        ) : (
          <div className="w-full max-w-md">
            {/* Login Form Card */}
            <div className="neo-card p-6 shadow-neo transition-all duration-300 hover:shadow-card-hover border-[3px] border-solid border-[#1e90ff]">
              <div className="flex items-center justify-center gap-2 mb-6">
                <Lock className="h-6 w-6 text-blue-500" />
                <h1 className="text-2xl font-bold text-white">CloudLock</h1>
              </div>
              <LoginForm />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
