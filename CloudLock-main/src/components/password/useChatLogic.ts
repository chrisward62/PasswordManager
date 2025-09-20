
import { useState, useEffect } from "react";
import { ChatMessage } from "./types";
import { ColorOption } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { processLocalCommands, processAIResponseForPasswordCommands } from "@/utils/passwordCommandUtils";
import { processResponseForUrls } from "@/utils/urlUtils";
import { sendToClaudeAPI } from "@/services/claudeService";

export function useChatLogic(
  onGeneratePassword: (password: string) => void,
  currentUrl?: string,
  onSuggestUrl?: (url: string) => void,
  onSuggestColor?: (color: ColorOption) => void
) {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hello! I can help you with your password. What would you like to know?" }
  ]);
  const [userMessage, setUserMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const sendMessage = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      // Stop propagation to prevent any parent elements from receiving this event
      e.stopPropagation();
    }
    
    if (!userMessage.trim()) {
      return;
    }
    
    // Add user message to chat
    setChatMessages(prev => {
      return [...prev, { role: "user", content: userMessage }];
    });
    
    // Store message for closure
    const currentMessage = userMessage;
    
    // Clear input immediately
    setUserMessage("");
    
    // Set loading state
    setIsLoading(true);
    
    try {
      // Process local commands first
      const locallyProcessed = processLocalCommands(
        currentMessage,
        onGeneratePassword,
        onSuggestUrl,
        onSuggestColor
      );
      
      // If locally processed, add assistant response without calling API
      if (locallyProcessed) {
        let responseMessage = "I've processed your request.";
        
        // Customize message based on command type
        if (currentMessage.toLowerCase().includes("generate password")) {
          responseMessage = "I've generated a strong password for you. It's now in the password field.";
        } else if (onSuggestUrl && currentMessage.toLowerCase().includes("url")) {
          // Process URL detection and just pass the handlers
          console.log("Processing URL from local command:", currentMessage);
          processResponseForUrls(currentMessage, onSuggestUrl, onSuggestColor);
          responseMessage = "I've updated the URL based on your request.";
        }
        
        setChatMessages(prev => [...prev, { role: "assistant", content: responseMessage }]);
      } 
      // If not locally processed, send to Claude API
      else {
        // Add URL context if available
        let messageToSend = currentMessage;
        if (currentUrl) {
          messageToSend = `${messageToSend}\n\nCurrent URL context: ${currentUrl}`;
        }
        
        // Prepare system context to help with URL and color suggestions
        const contextEnhancedMessages = [...chatMessages];
        contextEnhancedMessages.push({ role: 'user', content: messageToSend });
        
        // Send to Claude API
        console.log("Sending to Claude API:", messageToSend);
        const responseContent = await sendToClaudeAPI(contextEnhancedMessages);
        
        if (!responseContent) {
          throw new Error("Failed to get a response");
        }
        
        // Add response to chat
        setChatMessages(prev => [...prev, { role: "assistant", content: responseContent }]);
        
        // Process password commands in AI response
        console.log("Processing AI response for password commands");
        processAIResponseForPasswordCommands(responseContent, onGeneratePassword);
        
        // Process URL and color suggestions from the response
        console.log("Processing AI response for URL and color suggestions");
        if (onSuggestUrl || onSuggestColor) {
          // This function will try to extract URLs and colors from the response
          // and call the appropriate handlers if it finds any
          processResponseForUrls(responseContent, 
            // Enhanced URL handler
            url => {
              console.log("URL extracted and being processed:", url);
              if (onSuggestUrl) {
                onSuggestUrl(url);
                toast({
                  title: "URL Updated",
                  description: `URL field has been updated to ${url}`,
                });
              }
            }, 
            // Enhanced color handler
            color => {
              console.log("Color extracted and being processed:", color);
              if (onSuggestColor) {
                onSuggestColor(color);
                toast({
                  title: "Color Updated",
                  description: `Card color has been set to ${color}`,
                  duration: 3000,
                });
              }
            }
          );
        }
      }
    } catch (err) {
      console.error("AI assistant error:", err);
      toast({
        title: "Error",
        description: "Something went wrong with the AI assistant",
        variant: "destructive"
      });
      setChatMessages(prev => [
        ...prev, 
        { role: "assistant", content: "I'm sorry, there was an error processing your request. Please try again." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    chatMessages,
    userMessage,
    setUserMessage,
    isLoading,
    sendMessage
  };
}
