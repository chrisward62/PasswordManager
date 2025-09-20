
import { ChatMessage as ChatMessageType } from "./types";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  return (
    <div 
      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
    >
      <div 
        className={`max-w-[80%] rounded-lg px-4 py-2 ${
          message.role === 'user' 
            ? 'bg-blue-600 text-white' 
            : 'bg-gray-700 text-white'
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}
