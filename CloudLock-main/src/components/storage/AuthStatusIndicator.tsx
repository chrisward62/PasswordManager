
import { RefreshCw, Shield, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { User } from "@supabase/supabase-js";

interface AuthStatusIndicatorProps {
  isAuthenticated: boolean;
  authLoading: boolean;
  user: User | null;
}

export function AuthStatusIndicator({ isAuthenticated, authLoading, user }: AuthStatusIndicatorProps) {
  return (
    <div className="mb-4 p-4 rounded-lg border border-gray-600 bg-cloudlock-darker">
      <div className="flex items-center">
        {authLoading ? (
          <RefreshCw className="animate-spin h-5 w-5 mr-2 text-blue-400" />
        ) : isAuthenticated ? (
          <Shield className="h-5 w-5 mr-2 text-green-500" />
        ) : (
          <Shield className="h-5 w-5 mr-2 text-red-500" />
        )}
        
        <div>
          <p className="font-medium">
            {authLoading ? (
              <span className="text-blue-400">Loading authentication state...</span>
            ) : isAuthenticated ? (
              <span className="text-green-500">✓ Authenticated as {user?.email}</span>
            ) : (
              <span className="text-red-500">✗ Not authenticated</span>
            )}
          </p>
          
          {!isAuthenticated && !authLoading && (
            <div className="mt-2">
              <p className="text-sm text-amber-400 mb-2">
                You need to log in before you can upload files.
              </p>
              <Link to="/">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-blue-900/30 hover:bg-blue-800/50 border-blue-700"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Go to Login Page
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
