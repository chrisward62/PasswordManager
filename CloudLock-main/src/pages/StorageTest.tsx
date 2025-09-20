
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Header } from "@/components/layout/Header";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { AuthStatusIndicator } from "@/components/storage/AuthStatusIndicator";
import { toast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

// Component: StorageTestPage
// Renders the S3 Operations Test UI as a React/TypeScript component
const StorageTestPage: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  // State: User ID for S3 operations
  const [userId, setUserId] = useState<string>('');
  // State: File name for upload/delete
  const [fileName, setFileName] = useState<string>('test-file.txt');
  // State: File content for upload
  const [fileContent, setFileContent] = useState<string>('This is a test file to verify S3 upload functionality.');
  // State: Main response display (text or JSON)
  const [responseOutput, setResponseOutput] = useState<string>('');
  // State: Debug log entries
  const [logs, setLogs] = useState<Array<{ timestamp: string; message: string; isError: boolean }>>([]);
  // Ref: Debug log container, for scrolling
  const debugRef = useRef<HTMLDivElement>(null);

  // Effect: Scroll debug log to bottom whenever new entry is added
  useEffect(() => {
    if (debugRef.current) {
      debugRef.current.scrollTop = debugRef.current.scrollHeight;
    }
  }, [logs]);

  // Effect: Initialize endpoint and JWT token from localStorage
  useEffect(() => {
    if (isAuthenticated && user) {
      // Only load stored values if authenticated
      setUserId(user.id);
    } else {
      // Reset values when not authenticated
      setFileName('test-file.txt');
      setFileContent('This is a test file to verify S3 upload functionality.');
      setResponseOutput('');
      setLogs([]);
    }
  }, [isAuthenticated, user]);

  // Utility: Append a log entry
  const log = (message: string, isError = false) => {
    const entry = { timestamp: new Date().toLocaleTimeString(), message, isError };
    setLogs(prev => [...prev, entry]);
  };

  // Utility: Clear the response output area
  const clearResponse = () => {
    setResponseOutput('');
  };

  // Utility: Display simple text response (success/error)
  const showResponse = (text: string, isError = false) => {
    clearResponse();
    setResponseOutput(text);
    if (isError) log(text, true);
  };

  // Utility: Display JSON response prettily
  const showJsonResponse = (data: any) => {
    clearResponse();
    const jsonText = JSON.stringify(data, null, 2);
    setResponseOutput(jsonText);
  };

  // Operation: Seed a persistent placeholder file in S3
  const seedPlaceholder = async () => {
    if (!isAuthenticated) {
      showResponse("Please log in first", true);
      return;
    }
    
    setFileName('placeholder.txt');
    setFileContent('Persistent placeholder file');
    await uploadFile();
  };

  // Operation: Delete the placeholder file in S3
  const deletePlaceholder = async () => {
    if (!isAuthenticated) {
      showResponse("Please log in first", true);
      return;
    }
    
    setFileName('placeholder.txt');
    await deleteFile();
  };

  // Operation: Test connection via direct invocation
  const testConnection = async () => {
    if (!isAuthenticated) {
      showResponse("Please log in first", true);
      return;
    }
    
    clearResponse();
    log(`Testing connection to s3-operations edge function`);
    try {
      const { data, error } = await supabase.functions.invoke('s3-operations', {
        body: { 
          operation: 'list',
          userId: userId
        }
      });
      
      if (error) {
        log(`Connection test error: ${error.message}`, true);
        showResponse(`Connection error: ${error.message}`, true);
        return;
      }
      
      log(`Connection successful!`);
      showResponse('Connection successful! Try listing files to see results.');
      
    } catch (err: any) {
      log(`Connection test error: ${err.message}`, true);
      showResponse(`Connection test failed: ${err.message}`, true);
    }
  };

  // Operation: List files in S3 for the current user
  const listFiles = async () => {
    if (!isAuthenticated) {
      showResponse("Please log in first", true);
      return;
    }
    
    clearResponse();
    log(`Listing files for ${userId}`);
    try {
      const { data, error } = await supabase.functions.invoke('s3-operations', {
        body: { 
          operation: 'list',
          userId: userId
        }
      });
      
      if (error) {
        log(`List error: ${error.message}`, true);
        showResponse(`Error listing: ${error.message}`, true);
        return;
      }
      
      log(`List successful`);
      showJsonResponse(data);
    } catch (err: any) {
      log(`List error: ${err.message}`, true);
      showResponse(`Error listing: ${err.message}`, true);
    }
  };

  // Operation: Upload a file to S3
  const uploadFile = async () => {
    if (!isAuthenticated) {
      showResponse("Please log in first", true);
      return;
    }
    
    clearResponse();
    log(`getUploadUrl ➤ ${fileName}`);
    try {
      // Step 1: Get presigned URL
      const { data: presignedData, error: urlError } = await supabase.functions.invoke('s3-operations', {
        body: { 
          operation: 'getUploadUrl',
          userId: userId,
          fileName: fileName,
          contentType: 'text/plain'
        }
      });
      
      if (urlError || !presignedData?.uploadUrl) {
        log(`URL error: ${urlError?.message || 'No upload URL returned'}`, true);
        showResponse(`Failed to get upload URL: ${urlError?.message || 'No URL returned'}`, true);
        return;
      }
      
      log(`Got upload URL: ${presignedData.uploadUrl.substring(0, 50)}...`);

      // Step 2: PUT file to presigned URL
      log('Uploading file via PUT');
      const putRes = await fetch(presignedData.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'text/plain' },
        body: fileContent
      });
      
      log(`PUT status: ${putRes.status}`);
      
      if (!putRes.ok) {
        showResponse(`Upload failed: ${putRes.status} - ${putRes.statusText}`, true);
        return;
      }
      
      showResponse('Upload succeeded');
      toast({
        title: "File Uploaded",
        description: `${fileName} was uploaded successfully.`
      });
    } catch (err: any) {
      log(`Upload error: ${err.message}`, true);
      showResponse(`Error uploading: ${err.message}`, true);
    }
  };

  // Operation: Delete a file from S3
  const deleteFile = async () => {
    if (!isAuthenticated) {
      showResponse("Please log in first", true);
      return;
    }
    
    clearResponse();
    log(`Deleting file ➤ ${fileName}`);
    try {
      const { data, error } = await supabase.functions.invoke('s3-operations', {
        body: { 
          operation: 'delete',
          userId: userId,
          fileName: fileName
        }
      });
      
      if (error) {
        log(`Delete error: ${error.message}`, true);
        showResponse(`Error deleting: ${error.message}`, true);
        return;
      }
      
      log(`Delete successful`);
      showJsonResponse(data);
      toast({
        title: "File Deleted",
        description: `${fileName} was deleted successfully.`
      });
    } catch (err: any) {
      log(`Delete error: ${err.message}`, true);
      showResponse(`Error deleting: ${err.message}`, true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container py-6 space-y-6">
        {/* Page title */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">S3 Storage Test</h1>
        </div>

        {/* Authentication Status Indicator */}
        <AuthStatusIndicator 
          isAuthenticated={isAuthenticated} 
          authLoading={isLoading} 
          user={user} 
        />

        <div className="grid gap-6">
          {/* Configuration section */}
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">  
              <div className="grid gap-2">
                <Label htmlFor="userId">User ID:</Label>
                <Input 
                  id="userId" 
                  value={userId} 
                  onChange={e => setUserId(e.target.value)} 
                  className="font-mono text-sm"
                  disabled={!isAuthenticated}
                />
              </div>
            </CardContent>
          </Card>

          {/* Test operations section */}
          <Card>
            <CardHeader>
              <CardTitle>Test Operations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button onClick={testConnection} variant="outline" disabled={!isAuthenticated}>Test Connection</Button>
                <Button onClick={listFiles} variant="outline" disabled={!isAuthenticated}>List Files</Button>
                <Button onClick={uploadFile} variant="outline" disabled={!isAuthenticated}>Upload File</Button>
                <Button onClick={deleteFile} variant="outline" disabled={!isAuthenticated}>Delete File</Button>
                <Button onClick={seedPlaceholder} variant="outline" disabled={!isAuthenticated}>Seed Placeholder</Button>
                <Button onClick={deletePlaceholder} variant="outline" disabled={!isAuthenticated}>Delete Placeholder</Button>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="fileName">File Name:</Label>
                <Input 
                  id="fileName"
                  value={fileName}
                  onChange={e => setFileName(e.target.value)}
                  className="font-mono text-sm"
                  disabled={!isAuthenticated}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="fileContent">File Content:</Label>
                <Textarea
                  id="fileContent"
                  value={fileContent}
                  onChange={e => setFileContent(e.target.value)}
                  className="font-mono text-sm h-24"
                  disabled={!isAuthenticated}
                />
              </div>
            </CardContent>
          </Card>

          {/* Response output section */}
          <Card>
            <CardHeader>
              <CardTitle>Response</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-secondary/30 rounded-md p-4 font-mono text-sm overflow-x-auto max-h-60 overflow-y-auto whitespace-pre-wrap border border-border">
                {isAuthenticated ? 
                  (responseOutput || <span className="text-muted-foreground">Response will appear here</span>) :
                  <span className="text-muted-foreground">Please log in to see responses</span>
                }
              </pre>
            </CardContent>
          </Card>

          {/* Debug log section */}
          <Card>
            <CardHeader>
              <CardTitle>Debug Log</CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                ref={debugRef} 
                className="bg-secondary/30 rounded-md p-4 font-mono text-xs h-40 overflow-y-auto border border-border"
              >
                {isAuthenticated ? (
                  logs.length > 0 ? (
                    logs.map((entry, idx) => (
                      <div key={idx} className={`${entry.isError ? 'text-destructive' : ''}`}>
                        <span className="opacity-70">[{entry.timestamp}]</span> {entry.message}
                      </div>
                    ))
                  ) : (
                    <span className="text-muted-foreground">Log entries will appear here</span>
                  )
                ) : (
                  <span className="text-muted-foreground">Please log in to see debug logs</span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default StorageTestPage;
