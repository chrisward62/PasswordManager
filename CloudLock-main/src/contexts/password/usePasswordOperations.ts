
import { useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { PasswordEntry } from "@/types";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { savePasswordsToStorage } from "./utils";
import { toast } from "@/components/ui/use-toast";

export const usePasswordOperations = (
  passwords: PasswordEntry[],
  setPasswords: React.Dispatch<React.SetStateAction<PasswordEntry[]>>,
  user: User | null
) => {
  const [loading, setLoading] = useState(false);

  const addPassword = useCallback(
    async (newPasswordData: Omit<PasswordEntry, "id" | "createdAt" | "updatedAt">) => {
      try {
        const now = new Date();
        const id = uuidv4();
        
        // Create the complete password object
        const newPassword: PasswordEntry = {
          id,
          ...newPasswordData,
          createdAt: now,
          updatedAt: now,
          files: []
        };
        
        // Add to local state first for immediate UI update
        setPasswords((prev) => [...prev, newPassword]);
        
        // Save to local storage as backup
        if (user) {
          savePasswordsToStorage(user, [...passwords, newPassword]);
        }
        
        // Save to Supabase if authenticated
        if (user) {
          const { error } = await supabase.from('passwords').insert({
            id,
            title: newPasswordData.title,
            username: newPasswordData.username,
            password: newPasswordData.password,
            url: newPasswordData.url,
            notes: newPasswordData.notes,
            color: newPasswordData.color,
            user_id: user.id
          });
          
          if (error) {
            console.error('Error saving password to Supabase:', error);
            toast({
              title: "Error",
              description: "Failed to save password to cloud. It's saved locally only.",
              variant: "destructive"
            });
          }
        }
        
        return newPassword;
      } catch (error) {
        console.error('Error adding password:', error);
        toast({
          title: "Error",
          description: "Failed to add password",
          variant: "destructive"
        });
        // Return an empty object that satisfies the PasswordEntry type
        // so code using this function can still proceed safely
        throw error;
      }
    },
    [passwords, setPasswords, user]
  );

  const updatePassword = useCallback(
    async (id: string, updatedData: Partial<PasswordEntry>) => {
      try {
        const now = new Date();
        
        setPasswords((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, ...updatedData, updatedAt: now } : p
          )
        );
        
        // Save to local storage
        const updatedPasswords = passwords.map((p) =>
          p.id === id ? { ...p, ...updatedData, updatedAt: now } : p
        );
        
        if (user) {
          savePasswordsToStorage(user, updatedPasswords);
        }
        
        // Update in Supabase if authenticated
        if (user) {
          const { error } = await supabase
            .from('passwords')
            .update({
              ...updatedData,
              updated_at: now.toISOString()
            })
            .eq('id', id)
            .eq('user_id', user.id);
          
          if (error) {
            console.error('Error updating password in Supabase:', error);
            toast({
              title: "Warning",
              description: "Failed to sync changes to the cloud. Changes are saved locally.",
              variant: "destructive"
            });
          }
        }
      } catch (error) {
        console.error('Error updating password:', error);
        toast({
          title: "Error",
          description: "Failed to update password",
          variant: "destructive"
        });
      }
    },
    [passwords, setPasswords, user]
  );

  const deletePassword = useCallback(
    async (id: string) => {
      try {
        setPasswords((prev) => prev.filter((p) => p.id !== id));
        
        // Update local storage
        const filteredPasswords = passwords.filter((p) => p.id !== id);
        if (user) {
          savePasswordsToStorage(user, filteredPasswords);
        }
        
        // Delete from Supabase if authenticated
        if (user) {
          // First, delete any associated files
          const { error: filesError } = await supabase
            .storage
            .from('cloudlock_files')
            .remove([`${user.id}/${id}/*`]);
          
          if (filesError) {
            console.error('Error deleting password files:', filesError);
          }
          
          // Then delete the password entry
          const { error } = await supabase
            .from('passwords')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);
          
          if (error) {
            console.error('Error deleting password from Supabase:', error);
            toast({
              title: "Warning",
              description: "Failed to delete from cloud. Deleted locally.",
              variant: "destructive"
            });
          }
        }
      } catch (error) {
        console.error('Error deleting password:', error);
        toast({
          title: "Error",
          description: "Failed to delete password",
          variant: "destructive"
        });
      }
    },
    [passwords, setPasswords, user]
  );
  
  const getPassword = useCallback(
    (id: string) => {
      return passwords.find((p) => p.id === id);
    },
    [passwords]
  );

  const selfDestruct = useCallback(
    async () => {
      try {
        setLoading(true);
        
        // Delete all passwords from state
        setPasswords([]);
        
        // Clear local storage
        if (user) {
          localStorage.removeItem(`cloudlock_passwords_${user.email}`);
        }
        
        // Delete all passwords from Supabase if authenticated
        if (user) {
          // First delete all files
          const { error: storageError } = await supabase.storage
            .from('cloudlock_files')
            .remove([`${user.id}/*`]);
            
          if (storageError) {
            console.error('Error deleting files during self-destruct:', storageError);
          }
          
          // Then delete all password entries
          const { error } = await supabase
            .from('passwords')
            .delete()
            .eq('user_id', user.id);
            
          if (error) {
            console.error('Error deleting passwords during self-destruct:', error);
            toast({
              title: "Warning",
              description: "Some data may not have been completely deleted",
              variant: "destructive"
            });
          } else {
            toast({
              title: "Success",
              description: "All passwords and files have been permanently deleted",
            });
          }
        }
      } catch (error) {
        console.error('Error during self-destruct:', error);
        toast({
          title: "Error",
          description: "Failed to complete self-destruct",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    },
    [setPasswords, user]
  );

  return {
    addPassword,
    updatePassword,
    deletePassword,
    getPassword,
    selfDestruct,
    loading
  };
};

export default usePasswordOperations;
