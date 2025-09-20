
import React, { createContext, useContext, useEffect } from "react";
import { PasswordContextType } from "./types";
import { PasswordEntry } from "@/types";
import { useAuth } from "../AuthContext";
import { useLoadPasswords } from "./useLoadPasswords";
import { usePasswordOperations } from "./usePasswordOperations";
import { useFileOperations } from "./useFileOperations";
import { savePasswordsToStorage } from "./utils";
import { useRealtimeUpdates } from "./useRealtimeUpdates";

const PasswordContext = createContext<PasswordContextType | undefined>(undefined);

export const PasswordProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { passwords, setPasswords, isLoading } = useLoadPasswords(user);
  const { addPassword, updatePassword, deletePassword, getPassword, selfDestruct, loading } = usePasswordOperations(passwords, setPasswords, user);
  const { uploadFile, deleteFile, isUploading } = useFileOperations(passwords, setPasswords, user);
  
  // Set up realtime updates
  useRealtimeUpdates(user, passwords, setPasswords);

  // Save passwords to local storage as backup
  useEffect(() => {
    if (user && !isLoading) {
      savePasswordsToStorage(user, passwords);
    }
  }, [passwords, user, isLoading]);

  const contextValue: PasswordContextType = {
    passwords,
    addPassword,
    updatePassword,
    deletePassword,
    getPassword,
    selfDestruct,
    uploadFile,
    deleteFile
  };

  return (
    <PasswordContext.Provider value={contextValue}>
      {children}
    </PasswordContext.Provider>
  );
};

export const usePasswords = () => {
  const context = useContext(PasswordContext);
  if (context === undefined) {
    throw new Error("usePasswords must be used within a PasswordProvider");
  }
  return context;
};
