
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Eye, EyeOff, HelpCircle } from "lucide-react";
import { usePasswords } from "@/contexts/PasswordContext";
import { ColorOption } from "@/types";
import { FileUpload } from "@/components/password/FileUpload";
import { colorOptions } from "@/utils/passwordUtils";

interface AddPasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddPasswordDialog({ isOpen, onClose }: AddPasswordDialogProps) {
  const [title, setTitle] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [color, setColor] = useState<ColorOption>("blue");
  const [showPassword, setShowPassword] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  
  const { addPassword, uploadFile } = usePasswords();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !username || !password) {
      return; // Should add proper validation and user feedback
    }
    
    // Create the password first
    const newPassword = await addPassword({
      title,
      username,
      password,
      url: url || undefined,
      notes: notes || undefined,
      color,
    });
    
    // Upload any files after password creation
    if (files.length > 0 && newPassword) {
      for (const file of files) {
        await uploadFile(newPassword.id, file);
      }
    }
    
    // Reset form and close dialog
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setTitle("");
    setUsername("");
    setPassword("");
    setUrl("");
    setNotes("");
    setColor("blue");
    setShowPassword(false);
    setFiles([]);
  };

  const generateStrongPassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_-+=";
    let result = "";
    for (let i = 0; i < 16; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(result);
    setShowPassword(true);
  };

  const handleDialogClose = () => {
    resetForm();
    onClose();
  };

  // Temporary functions for the initial dialog - actual upload happens after password creation
  const handleTempFileUpload = async (file: File) => {
    setFiles(prev => [...prev, file]);
  };
  
  const handleTempFileDelete = async (fileIndex: number) => {
    setFiles(prev => prev.filter((_, index) => index !== fileIndex));
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent className="sm:max-w-md bg-cloudlock-dark text-white border-gray-700">
        <DialogHeader>
          <DialogTitle>Add New Password</DialogTitle>
          <DialogDescription className="text-gray-300">
            Create a new entry for your password vault.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., MACY'S ACCT"
              className="bg-cloudlock-darker border-gray-700 text-white"
              required
            />
          </div>

          <div>
            <Label>Card Color</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {colorOptions.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`w-8 h-8 rounded-full card-${c} ${
                    color === c ? "ring-2 ring-white ring-offset-2 ring-offset-gray-900" : ""
                  }`}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., email@example.com"
              className="bg-cloudlock-darker border-gray-700 text-white"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="password">Password</Label>
              <Button 
                type="button" 
                variant="link" 
                className="text-blue-400 h-auto p-0"
                onClick={generateStrongPassword}
              >
                Generate Strong Password
              </Button>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-cloudlock-darker border-gray-700 text-white pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="url">URL (optional)</Label>
              <button
                type="button" 
                className="text-gray-400 hover:text-blue-400 flex items-center text-xs"
              >
                <HelpCircle size={14} className="mr-1" />
                Need help finding a URL?
              </button>
            </div>
            <Input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://website.com"
              className="bg-cloudlock-darker border-gray-700 text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-cloudlock-darker border-gray-700 text-white"
              placeholder="Add any additional information"
            />
          </div>
          
          <div className="border-t border-gray-700 my-4 pt-4">
            <div className="text-sm font-medium mb-2">Attachments (optional)</div>
            <p className="text-xs text-gray-400 mb-2">
              You can add files to your password entry after creation.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleDialogClose}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
