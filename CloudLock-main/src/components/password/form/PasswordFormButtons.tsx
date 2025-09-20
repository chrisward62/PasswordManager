
import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PasswordAssistant } from "@/components/password/PasswordAssistant";
import { ColorOption } from "@/types";

interface PasswordFormButtonsProps {
  chatIsOpen: boolean;
  setChatIsOpen: (isOpen: boolean) => void;
  onCancel: () => void;
  isSheetInteractionRef: React.MutableRefObject<boolean>;
  formActions: {
    handleGeneratePassword: () => void;
    handleSuggestUrl: (url: string) => void;
    handleSuggestColor: (color: ColorOption) => void;
  };
  currentUrl?: string;
}

export function PasswordFormButtons({
  chatIsOpen,
  setChatIsOpen,
  onCancel,
  isSheetInteractionRef,
  formActions,
  currentUrl
}: PasswordFormButtonsProps) {
  // Track if the sheet/dialog is open to prevent form submission during interactions
  useEffect(() => {
    // When the chat sheet is opened, set the tracking ref to true
    if (chatIsOpen) {
      if (isSheetInteractionRef) {
        isSheetInteractionRef.current = true;
      }
    } else {
      // When chat is closed, wait a bit before allowing form submission again
      // This prevents accidental form submission when closing the chat
      setTimeout(() => {
        if (isSheetInteractionRef) {
          isSheetInteractionRef.current = false;
        }
      }, 100);
    }
  }, [chatIsOpen, isSheetInteractionRef]);
  
  return (
    <div className="flex justify-between">
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (isSheetInteractionRef) {
              isSheetInteractionRef.current = true;
            }
            onCancel();
          }}
          className="bg-cloudlock-darker border-gray-700 hover:bg-gray-700"
        >
          Cancel
        </Button>
        
        <PasswordAssistant
          onGeneratePassword={formActions.handleGeneratePassword}
          currentUrl={currentUrl}
          onSuggestUrl={(url) => {
            formActions.handleSuggestUrl(url);
          }}
          onSuggestColor={(color) => {
            formActions.handleSuggestColor(color);
          }}
        />
      </div>
      
      <Button 
        type="submit"
        onClick={(e) => {
          if (chatIsOpen) {
            e.preventDefault();
          } else if (isSheetInteractionRef && isSheetInteractionRef.current) {
            e.preventDefault();
          }
        }}
      >
        Save
      </Button>
    </div>
  );
}
