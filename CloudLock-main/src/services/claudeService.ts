
import { ChatMessage } from "@/components/password/types";
import { supabase } from "@/integrations/supabase/client";

/**
 * Sends messages to the Claude AI service via Supabase Edge Function
 */
export async function sendToClaudeAPI(messages: ChatMessage[]): Promise<string | null> {
  try {
    // Call our Supabase Edge Function to interact with Claude
    const { data, error } = await supabase.functions.invoke('claude-chat', {
      body: {
        messages
      }
    });
    
    if (error) {
      return null;
    }
    
    return data.content;
  } catch (err) {
    return null;
  }
}
