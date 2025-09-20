
import React, { useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/contexts/AuthContext";
import { AuthStatusIndicator } from "@/components/storage/AuthStatusIndicator";
import { FileUploadSection } from "@/components/storage/FileUploadSection";
import { FileList } from "@/components/storage/FileList";
import { useS3FileOperations } from "@/hooks/useS3FileOperations";

const S3Storage: React.FC = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { 
    files, 
    uploading, 
    loading, 
    loadFiles, 
    handleUpload, 
    handleDelete 
  } = useS3FileOperations(user);

  // Load files when the component mounts and authentication changes
  useEffect(() => {
    if (isAuthenticated && user) {
      loadFiles();
    }
  }, [isAuthenticated, user, loadFiles]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container py-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">S3 File Storage</h1>
        </div>

        {/* Authentication Status Indicator */}
        <AuthStatusIndicator 
          isAuthenticated={isAuthenticated} 
          authLoading={authLoading} 
          user={user} 
        />

        <div className="grid gap-6">
          {/* File Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Files</CardTitle>
            </CardHeader>
            <CardContent>
              <FileUploadSection
                handleUpload={handleUpload}
                uploading={uploading}
                authLoading={authLoading}
                isAuthenticated={isAuthenticated}
                loadFiles={loadFiles}
                loading={loading}
              />
            </CardContent>
          </Card>

          {/* File List Section */}
          <Card>
            <CardHeader>
              <CardTitle>Your Files</CardTitle>
            </CardHeader>
            <CardContent>
              <FileList
                files={files}
                loading={loading}
                isAuthenticated={isAuthenticated}
                handleDelete={handleDelete}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default S3Storage;
