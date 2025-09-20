
import { useState } from "react";
import { PasswordEntry, PasswordFile } from "@/types";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { toast as sonnerToast } from "sonner";
import { v4 as uuidv4 } from "uuid";

export function useFileOperations(
  passwords: PasswordEntry[],
  setPasswords: React.Dispatch<React.SetStateAction<PasswordEntry[]>>,
  user: User | null
) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const uploadFile = async (passwordId: string, file: File) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to upload files.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      // First upload the file to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${uuidv4()}.${fileExt}`;
      const filePath = `${user.id}/${passwordId}/${fileName}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('cloudlock_files')
        .upload(filePath, file);
        
      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        toast({
          title: "Upload Failed",
          description: "There was an error uploading your file.",
          variant: "destructive",
        });
        return;
      }
      
      // Get the public URL for the file
      const { data: { publicUrl } } = supabase.storage
        .from('cloudlock_files')
        .getPublicUrl(filePath);
        
      // Create a new file entry
      const now = new Date();
      const newFile: PasswordFile = {
        id: uuidv4(),
        name: file.name,
        size: file.size,
        type: file.type,
        url: publicUrl,
        createdAt: now,
      };
      
      // Update the password entry with the new file
      setPasswords(prev => 
        prev.map(p => {
          if (p.id === passwordId) {
            return {
              ...p,
              files: [...(p.files || []), newFile],
              updatedAt: now
            };
          }
          return p;
        })
      );
      
      // Update password in Supabase to include file reference
      const password = passwords.find(p => p.id === passwordId);
      if (password) {
        const { error } = await supabase
          .from('passwords')
          .update({
            updated_at: now.toISOString(),
            files: [...(password.files || []), {
              id: newFile.id,
              name: newFile.name,
              size: newFile.size,
              type: newFile.type,
              url: publicUrl,
              created_at: now.toISOString()
            }]
          })
          .eq('id', passwordId)
          .eq('user_id', user.id);
          
        if (error) {
          console.error('Error updating password with file reference:', error);
          sonnerToast.error("Failed to update password in cloud", {
            description: "Your file is uploaded but not linked properly."
          });
        }
      }
      
      toast({
        title: "File Uploaded",
        description: `${file.name} has been attached to your password.`,
      });
    } catch (error) {
      console.error('Error in uploadFile:', error);
      toast({
        title: "Upload Failed",
        description: "There was an error uploading your file.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const deleteFile = async (passwordId: string, fileId: string) => {
    if (!user) {
      return;
    }

    try {
      // Find the password and file
      const password = passwords.find(p => p.id === passwordId);
      const file = password?.files?.find(f => f.id === fileId);
      
      if (!password || !file) {
        return;
      }
      
      // Extract the file path from the URL
      const url = new URL(file.url);
      const filePath = url.pathname.split('/').slice(2).join('/');
      
      // Delete file from storage
      const { error: deleteError } = await supabase.storage
        .from('cloudlock_files')
        .remove([filePath]);
        
      if (deleteError) {
        console.error('Error deleting file from storage:', deleteError);
        return;
      }
      
      // Update the password entry to remove the file
      const now = new Date();
      const updatedFiles = password.files?.filter(f => f.id !== fileId) || [];
      
      setPasswords(prev => 
        prev.map(p => {
          if (p.id === passwordId) {
            return {
              ...p,
              files: updatedFiles,
              updatedAt: now
            };
          }
          return p;
        })
      );
      
      // Update the password in Supabase
      const { error } = await supabase
        .from('passwords')
        .update({
          updated_at: now.toISOString(),
          files: updatedFiles.map(f => ({
            id: f.id,
            name: f.name,
            size: f.size,
            type: f.type,
            url: f.url,
            created_at: f.createdAt.toISOString()
          }))
        })
        .eq('id', passwordId)
        .eq('user_id', user.id);
        
      if (error) {
        console.error('Error updating password after file deletion:', error);
        sonnerToast.error("Failed to update password in cloud", {
          description: "The file was removed but the record might not be updated properly."
        });
      }
      
      toast({
        title: "File Deleted",
        description: `${file.name} has been removed.`,
      });
    } catch (error) {
      console.error('Error in deleteFile:', error);
      toast({
        title: "Deletion Failed",
        description: "There was an error deleting your file.",
        variant: "destructive",
      });
    }
  };

  return {
    uploadFile,
    deleteFile,
    isUploading
  };
}
