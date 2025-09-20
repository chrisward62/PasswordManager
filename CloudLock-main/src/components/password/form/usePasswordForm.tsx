
import { useState, useRef, useEffect } from "react";
import { PasswordEntry, ColorOption } from "@/types";
import { evaluatePasswordStrength } from "@/utils/passwordUtils";

export interface PasswordFormState {
  updatedPassword: string;
  updatedUrl: string;
  updatedNotes: string;
  showPassword: boolean;
  selectedColor: ColorOption;
}

export interface PasswordFormActions {
  setUpdatedPassword: (password: string) => void;
  setUpdatedUrl: (url: string) => void;
  setUpdatedNotes: (notes: string) => void;
  setShowPassword: (show: boolean) => void;
  toggleShowPassword: () => void;
  setSelectedColor: (color: ColorOption) => void;
  handleGeneratePassword: () => void;
  handleSuggestUrl: (url: string) => void;
  handleSuggestColor: (color: ColorOption) => void;
  handleSubmit: (e: React.FormEvent) => void;
}

interface UsePasswordFormProps {
  password: PasswordEntry;
  onSubmit: (updatedData: Partial<PasswordEntry>) => void;
  chatIsOpen: boolean;
  onCancel: () => void;
}

export const usePasswordForm = ({
  password,
  onSubmit,
  chatIsOpen,
  onCancel
}: UsePasswordFormProps): [PasswordFormState, PasswordFormActions, ReturnType<typeof evaluatePasswordStrength>, React.MutableRefObject<boolean>] => {
  const [updatedPassword, setUpdatedPassword] = useState(password.password);
  const [updatedUrl, setUpdatedUrl] = useState(password.url || "");
  const [updatedNotes, setUpdatedNotes] = useState(password.notes || "");
  const [showPassword, setShowPassword] = useState(false);
  
  const isSheetInteractionRef = useRef<boolean>(false);
  
  const initialColor = (password.color as ColorOption) || "blue";
  const [selectedColor, setSelectedColor] = useState<ColorOption>(initialColor);

  const toggleShowPassword = () => setShowPassword(!showPassword);

  const handleGeneratePassword = () => {
    const { generateStrongPassword } = require("@/utils/passwordUtils");
    const newPassword = generateStrongPassword();
    setUpdatedPassword(newPassword);
    setShowPassword(true);
  };

  const handleSuggestUrl = (url: string) => {
    setUpdatedUrl(url);
  };
  
  const handleSuggestColor = (color: ColorOption) => {
    // Ensure we're setting a valid color
    if (color && typeof color === 'string') {
      setSelectedColor(color);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSheetInteractionRef.current) {
      return;
    }
    
    if (chatIsOpen) {
      return;
    }
    
    onSubmit({
      password: updatedPassword,
      url: updatedUrl || undefined,
      notes: updatedNotes || undefined,
      color: selectedColor,
    });
  };

  const passwordStrength = evaluatePasswordStrength(updatedPassword);

  return [
    { 
      updatedPassword, 
      updatedUrl, 
      updatedNotes, 
      showPassword, 
      selectedColor 
    },
    {
      setUpdatedPassword,
      setUpdatedUrl,
      setUpdatedNotes,
      setShowPassword,
      toggleShowPassword,
      setSelectedColor,
      handleGeneratePassword,
      handleSuggestUrl,
      handleSuggestColor,
      handleSubmit
    },
    passwordStrength,
    isSheetInteractionRef
  ];
};
