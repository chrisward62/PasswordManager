
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";
import { generateStrongPassword } from "@/utils/passwordUtils";

interface PasswordInputProps {
  password: string;
  onChange: (password: string) => void;
  showPassword: boolean;
  toggleShowPassword: () => void;
  onGeneratePassword: () => void;
}

export function PasswordInput({
  password,
  onChange,
  showPassword,
  toggleShowPassword,
  onGeneratePassword
}: PasswordInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <Label htmlFor="password">Password</Label>
        <Button 
          type="button" 
          variant="link" 
          className="text-blue-400 h-auto p-0"
          onClick={onGeneratePassword}
        >
          Generate Strong Password
        </Button>
      </div>
      <div className="relative">
        <Input
          id="password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => onChange(e.target.value)}
          className="bg-cloudlock-darker border-gray-700 text-white pr-10"
          required
        />
        <button
          type="button"
          onClick={toggleShowPassword}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}
