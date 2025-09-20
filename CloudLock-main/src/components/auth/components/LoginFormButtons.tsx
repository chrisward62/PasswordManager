
import React from "react";
import { Button } from "@/components/ui/button";

interface LoginFormButtonsProps {
  isLoading: boolean;
  isGoogleLoading: boolean;
  handleGoogleLogin: (e: React.MouseEvent) => Promise<void>;
}

export function LoginFormButtons({
  isLoading,
  isGoogleLoading,
  handleGoogleLogin
}: LoginFormButtonsProps) {
  return (
    <>
      <Button 
        type="submit" 
        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm" 
        disabled={isLoading}
        data-testid="login-submit"
      >
        {isLoading ? "Signing in..." : "Sign in"}
      </Button>
    </>
  );
}
