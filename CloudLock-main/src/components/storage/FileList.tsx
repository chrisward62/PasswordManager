
import { Button } from "@/components/ui/button";
import { FileText, RefreshCw, Trash2 } from "lucide-react";
import { bytesToSize } from "@/utils/fileUtils";
import { StorageFile } from "@/hooks/useS3FileOperations";

interface FileListProps {
  loading: boolean;
  isAuthenticated: boolean;
  files: StorageFile[];
  handleDelete: (fileName: string) => Promise<void>;
}

export function FileList({ loading, isAuthenticated, files, handleDelete }: FileListProps) {
  if (loading) {
    return (
      <div className="text-center py-8">
        <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
        <p className="mt-2 text-gray-400">Loading files from S3...</p>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return (
      <div className="text-center py-8 border border-dashed border-gray-700 rounded-lg">
        <FileText className="h-8 w-8 mx-auto text-gray-400" />
        <p className="mt-2 text-gray-400">Please log in to view your files.</p>
      </div>
    );
  }
  
  if (files.length === 0) {
    return (
      <div className="text-center py-8 border border-dashed border-gray-700 rounded-lg">
        <FileText className="h-8 w-8 mx-auto text-gray-400" />
        <p className="mt-2 text-gray-400">No files found in your S3 bucket. Upload your first file.</p>
      </div>
    );
  }
  
  return (
    <ul className="space-y-3">
      {files.map((file) => (
        <li key={file.id} className="bg-cloudlock-darker rounded-lg p-3 flex items-center justify-between shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center">
            <FileText className="h-5 w-5 text-blue-400 mr-3" />
            <div>
              <p className="font-medium">{file.name}</p>
              <p className="text-xs text-gray-400">
                {bytesToSize(file.size)} • {new Date(file.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-red-900/30 hover:text-red-400 shadow-sm hover:shadow-md transition-all"
            onClick={() => handleDelete(file.name)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </li>
      ))}
    </ul>
  );
}
