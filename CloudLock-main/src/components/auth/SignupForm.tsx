
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Shield, AlertTriangle, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function SignupForm({ onToggleForm }: { onToggleForm: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  
  const { signup, loginWithGoogle, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Password strength requirements
  const [passwordStrength, setPasswordStrength] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false
  });

  useEffect(() => {
    // Update password strength indicators in real-time
    setPasswordStrength({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password)
    });
  }, [password]);

  const validateInputs = () => {
    console.log("SignupForm - Validating inputs");
    const newErrors: {
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};
    let isValid = true;

    // Email validation
    if (!email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    // Password validation
    if (!password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
      isValid = false;
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password = "Password must contain at least one uppercase letter";
      isValid = false;
    } else if (!/[a-z]/.test(password)) {
      newErrors.password = "Password must contain at least one lowercase letter";
      isValid = false;
    } else if (!/\d/.test(password)) {
      newErrors.password = "Password must contain at least one number";
      isValid = false;
    }

    // Confirm password validation
    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords don't match";
      isValid = false;
    }

    console.log("SignupForm - Validation result:", isValid ? "Valid" : "Invalid", newErrors);
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    
    if (!validateInputs()) {
      console.log("SignupForm - Form validation failed");
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log("SignupForm - Attempting signup with:", email);
      await signup(email, password);
      console.log("SignupForm - Signup successful");
      
      // Verify authentication state after signup
      if (!isAuthenticated) {
        console.warn("SignupForm - Authentication state did not update after successful signup");
      }
    } catch (error) {
      console.error("SignupForm - Signup failed:", error);
      setErrors({
        ...errors,
        general: typeof error === 'string' ? error : "Failed to create account"
      });
      
      toast({
        title: "Signup Failed",
        description: typeof error === 'string' ? error : "Please check your information and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md px-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold">Create your account</h2>
        <p className="text-gray-400 mt-2">Sign up for a secure password vault</p>
      </div>
      
      {errors.general && (
        <div className="bg-red-900/30 border border-red-500 text-red-200 rounded-md p-3 mb-6 flex items-start">
          <AlertTriangle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
          <span>{errors.general}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="bg-transparent border-gray-700"
            aria-invalid={!!errors.email}
            data-testid="signup-email"
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a secure password"
              className="bg-transparent border-gray-700 pr-10"
              aria-invalid={!!errors.password}
              data-testid="signup-password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-white"
              onClick={(e) => {
                e.preventDefault();
                setShowPassword(!showPassword);
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
          )}
          
          <div className="mt-2 space-y-1 text-xs">
            <p className={passwordStrength.length ? "text-green-400" : "text-gray-400"}>
              ✓ At least 8 characters
            </p>
            <p className={passwordStrength.uppercase ? "text-green-400" : "text-gray-400"}>
              ✓ At least one uppercase letter
            </p>
            <p className={passwordStrength.lowercase ? "text-green-400" : "text-gray-400"}>
              ✓ At least one lowercase letter
            </p>
            <p className={passwordStrength.number ? "text-green-400" : "text-gray-400"}>
              ✓ At least one number
            </p>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              className="bg-transparent border-gray-700 pr-10"
              aria-invalid={!!errors.confirmPassword}
              data-testid="signup-confirm-password"
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
          )}
        </div>
        
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading}
          data-testid="signup-submit"
        >
          {isLoading ? "Creating account..." : "Create Account"}
        </Button>
      </form>
      
      <div className="mt-6 text-center">
        <p className="text-gray-400">
          Already have an account? <button onClick={onToggleForm} className="text-blue-400 hover:underline">Sign in</button>
        </p>
      </div>
      
      <p className="text-xs text-gray-500 mt-8 text-center">
        By signing up, you agree to our <a href="#" className="text-blue-400">Terms of Service</a> and <a href="#" className="text-blue-400">Privacy Policy</a>
      </p>
    </div>
  );
}
