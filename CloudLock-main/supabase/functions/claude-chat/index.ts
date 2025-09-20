
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    
    // Format messages for Claude API
    const formattedMessages = messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));
    
    // Add system message for password assistant context
    const systemMessage = `
      You are an AI password assistant for CloudLock, a secure password manager.
      Your goal is to help users with:
      1. Suggesting strong passwords
      2. Recommending URLs and website colors for popular sites
      3. Providing password security advice
      4. Answering questions about password management best practices
      
      ALWAYS follow this format for website information:
      1. ALWAYS provide the full URL starting with https://
      2. ALWAYS recommend a specific color from this list: red, orange, amber, yellow, lime, green, emerald, teal, cyan, sky, blue, indigo, violet, purple, fuchsia, pink, rose
      3. ALWAYS phrase your responses like: "For [website name], I recommend using https://[domain].com as your URL. For the card color, I suggest using [color] which matches their brand."
      4. When asked about any website, ALWAYS include both a URL and color recommendation in your response, even if the user only asks about one of them.
      
      Example of correct response format:
      "For Google, I recommend using https://www.google.com as your URL. For the card color, I suggest using blue which matches their brand."
      
      Keep your responses concise and focused on helping with password management.
    `;
    
    // Call Anthropic's Claude API
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-3-haiku-20240307",
        max_tokens: 1000,
        system: systemMessage,
        messages: formattedMessages
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Claude API error: ${response.status} ${errorData.error?.message || "Unknown error"}`);
    }
    
    const claudeResponse = await response.json();
    
    return new Response(
      JSON.stringify({ content: claudeResponse.content[0].text }),
      { 
        headers: { 
          ...corsHeaders,
          "Content-Type": "application/json" 
        } 
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message || "An error occurred while processing your request" }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders,
          "Content-Type": "application/json" 
        } 
      }
    );
  }
});
