
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { validateLoginForm } from "../utils/validation";

export function useLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});
  
  const { login, loginWithGoogle, isAuthenticated, sendLoginNotification } = useAuth();
  const { toast } = useToast();

  // Effect to handle successful authentication
  useEffect(() => {
    if (isAuthenticated && formSubmitted) {
      setFormSubmitted(false);
    }
  }, [isAuthenticated, formSubmitted]);

  const validateInputs = () => {
    const { isValid, errors: validationErrors } = validateLoginForm(email, password);
    
    setErrors(validationErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    
    if (!validateInputs()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      await login(email, password);
      
      // Send login notification after successful login
      await sendLoginNotification(email);
      
      toast({
        title: "Login Successful",
        description: "You have been logged in successfully.",
      });
    } catch (error) {
      setErrors({
        ...errors,
        general: typeof error === 'string' ? error : "Authentication failed. Please check your credentials."
      });
      
      toast({
        title: "Login Failed",
        description: typeof error === 'string' ? error : "Please check your email and password.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsGoogleLoading(true);
    setFormSubmitted(true);
    
    try {
      await loginWithGoogle();
      // Note: The user will be redirected, so no need for additional handling here
    } catch (error) {
      toast({
        title: "Google Login Failed",
        description: typeof error === 'string' ? error : "Failed to sign in with Google.",
        variant: "destructive",
      });
      setFormSubmitted(false);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    isLoading,
    isGoogleLoading,
    errors,
    handleSubmit,
    handleGoogleLogin
  };
}
