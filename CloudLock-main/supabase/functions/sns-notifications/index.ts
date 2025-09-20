
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { SNSClient, PublishCommand } from "npm:@aws-sdk/client-sns";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const snsClient = new SNSClient({
  region: Deno.env.get("AWS_REGION") || "",
  credentials: {
    accessKeyId: Deno.env.get("AWS_ACCESS_KEY_ID") || "",
    secretAccessKey: Deno.env.get("AWS_SECRET_ACCESS_KEY") || "",
  },
});

interface LoginAlertRequest {
  operation: "sendLoginAlert";
  userEmail: string;
  timestamp: string;
  eventType: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { operation, userEmail, timestamp, eventType } = await req.json() as LoginAlertRequest;

    if (operation !== "sendLoginAlert") {
      return new Response(JSON.stringify({ error: "Invalid operation" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const snsTopicArn = Deno.env.get("SNS_TOPIC_ARN");

    if (!snsTopicArn) {
      console.error("SNS_TOPIC_ARN environment variable is not set");
      return new Response(JSON.stringify({ error: "SNS topic ARN not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Prepare message for SNS
    const message = {
      event: eventType,
      userEmail: userEmail,
      timestamp: timestamp,
      application: "CloudLock Password Manager",
      environment: Deno.env.get("ENVIRONMENT") || "production",
    };

    // Publish message to SNS topic
    const command = new PublishCommand({
      TopicArn: snsTopicArn,
      Subject: `CloudLock: User ${userEmail} logged in`,
      Message: JSON.stringify(message),
    });

    console.log("Publishing message to SNS:", snsTopicArn);
    const result = await snsClient.send(command);
    console.log("SNS message published successfully:", result.MessageId);

    return new Response(JSON.stringify({ 
      success: true, 
      messageId: result.MessageId 
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error) {
    console.error("Error in SNS notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to process request" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
