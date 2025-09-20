
---
layout: default
---

# Application Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant EdgeFunction
    participant APIGateway
    participant Lambda
    participant SNS
    participant Supabase
    participant S3

    User->>Frontend: Initiates action
    Frontend->>EdgeFunction: Processes request
    EdgeFunction->>APIGateway: HTTPS request with auth headers
    APIGateway->>Lambda: Triggers function
    Lambda->>Supabase: Query/update data
    Lambda->>S3: Log operation details
    Lambda->>SNS: Send critical alerts
    Lambda-->>APIGateway: Return results
    APIGateway-->>EdgeFunction: Response data
    EdgeFunction-->>Frontend: Process response
    Frontend-->>User: Update UI
```
