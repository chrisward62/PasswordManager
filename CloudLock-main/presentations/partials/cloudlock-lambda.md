
---
layout: two-cols
---

# Lambda Handler Logic

```javascript
// Pseudocode for AWS Lambda Handler
exports.handler = async (event, context) => {
  try {
    // 1. Retrieve secrets from AWS Secrets Manager
    const secrets = await getSecrets();
    
    // 2. Establish connection to Supabase
    const supabaseClient = createSupabaseClient(
      secrets.SUPABASE_URL,
      secrets.SUPABASE_SERVICE_ROLE_KEY
    );
    
    // 3. Process the request based on event type
    const result = await processRequest(event, supabaseClient);
    
    // 4. Log successful operation to S3
    await logToS3({
      timestamp: new Date().toISOString(),
      operation: event.operation,
      success: true,
      userId: event.userId
    });
    
    // 5. Return success response
    return {
      statusCode: 200,
      body: JSON.stringify(result)
    };
  } catch (error) {
    // 6. Send alert for critical errors via SNS
    await sendSNSAlert({
      error: error.message,
      operation: event.operation,
      timestamp: new Date().toISOString()
    });
    
    // 7. Log error to S3
    await logToS3({
      timestamp: new Date().toISOString(),
      operation: event.operation,
      success: false,
      error: error.message
    });
    
    // 8. Return error response
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
```

::right::

# Key Functions

- **getSecrets()**: Retrieves sensitive credentials from AWS Secrets Manager
- **processRequest()**: Core business logic based on event type:
  - Password verification
  - Breach detection
  - Dark web monitoring
  - Self-destruct protocol
- **logToS3()**: Records detailed operational logs
- **sendSNSAlert()**: Notifies admins of critical events

<div class="mt-8 bg-blue-500/10 p-4 rounded">
  The AWS Lambda functions follow a consistent pattern of:
  1. Authentication & secret retrieval
  2. Core processing
  3. Comprehensive logging
  4. Error handling with notifications
</div>
