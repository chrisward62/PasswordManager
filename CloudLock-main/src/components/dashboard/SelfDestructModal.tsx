
import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { usePasswords } from "@/contexts/PasswordContext";

interface SelfDestructModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SelfDestructModal({ isOpen, onClose }: SelfDestructModalProps) {
  const [step, setStep] = useState<"warning" | "countdown" | "completed">("warning");
  const [countdown, setCountdown] = useState(30);
  const { selfDestruct } = usePasswords();
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (step === "countdown" && isOpen) {
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownRef.current as NodeJS.Timeout);
            selfDestruct();
            setStep("completed");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, [step, isOpen, selfDestruct]);

  const handleStartDestruct = () => {
    setStep("countdown");
  };

  const handleCancel = () => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    setStep("warning");
    setCountdown(30);
    onClose();
  };

  const handleClose = () => {
    if (step === "completed") {
      setStep("warning");
    }
    handleCancel();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-cloudlock-dark text-white dark:text-white light:text-gray-800 border-gray-700">
        {step === "warning" && (
          <>
            <DialogHeader className="flex flex-col items-center text-center">
              <AlertTriangle className="h-12 w-12 text-red-500 mb-2" />
              <DialogTitle className="text-red-500 text-xl">Emergency Self-Destruct</DialogTitle>
            </DialogHeader>
            <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-4 my-4">
              <p className="text-red-400 font-medium dark:text-red-400 light:text-red-600">Warning: This action cannot be undone</p>
              <ul className="mt-3 space-y-2 text-white/90 dark:text-white/90 light:text-gray-700 ml-5 list-disc">
                <li>Delete all stored passwords</li>
                <li>Remove access from all devices</li>
                <li>Clear all cloud backups</li>
              </ul>
            </div>
            
            <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-4 my-4 flex items-center">
              <ShieldAlert className="text-blue-400 h-5 w-5 mr-3 flex-shrink-0" />
              <span className="dark:text-white light:text-gray-700">2FA verification required before proceeding</span>
            </div>
            
            <div className="flex justify-between mt-4">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleStartDestruct}>
                Activate Self-Destruct
              </Button>
            </div>
          </>
        )}
        
        {step === "countdown" && (
          <>
            <DialogHeader className="flex flex-col items-center text-center">
              <AlertTriangle className="h-12 w-12 text-red-500 mb-2" />
              <DialogTitle className="text-red-500 text-xl">Emergency Self-Destruct</DialogTitle>
            </DialogHeader>
            
            <div className="flex flex-col items-center my-8">
              <div className="countdown-container">
                <div className="spinner-loader">
                  <div className="countdown-number">
                    <span className="text-3xl font-bold dark:text-white light:text-gray-800">{countdown}</span>
                  </div>
                </div>
              </div>
              <p className="mt-6 text-lg dark:text-white light:text-gray-800">Self-destruct will execute in {countdown} seconds</p>
            </div>
            
            <Button 
              className="w-full" 
              variant="outline" 
              onClick={handleCancel}
            >
              Cancel Self-Destruct
            </Button>
          </>
        )}
        
        {step === "completed" && (
          <>
            <DialogHeader className="flex flex-col items-center text-center">
              <AlertTriangle className="h-12 w-12 text-red-500 mb-2" />
              <DialogTitle className="text-red-500 text-xl">Self-Destruct Activated</DialogTitle>
            </DialogHeader>
            
            <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-4 my-6">
              <p className="text-center dark:text-white light:text-gray-800">
                All passwords and data have been permanently deleted from all devices.
              </p>
            </div>
            
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
