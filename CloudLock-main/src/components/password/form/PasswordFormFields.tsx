
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HelpCircle } from "lucide-react";
import { PasswordInput } from "@/components/password/PasswordInput";
import { PasswordStrengthMeter } from "@/components/password/PasswordStrengthMeter";
import { ColorPicker } from "@/components/password/ColorPicker";
import { ColorOption } from "@/types";
import { PasswordFormState, PasswordFormActions } from "./usePasswordForm";
import { useEffect, useRef } from "react";

interface PasswordFormFieldsProps {
  formState: PasswordFormState;
  formActions: PasswordFormActions;
  strength: string;
  score: number;
  setChatIsOpen: (isOpen: boolean) => void;
}

export function PasswordFormFields({
  formState,
  formActions,
  strength,
  score,
  setChatIsOpen
}: PasswordFormFieldsProps) {
  const urlInputRef = useRef<HTMLInputElement>(null);
  const previousUrlRef = useRef<string>(formState.updatedUrl);
  const previousColorRef = useRef<ColorOption>(formState.selectedColor);
  const colorPickerRef = useRef<HTMLDivElement>(null);
  
  // Effect to highlight the URL field when it's updated via AI
  useEffect(() => {
    if (formState.updatedUrl && formState.updatedUrl !== previousUrlRef.current && urlInputRef.current) {
      // Log the URL update for debugging
      console.log("URL input updated:", formState.updatedUrl);
      
      // Briefly highlight the URL field when it's updated
      urlInputRef.current.classList.add('border-blue-500', 'bg-blue-900/30', 'animate-pulse');
      urlInputRef.current.focus();
      urlInputRef.current.select();
      
      // Remove highlight after a delay
      setTimeout(() => {
        if (urlInputRef.current) {
          urlInputRef.current.classList.remove('border-blue-500', 'bg-blue-900/30', 'animate-pulse');
        }
      }, 2000);
      
      previousUrlRef.current = formState.updatedUrl;
    }
  }, [formState.updatedUrl]);

  // Effect to highlight color changes
  useEffect(() => {
    if (formState.selectedColor !== previousColorRef.current && colorPickerRef.current) {
      console.log("Color selection updated:", formState.selectedColor);
      
      // Add visual highlight to color picker
      colorPickerRef.current.classList.add('ring-2', 'ring-blue-500', 'animate-pulse');
      
      // Remove highlight after delay
      setTimeout(() => {
        if (colorPickerRef.current) {
          colorPickerRef.current.classList.remove('ring-2', 'ring-blue-500', 'animate-pulse');
        }
      }, 2000);
      
      previousColorRef.current = formState.selectedColor;
    }
  }, [formState.selectedColor]);

  return (
    <>
      <PasswordInput
        password={formState.updatedPassword}
        onChange={formActions.setUpdatedPassword}
        showPassword={formState.showPassword}
        toggleShowPassword={formActions.toggleShowPassword}
        onGeneratePassword={formActions.handleGeneratePassword}
      />

      <PasswordStrengthMeter
        password={formState.updatedPassword}
        strength={strength}
        score={score}
      />

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label htmlFor="url">URL (optional)</Label>
          <button
            type="button" 
            className="text-gray-400 hover:text-blue-400 flex items-center text-xs"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setChatIsOpen(true);
              setUserMessage("What websites are supported?");
            }}
          >
            <HelpCircle size={14} className="mr-1" />
            Need help finding a URL?
          </button>
        </div>
        <Input
          ref={urlInputRef}
          id="url"
          value={formState.updatedUrl}
          onChange={(e) => formActions.setUpdatedUrl(e.target.value)}
          placeholder="https://website.com"
          className="bg-cloudlock-darker border-gray-700 text-white transition-all duration-300"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea
          id="notes"
          value={formState.updatedNotes}
          onChange={(e) => formActions.setUpdatedNotes(e.target.value)}
          className="bg-cloudlock-darker border-gray-700 text-white"
          placeholder="Add any additional information"
        />
      </div>

      <div ref={colorPickerRef} className="transition-all duration-300 rounded-md p-1">
        <ColorPicker
          selectedColor={formState.selectedColor}
          onColorSelect={(color: ColorOption) => formActions.setSelectedColor(color)}
        />
      </div>
    </>
  );
}

// Helper function to trigger user messages in the chat input
function setUserMessage(message: string): void {
  const chatInput = document.querySelector('input[placeholder="Try: Suggest URL for GitHub..."]') as HTMLInputElement;
  if (chatInput) {
    chatInput.value = message;
    const event = new Event('input', { bubbles: true });
    chatInput.dispatchEvent(event);
    
    setTimeout(() => {
      const sendButton = chatInput.parentElement?.querySelector('button[type="submit"]');
      if (sendButton) {
        (sendButton as HTMLButtonElement).click();
      }
    }, 100);
  }
}
