
import { Check } from "lucide-react";

interface PasswordStrengthMeterProps {
  password: string;
  strength: string;
  score: number;
}

export function PasswordStrengthMeter({ 
  password, 
  strength, 
  score 
}: PasswordStrengthMeterProps) {
  return (
    <div className="mt-2">
      <div className="flex justify-between text-sm mb-1">
        <span className={
          strength === "Strong" ? "text-green-500" : 
          strength === "Medium" ? "text-yellow-500" : 
          "text-red-500"
        }>
          {strength}
        </span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-1.5">
        <div 
          className={`h-1.5 rounded-full ${
            strength === "Strong" ? "bg-green-500" : 
            strength === "Medium" ? "bg-yellow-500" : 
            "bg-red-500"
          }`} 
          style={{ width: `${score * 20}%` }}
        ></div>
      </div>
      
      <div className="mt-3 space-y-1 text-sm">
        <div className="flex items-center">
          <Check size={14} className={password.length >= 8 ? "text-green-500" : "text-gray-500"} />
          <span className="ml-2">Use at least 8 characters</span>
        </div>
        <div className="flex items-center">
          <Check size={14} className={/[A-Z]/.test(password) ? "text-green-500" : "text-gray-500"} />
          <span className="ml-2">Include uppercase letters</span>
        </div>
        <div className="flex items-center">
          <Check size={14} className={/[a-z]/.test(password) ? "text-green-500" : "text-gray-500"} />
          <span className="ml-2">Include lowercase letters</span>
        </div>
        <div className="flex items-center">
          <Check size={14} className={/[0-9]/.test(password) ? "text-green-500" : "text-gray-500"} />
          <span className="ml-2">Include numbers</span>
        </div>
        <div className="flex items-center">
          <Check size={14} className={/[^A-Za-z0-9]/.test(password) ? "text-green-500" : "text-gray-500"} />
          <span className="ml-2">Include special characters</span>
        </div>
      </div>
    </div>
  );
}
