
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  userMessage: string;
  setUserMessage: (message: string) => void;
  sendMessage: (e?: React.FormEvent) => void;
  isLoading: boolean;
}

export function ChatInput({ 
  userMessage, 
  setUserMessage, 
  sendMessage, 
  isLoading 
}: ChatInputProps) {
  return (
    <form 
      className="flex gap-2" 
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation(); // Stop propagation to prevent dialog close
        sendMessage(e);
      }}
      onClick={(e) => {
        // Stop event propagation to parent elements
        e.stopPropagation();
      }}
    >
      <Input
        value={userMessage}
        onChange={(e) => setUserMessage(e.target.value)}
        placeholder="Try: Suggest URL for GitHub..."
        className="flex-1 bg-cloudlock-darker border-gray-700"
        disabled={isLoading}
        onClick={(e) => {
          // Stop click event from propagating to parent elements
          e.stopPropagation();
        }}
        onKeyDown={(e) => {
          // Prevent event bubbling for key events
          e.stopPropagation();
        }}
      />
      <Button 
        type="submit" 
        variant="default"
        disabled={isLoading}
        onClick={(e) => {
          // Stop click event from propagating to parent elements
          e.stopPropagation();
        }}
      >
        {isLoading ? "Thinking..." : "Send"}
      </Button>
    </form>
  );
}
