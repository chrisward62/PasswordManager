
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { PasswordCard } from "@/components/dashboard/PasswordCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddPasswordDialog } from "@/components/dashboard/AddPasswordDialog";
import { SelfDestructModal } from "@/components/dashboard/SelfDestructModal";
import { usePasswords } from "@/contexts/PasswordContext";
import { AlertTriangle, Plus, Search, ShoppingBag } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

export default function Dashboard() {
  const [isAddPasswordOpen, setIsAddPasswordOpen] = useState(false);
  const [isSelfDestructOpen, setIsSelfDestructOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { passwords } = usePasswords();

  const handleAddAmazon = () => {
    toast({
      title: "Quick Add Amazon",
      description: "Add your Amazon credentials with one click.",
    });
    // In a real app, this would probably open a specialized form
    setIsAddPasswordOpen(true);
  };

  const filteredPasswords = passwords.filter(
    (password) =>
      password.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      password.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background flex flex-col theme-transition">
      <Header />
      
      <main className="flex-1 px-4 md:px-6 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col space-y-4 md:space-y-0 md:flex-row md:items-center justify-between mb-6 md:gap-4">
            <div className="relative w-full md:max-w-md search-container">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                type="search"
                placeholder="Search passwords..."
                className="pl-10 bg-secondary/70 border-secondary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <Button 
                className="w-full sm:w-auto button-hover-effect shadow-sm"
                onClick={() => setIsAddPasswordOpen(true)}
              >
                <Plus size={16} className="mr-1" /> Add Password
              </Button>
              
              <Button 
                className="w-full sm:w-auto button-hover-effect"
                variant="outline"
                onClick={handleAddAmazon}
              >
                <ShoppingBag size={16} className="mr-1" /> Add Amazon
              </Button>
              
              <Button 
                className="w-full sm:w-auto button-hover-effect"
                variant="destructive"
                onClick={() => setIsSelfDestructOpen(true)}
              >
                <AlertTriangle size={16} className="mr-1" /> Self-Destruct
              </Button>
            </div>
          </div>
          
          {filteredPasswords.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              {filteredPasswords.map((password) => (
                <PasswordCard key={password.id} password={password} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="empty-vault-container max-w-md mx-auto">
                <Lock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                {searchQuery ? (
                  <>
                    <h3 className="text-xl font-medium mb-2">No passwords found</h3>
                    <p className="text-muted-foreground">
                      No passwords match your search "{searchQuery}". Try a different search term.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-medium mb-2">Your vault is empty</h3>
                    <p className="text-muted-foreground mb-6">
                      Add your first password to get started with secure credential storage.
                    </p>
                    <Button onClick={() => setIsAddPasswordOpen(true)} className="button-hover-effect">
                      <Plus size={16} className="mr-1" /> Add Password
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      
      <AddPasswordDialog 
        isOpen={isAddPasswordOpen} 
        onClose={() => setIsAddPasswordOpen(false)} 
      />
      
      <SelfDestructModal 
        isOpen={isSelfDestructOpen} 
        onClose={() => setIsSelfDestructOpen(false)} 
      />
    </div>
  );
}

// Need this for the empty state
function Lock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
