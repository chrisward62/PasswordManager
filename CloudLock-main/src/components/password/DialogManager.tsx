
import { useEffect } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { PasswordEntry } from "@/types";

interface DialogManagerProps {
  isOpen: boolean;
  onClose: () => void;
  chatIsOpen: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function DialogManager({
  isOpen,
  onClose,
  chatIsOpen,
  title,
  description,
  children
}: DialogManagerProps) {
  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => {
        if (!open && chatIsOpen) {
          return;
        }
        if (!open) onClose();
      }}
    >
      <DialogContent 
        className="sm:max-w-md bg-secondary/90 dark:bg-cloudlock-dark text-foreground dark:text-white border-input dark:border-gray-700 max-h-[calc(100vh-2em)] my-[1em] overflow-y-auto"
        onPointerDownOutside={(e) => {
          if (e.target instanceof HTMLElement) {
            const isInsideSheet = e.target.closest('[data-radix-sheet-content]');
            if (isInsideSheet) {
              e.preventDefault();
            }
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-muted-foreground dark:text-gray-400">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
