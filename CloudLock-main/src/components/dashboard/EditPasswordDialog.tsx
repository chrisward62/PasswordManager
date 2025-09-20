import { useState, useEffect } from "react";
import { usePasswords } from "@/contexts/PasswordContext";
import { PasswordEntry } from "@/types";
import { DialogManager } from "@/components/password/DialogManager";
import { EditPasswordForm } from "@/components/password/EditPasswordForm";

interface EditPasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
  password: PasswordEntry;
}

export function EditPasswordDialog({ isOpen, onClose, password }: EditPasswordDialogProps) {
  const [chatIsOpen, setChatIsOpen] = useState(false);
  const { updatePassword, getPassword } = usePasswords();

  useEffect(() => {
    if (isOpen) {
      // Reset form when dialog opens
    }
  }, [password, isOpen]);

  const handleFormSubmit = (updatedData: Partial<PasswordEntry>) => {
    updatePassword(password.id, updatedData);
    onClose();
  };

  return (
    <DialogManager
      isOpen={isOpen}
      onClose={onClose}
      chatIsOpen={chatIsOpen}
      title="Edit Password"
      description="Make changes to your password entry below."
    >
      <EditPasswordForm
        password={password}
        onSubmit={handleFormSubmit}
        onCancel={onClose}
        chatIsOpen={chatIsOpen}
        setChatIsOpen={setChatIsOpen}
      />
    </DialogManager>
  );
}
