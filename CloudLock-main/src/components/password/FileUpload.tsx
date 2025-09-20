
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { UploadCloud, FileText, Trash2 } from "lucide-react";
import { PasswordFile } from "@/types";
import { bytesToSize } from "@/utils/fileUtils";

interface FileUploadProps {
  files: PasswordFile[];
  onUpload: (file: File) => Promise<void>;
  onDelete: (fileId: string) => Promise<void>;
}

export function FileUpload({ files, onUpload, onDelete }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }
    
    const file = e.target.files[0];
    setUploading(true);
    
    try {
      await onUpload(file);
    } finally {
      setUploading(false);
      // Reset the input value so the same file can be uploaded again if needed
      e.target.value = '';
    }
  };
  
  const handleDelete = async (fileId: string) => {
    await onDelete(fileId);
  };
  
  // Group files by type for better organization
  const groupFilesByType = () => {
    const groups: Record<string, PasswordFile[]> = {};
    
    files.forEach(file => {
      const type = file.type.split('/')[0] || 'other';
      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(file);
    });
    
    return groups;
  };
  
  const fileGroups = groupFilesByType();
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Attachments</h3>
        <Button
          type="button"
          variant="outline"
          className="text-xs h-8"
          disabled={uploading}
        >
          <label className="flex items-center cursor-pointer">
            <UploadCloud className="mr-1 h-4 w-4" />
            {uploading ? "Uploading..." : "Upload"}
            <input
              type="file"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
        </Button>
      </div>
      
      {files.length > 0 ? (
        <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
          {Object.entries(fileGroups).map(([type, groupFiles]) => (
            <div key={type} className="space-y-1">
              {groupFiles.map(file => (
                <div key={file.id} className="flex items-center justify-between bg-cloudlock-darker rounded p-2">
                  <div className="flex items-center space-x-2 overflow-hidden">
                    <FileText className="h-4 w-4 text-blue-400 flex-shrink-0" />
                    <div className="overflow-hidden">
                      <p className="text-xs font-medium truncate" title={file.name}>
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {bytesToSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 hover:bg-red-900/50"
                      onClick={() => handleDelete(file.id)}
                      title="Delete file"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-center text-gray-400 py-2">
          No files attached
        </p>
      )}
    </div>
  );
}
