
import { useState, useEffect } from "react";
import { Eye, EyeOff, ExternalLink, Pencil, Trash2, Paperclip } from "lucide-react";
import { PasswordEntry, ColorOption } from "@/types";
import { Button } from "@/components/ui/button";
import { usePasswords } from "@/contexts/PasswordContext";
import { EditPasswordDialog } from "./EditPasswordDialog";
import { getColorBackground } from "@/components/password/ColorPicker";
import { BrandLogo } from "@/components/brand";

interface PasswordCardProps {
  password: PasswordEntry;
}

export function PasswordCard({ password }: PasswordCardProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState<PasswordEntry>(password);
  const { deletePassword, getPassword } = usePasswords();

  // Update the current password when the dialog opens or the password prop changes
  useEffect(() => {
    setCurrentPassword(password);
  }, [password]);

  // Fetch the latest password data when opening the dialog
  useEffect(() => {
    if (isEditDialogOpen) {
      const latestPassword = getPassword(password.id);
      if (latestPassword) {
        setCurrentPassword(latestPassword);
      }
    }
  }, [isEditDialogOpen, password.id, getPassword]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleOpenSite = () => {
    if (password.url) {
      window.open(password.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleDelete = () => {
    deletePassword(password.id);
  };
  
  const handleEditDialogOpen = () => {
    // Fetch the latest password data before opening the dialog
    const latestPassword = getPassword(password.id);
    if (latestPassword) {
      setCurrentPassword(latestPassword);
    }
    setIsEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setIsEditDialogOpen(false);
    
    // After closing, immediately refresh the password data
    const updatedPassword = getPassword(password.id);
    if (updatedPassword) {
      setCurrentPassword(updatedPassword);
    }
  };

  // Ensure we have a valid color or default to "blue"
  const cardColor = (currentPassword.color as ColorOption) || "blue";
  const backgroundColor = getColorBackground(cardColor);
  const hasAttachments = currentPassword.files && currentPassword.files.length > 0;
  
  return (
    <>
      <div 
        className="rounded-lg p-4 text-white relative overflow-hidden transform transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-xl"
        style={{ 
          backgroundColor,
          boxShadow: "0 10px 25px -10px rgba(0,0,0,0.5), 0 10px 20px -15px rgba(0,0,0,0.3)"
        }}
      >
        {/* Diamond pattern overlay */}
        <div className="absolute inset-0 diamond-pattern opacity-40" />
        
        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center">
              <h3 className="text-xl font-bold">{currentPassword.title}</h3>
              {hasAttachments && (
                <Paperclip size={14} className="ml-2 opacity-70" />
              )}
            </div>
            
            {/* Brand logo component - positioned in top right */}
            <div className="flex-shrink-0">
              <BrandLogo url={currentPassword.url} color={cardColor} size="md" />
            </div>
          </div>
          
          <p className="text-sm opacity-90 mb-4">{currentPassword.username}</p>
          
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Password:</span>
              <div className="flex items-center bg-black/30 rounded px-2 py-1">
                <span className="font-mono">
                  {showPassword ? currentPassword.password : "••••••••••"}
                </span>
                <button 
                  onClick={togglePasswordVisibility}
                  className="ml-2 opacity-80 hover:opacity-100"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-between mt-4">
            <div className="flex space-x-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full bg-white/20 hover:bg-white/30"
                onClick={handleEditDialogOpen}
              >
                <Pencil size={16} />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full bg-white/20 hover:bg-white/30"
                onClick={handleDelete}
              >
                <Trash2 size={16} />
              </Button>
            </div>
            {currentPassword.url && (
              <Button
                variant="ghost"
                className="rounded-full bg-white/20 hover:bg-white/30 flex items-center"
                onClick={handleOpenSite}
              >
                Open Site <ExternalLink size={16} className="ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
      
      <EditPasswordDialog 
        isOpen={isEditDialogOpen} 
        onClose={handleEditDialogClose}
        password={currentPassword}
      />
    </>
  );
}
