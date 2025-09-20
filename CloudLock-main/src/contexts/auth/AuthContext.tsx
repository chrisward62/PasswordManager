
import React, { createContext, useContext } from "react";
import { useToast } from "@/hooks/use-toast";
import { AuthContextType, AuthProviderProps } from './types';
import { useAuthState } from './useAuthState';
import { useAuthMethods } from './useAuthMethods';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { 
    user, 
    session, 
    isLoading, 
    isAuthenticated,
    setIsLoading
  } = useAuthState();
  
  const { 
    signup, 
    login, 
    loginWithGoogle, 
    logout,
    sendLoginNotification
  } = useAuthMethods(setIsLoading);

  const { toast } = useToast();

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      login, 
      signup, 
      loginWithGoogle,
      logout, 
      isLoading, 
      isAuthenticated,
      sendLoginNotification
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
