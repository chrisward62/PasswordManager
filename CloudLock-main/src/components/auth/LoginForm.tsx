
import { useState, useEffect } from "react";
import { SignupForm } from "./SignupForm";
import { useLoginForm } from "./hooks/useLoginForm";
import { LoginFormFields } from "./components/LoginFormFields";
import { LoginFormButtons } from "./components/LoginFormButtons";

export function LoginForm() {
  const [showLoginForm, setShowLoginForm] = useState(true);
  const {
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
  } = useLoginForm();

  useEffect(() => {
    // Reset form state when toggling between login and signup
    if (showLoginForm) {
      // Form state reset
    }
  }, [showLoginForm]);

  const toggleForm = () => {
    setShowLoginForm(!showLoginForm);
    // Reset form fields and errors when toggling
    setEmail("");
    setPassword("");
  };

  // Show SignupForm if not on login form
  if (!showLoginForm) {
    return <SignupForm onToggleForm={toggleForm} />;
  }

  return (
    <div className="w-full max-w-md px-8">
      <div className="text-center mb-8">
        <p className="text-gray-400 mt-2">Secure your digital life with next-generation password management.</p>
        <p className="text-white mt-2">Sign in to your account</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <LoginFormFields
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          errors={errors}
        />
        
        <LoginFormButtons
          isLoading={isLoading}
          isGoogleLoading={isGoogleLoading}
          handleGoogleLogin={handleGoogleLogin}
        />
      </form>
      
      <div className="mt-6 text-center">
        <p className="text-gray-400">
          Don't have an account? <button onClick={toggleForm} className="text-blue-400 hover:underline">Sign up</button>
        </p>
      </div>
    </div>
  );
}
