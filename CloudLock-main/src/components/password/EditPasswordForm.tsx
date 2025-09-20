
import { PasswordEntry } from "@/types";
import { PasswordFormFields } from "./form/PasswordFormFields";
import { PasswordFormButtons } from "./form/PasswordFormButtons";
import { usePasswordForm } from "./form/usePasswordForm";
import { FileUpload } from "./FileUpload";
import { usePasswords } from "@/contexts/PasswordContext";

interface EditPasswordFormProps {
  password: PasswordEntry;
  onSubmit: (updatedData: Partial<PasswordEntry>) => void;
  onCancel: () => void;
  chatIsOpen: boolean;
  setChatIsOpen: (isOpen: boolean) => void;
}

export function EditPasswordForm({
  password,
  onSubmit,
  onCancel,
  chatIsOpen,
  setChatIsOpen
}: EditPasswordFormProps) {
  const [formState, formActions, { strength, score }, isSheetInteractionRef] = 
    usePasswordForm({ password, onSubmit, chatIsOpen, onCancel });

  const { updatePassword, uploadFile, deleteFile } = usePasswords();
  
  const handleFileUpload = async (file: File) => {
    await uploadFile(password.id, file);
  };
  
  const handleFileDelete = async (fileId: string) => {
    await deleteFile(password.id, fileId);
  };

  return (
    <form 
      onSubmit={formActions.handleSubmit} 
      className="space-y-6 mt-4"
    >
      <PasswordFormFields 
        formState={formState}
        formActions={formActions}
        strength={strength}
        score={score}
        setChatIsOpen={setChatIsOpen}
      />

      <div className="border-t border-gray-700 my-4 pt-4">
        <FileUpload 
          files={password.files || []} 
          onUpload={handleFileUpload} 
          onDelete={handleFileDelete} 
        />
      </div>

      <PasswordFormButtons 
        chatIsOpen={chatIsOpen}
        setChatIsOpen={setChatIsOpen}
        onCancel={onCancel}
        isSheetInteractionRef={isSheetInteractionRef}
        formActions={formActions}
        currentUrl={formState.updatedUrl}
      />
    </form>
  );
}
