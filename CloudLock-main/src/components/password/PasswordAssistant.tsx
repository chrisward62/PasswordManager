
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import { PasswordAssistantProps } from "./types";
import { useChatLogic } from "./useChatLogic";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { useToast } from "@/hooks/use-toast";

export function PasswordAssistant({ 
  onGeneratePassword, 
  currentUrl, 
  onSuggestUrl,
  onSuggestColor 
}: PasswordAssistantProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { toast } = useToast();
  
  const {
    chatMessages,
    userMessage,
    setUserMessage,
    isLoading,
    sendMessage
  } = useChatLogic(
    onGeneratePassword, 
    currentUrl, 
    onSuggestUrl ? (url: string) => {
      console.log("URL suggestion received in PasswordAssistant:", url);
      if (onSuggestUrl && url) {
        onSuggestUrl(url);
        // Show toast to confirm URL update
        toast({
          title: "URL Updated",
          description: `URL field has been updated to ${url}`,
        });
      }
    } : undefined, 
    onSuggestColor ? (color) => {
      console.log("Color suggestion received in PasswordAssistant:", color);
      if (onSuggestColor && color) {
        onSuggestColor(color);
        // Show toast to confirm color update
        toast({
          title: "Color Updated",
          description: `Card color has been set to ${color}`,
        });
      }
    } : undefined
  );

  useEffect(() => {
    // Track state changes
    console.log("PasswordAssistant sheet state:", isChatOpen);
  }, [isChatOpen]);

  const handleSheetOpenChange = (open: boolean) => {
    setIsChatOpen(open);
    
    // If the sheet is opening and we have a currentUrl, offer help with it
    if (open && currentUrl && currentUrl.trim() !== '') {
      // Optional: Add contextual message when opening with URL
    }
  };

  return (
    <Sheet open={isChatOpen} onOpenChange={handleSheetOpenChange}>
      <SheetTrigger asChild>
        <Button 
          type="button" 
          variant="outline" 
          className="bg-cloudlock-darker border-gray-700 hover:bg-gray-700"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <MessageSquare size={16} className="mr-2" />
          AI Assistant
        </Button>
      </SheetTrigger>
      <SheetContent 
        className="w-[400px] sm:w-[540px] bg-cloudlock-dark border-gray-700"
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        onFocusOutside={(e) => {
          e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          // Allow manual closing via Escape key
        }}
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <SheetHeader>
          <SheetTitle>Password Assistant</SheetTitle>
        </SheetHeader>
        <div className="mt-6 flex flex-col h-[calc(100vh-160px)]">
          <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-1">
            {chatMessages.map((msg, idx) => (
              <ChatMessage key={idx} message={msg} />
            ))}
          </div>
          <div className="border-t border-gray-700 pt-4">
            <ChatInput
              userMessage={userMessage}
              setUserMessage={setUserMessage}
              sendMessage={sendMessage}
              isLoading={isLoading}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
