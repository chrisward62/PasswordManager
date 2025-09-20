
import { useState } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { isValidEmail, getPasswordValidationErrors } from './utils';
import { useNavigate } from 'react-router-dom';

export const useAuthMethods = (setIsLoading: (value: boolean) => void) => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const sendLoginNotification = async (email: string) => {
    try {
      const { error } = await supabase.functions.invoke('sns-notifications', {
        body: { 
          operation: 'sendLoginAlert',
          userEmail: email,
          timestamp: new Date().toISOString(),
          eventType: 'login'
        }
      });
      
      if (error) {
        console.error("Error sending login notification:", error);
        return;
      }
      
      console.log("Login notification sent successfully");
    } catch (error) {
      console.error("Failed to send login notification:", error);
    }
  };

  const signup = async (email: string, password: string) => {
    // Validate inputs
    if (!email) {
      return Promise.reject("Email is required");
    }
    
    if (!isValidEmail(email)) {
      return Promise.reject("Please enter a valid email address");
    }
    
    if (!password) {
      return Promise.reject("Password is required");
    }
    
    // Enhanced password validation
    const passwordErrors = getPasswordValidationErrors(password);
    if (passwordErrors.length > 0) {
      return Promise.reject(passwordErrors[0]);
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // Ensure email confirmation is required
          emailRedirectTo: window.location.origin,
        }
      });
      
      if (error) {
        return Promise.reject(error.message);
      }
      
      toast({
        title: "Account Created",
        description: `Welcome to CloudLock, ${email}. Please verify your email to continue.`,
      });
      
      return Promise.resolve();
    } catch (error) {
      return Promise.reject("Failed to create account");
    }
  };

  const login = async (email: string, password: string) => {
    // Validate input
    if (!email) {
      return Promise.reject("Email is required");
    }
    
    if (!isValidEmail(email)) {
      return Promise.reject("Please enter a valid email address");
    }
    
    if (!password) {
      return Promise.reject("Password is required");
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        return Promise.reject(error.message);
      }
      
      // Check if email is confirmed
      if (data.user && !data.user.email_confirmed_at) {
        await supabase.auth.signOut();
        return Promise.reject("Please verify your email before logging in");
      }
      
      toast({
        title: "Login Successful",
        description: `Welcome back, ${email}`,
      });

      // Send login notification to SNS
      await sendLoginNotification(email);
      
      return Promise.resolve();
    } catch (error) {
      return Promise.reject("Authentication failed");
    }
  };

  const loginWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        }
      });
      
      if (error) {
        toast({
          title: "Login Failed",
          description: error.message,
          variant: "destructive",
        });
        return Promise.reject(error.message);
      }
      
      // No need to resolve promise as OAuth flow will redirect the user
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Failed to login with Google",
        variant: "destructive",
      });
      return Promise.reject("Failed to login with Google");
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error("Error signing out:", error.message);
        toast({
          title: "Logout Failed",
          description: error.message,
          variant: "destructive",
        });
        return;
      }
      
      // Navigate to landing page after successful logout
      navigate("/");
      
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out",
      });
      
    } catch (error) {
      console.error("Error in logout:", error);
      toast({
        title: "Logout Failed",
        description: "An unexpected error occurred during logout",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    signup,
    login,
    loginWithGoogle,
    logout,
    sendLoginNotification
  };
};
