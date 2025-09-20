
/**
 * Form validation utilities for authentication
 */

export const validateEmail = (email: string): { isValid: boolean; error?: string } => {
  if (!email) {
    return { isValid: false, error: "Email is required" };
  }
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { isValid: false, error: "Please enter a valid email address" };
  }
  
  return { isValid: true };
};

export const validatePassword = (password: string): { isValid: boolean; error?: string } => {
  if (!password) {
    return { isValid: false, error: "Password is required" };
  }
  
  return { isValid: true };
};

export const validateLoginForm = (email: string, password: string) => {
  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password);
  
  const errors: Record<string, string> = {};
  let isValid = true;
  
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error || "Invalid email";
    isValid = false;
  }
  
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error || "Invalid password";
    isValid = false;
  }
  
  return { 
    isValid, 
    errors
  };
};
