
---
layout: default
---

# Supabase Edge Function Integration

```typescript
// Supabase Edge Function (simplified)
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const LAMBDA_URL = "https://api.cloud-lock.org/v1/process"; // API Gateway endpoint
const AWS_API_KEY = Deno.env.get("AWS_API_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // CORS preflight handling
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Extract user data and authenticated context
    const { data: { session } } = await supabase.auth.getSession();
    const payload = await req.json();
    
    // Call AWS Lambda via API Gateway with authentication
    const response = await fetch(LAMBDA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": AWS_API_KEY,
        "Authorization": `Bearer ${session?.access_token}`
      },
      body: JSON.stringify({
        ...payload,
        userId: session?.user.id
      })
    });
    
    const data = await response.json();
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: response.status
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
```

<div class="mt-4 bg-gray-100 dark:bg-gray-800 p-4 rounded">
Edge functions serve as the secure bridge between the frontend application and AWS services, handling authentication and request formatting
</div>
