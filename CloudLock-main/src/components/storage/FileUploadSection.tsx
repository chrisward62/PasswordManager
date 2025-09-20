
import { Button } from "@/components/ui/button";
import { UploadCloud, RefreshCw } from "lucide-react";

interface FileUploadSectionProps {
  handleUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  uploading: boolean;
  authLoading: boolean;
  isAuthenticated: boolean;
  loadFiles: () => Promise<void>;
  loading: boolean;
}

export function FileUploadSection({ 
  handleUpload, 
  uploading, 
  authLoading, 
  isAuthenticated,
  loadFiles,
  loading
}: FileUploadSectionProps) {
  return (
    <div className="flex items-center gap-4">
      <Button
        variant="blue"
        className="relative shadow-lg hover:shadow-xl transform transition-all hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none"
        disabled={uploading || authLoading || !isAuthenticated}
      >
        <label className="flex items-center cursor-pointer disabled:cursor-not-allowed">
          <UploadCloud className="mr-2 h-4 w-4" />
          {uploading ? "Uploading..." : "Choose File"}
          <input
            type="file"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading || authLoading || !isAuthenticated}
          />
        </label>
      </Button>
      
      <Button
        variant="outline"
        onClick={loadFiles}
        disabled={loading || authLoading || !isAuthenticated}
        className="shadow-md hover:shadow-lg transform transition-all hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none"
      >
        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
        Refresh
      </Button>
    </div>
  );
}
