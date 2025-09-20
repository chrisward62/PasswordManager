
import { PasswordEntry, PasswordFile } from "@/types";

export interface PasswordContextType {
  passwords: PasswordEntry[];
  addPassword: (password: Omit<PasswordEntry, "id" | "createdAt" | "updatedAt">) => Promise<PasswordEntry>;
  updatePassword: (id: string, password: Partial<PasswordEntry>) => void;
  deletePassword: (id: string) => void;
  getPassword: (id: string) => PasswordEntry | undefined;
  selfDestruct: () => void;
  uploadFile: (passwordId: string, file: File) => Promise<void>;
  deleteFile: (passwordId: string, fileId: string) => Promise<void>;
}
