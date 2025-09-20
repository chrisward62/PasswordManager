
import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { toast as sonnerToast } from "sonner";
import { User } from "@supabase/supabase-js";

export interface StorageFile {
  name: string;
  id: string;
  created_at: string;
  updated_at: string;
  last_accessed_at: string;
  size: number;
  mimetype: string;
}

export function useS3FileOperations(user: User | null) {
  const [files, setFiles] = useState<StorageFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load files function
  const loadFiles = useCallback(async () => {
    if (!user) {
      console.log("Cannot load files: User not authenticated");
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      console.log("Requesting files for user:", user.id);
      
      const { data: responseData, error } = await supabase.functions.invoke('s3-operations', {
        body: { 
          operation: 'list',
          userId: user.id
        }
      });
      
      if (error) {
        console.error("Error from S3 operations:", error);
        toast({
          title: "Error loading files",
          description: error.message,
          variant: "destructive"
        });
        setLoading(false);
        return;
      }
      
      console.log("S3 response:", responseData);
      
      // Transform the data to match the StorageFile interface
      const transformedData: StorageFile[] = responseData?.files ? responseData.files.map((file: any) => ({
        name: file.name,
        id: file.id || file.name,
        created_at: file.created_at || new Date().toISOString(),
        updated_at: file.updated_at || new Date().toISOString(),
        last_accessed_at: file.last_accessed_at || new Date().toISOString(),
        size: file.size || 0,
        mimetype: file.mimetype || "application/octet-stream"
      })) : [];
      
      setFiles(transformedData);
      
      // Notify successful loading with sonner toast
      sonnerToast.success("Files loaded", {
        description: `Successfully loaded ${transformedData.length} files`
      });
    } catch (error: any) {
      console.error("Error loading files:", error);
      toast({
        title: "Error loading files",
        description: error?.message || "Failed to load files from S3 storage",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load files on mount and when user changes
  useEffect(() => {
    if (user) {
      loadFiles();
    } else {
      setFiles([]);
    }
  }, [user, loadFiles]);

  // Function to upload a file to AWS S3
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !user) {
      return;
    }
    
    const file = e.target.files[0];
    setUploading(true);
    
    try {
      sonnerToast.loading(`Uploading ${file.name}...`);
      
      // Get presigned URL through the supabase.functions.invoke method
      const { data: presignedData, error: presignedError } = await supabase.functions.invoke('s3-operations', {
        body: { 
          operation: 'getUploadUrl',
          userId: user.id,
          fileName: file.name,
          contentType: file.type
        }
      });
      
      if (presignedError || !presignedData?.uploadUrl) {
        throw new Error(presignedError?.message || 'Failed to get upload URL');
      }
      
      console.log("Got upload URL:", presignedData.uploadUrl);
      
      // Upload directly to S3 using the presigned URL
      const uploadResponse = await fetch(presignedData.uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });
      
      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.statusText}`);
      }
      
      sonnerToast.dismiss();
      toast({
        title: "File uploaded",
        description: `${file.name} has been uploaded successfully.`
      });
      
      // Reload files list after upload
      loadFiles();
    } catch (error: any) {
      console.error("Error uploading file:", error);
      sonnerToast.dismiss();
      toast({
        title: "Upload failed",
        description: error?.message || "Failed to upload file",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      // Reset the input value so the same file can be uploaded again if needed
      e.target.value = "";
    }
  };

  // Function to delete a file from AWS S3
  const handleDelete = async (fileName: string) => {
    if (!user) return;
    
    try {
      sonnerToast.loading(`Deleting ${fileName}...`);
      
      console.log(`Attempting to delete file: ${fileName} for user: ${user.id}`);
      
      // Use supabase.functions.invoke for the delete operation
      const { data, error } = await supabase.functions.invoke('s3-operations', {
        body: { 
          operation: 'delete',
          userId: user.id,
          fileName: fileName
        }
      });
      
      console.log("Delete operation response:", data, "Error:", error);
        
      if (error) {
        sonnerToast.dismiss();
        toast({
          title: "Deletion failed",
          description: error.message,
          variant: "destructive"
        });
        return;
      }
      
      sonnerToast.dismiss();
      toast({
        title: "File deleted",
        description: `${fileName} has been deleted.`
      });
      
      // Update files list after deletion
      setFiles(files.filter(file => file.name !== fileName));
    } catch (error: any) {
      console.error("Error deleting file:", error);
      sonnerToast.dismiss();
      toast({
        title: "Deletion failed",
        description: error?.message || "Failed to delete file",
        variant: "destructive"
      });
    }
  };

  return {
    files,
    uploading,
    loading,
    loadFiles,
    handleUpload,
    handleDelete
  };
}
