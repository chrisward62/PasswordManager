
---
theme: default
background: /lovable-uploads/0e75befa-4b1f-463c-a9ca-d9ccdddaf225.png
class: text-center
highlighter: shiki
lineNumbers: false
drawings:
  persist: false
transition: slide-left
title: CloudLock AWS Architecture Flow
mdc: true
---

# 🔒 **CloudLock**

## AWS Architecture & Security Flow

Terrell D. Lemons

<div class="pt-12">
  <span @click="$slidev.nav.next" class="px-2 py-1 rounded cursor-pointer" hover="bg-white bg-opacity-10">
    Press Space for next slide <carbon:arrow-right class="inline"/>
  </span>
</div>

---
layout: center
class: text-center
---

# Current Architecture Flow

<div class="w-full flex justify-center">
  <img src="/lovable-uploads/ec0f3d64-9bb0-4e21-916e-d35de15d5531.png" class="h-100 rounded-xl shadow-xl" />
</div>

---
layout: center
class: text-center
---

# Enhanced Architecture Flow

<div class="w-full flex justify-center">
  <div class="bg-white p-6 rounded-xl shadow-xl">
    <img src="/lovable-uploads/ec0f3d64-9bb0-4e21-916e-d35de15d5531.png" class="h-90 rounded" />
  </div>
</div>

---
layout: default
---

# AWS Integration Flow

```mermaid
sequenceDiagram
    participant User as User
    participant Frontend as React Frontend
    participant Supabase as Supabase Edge Functions
    participant Shield as AWS Shield
    participant WAF as AWS WAF
    participant Gateway as API Gateway
    participant SNS as AWS SNS
    participant Lambda as AWS Lambda
    participant S3 as AWS S3
    participant CloudWatch as CloudWatch

    User->>Frontend: User login/action
    Frontend->>Supabase: Authentication & invoke edge function
    Supabase->>Shield: Protected requests to AWS
    Shield->>WAF: Web Application Firewall filtering
    WAF->>Gateway: API request handling
    Gateway->>SNS: Publish security events (login alerts)
    SNS->>Lambda: Trigger security processing
    Lambda->>CloudWatch: Log security events
    Lambda->>S3: Store encrypted security data
    S3-->>CloudWatch: Log S3 operations
    Lambda-->>Supabase: Return results (if needed)
    Supabase-->>Frontend: Return response to user
```

---
layout: two-cols
---

# AWS Services Explained

## AWS Shield
- DDoS protection service
- Safeguards infrastructure from volumetric attacks
- Provides always-on detection and automatic mitigations

## AWS WAF (Web Application Firewall)
- Protects against common web exploits
- Filters malicious traffic before reaching application
- Customizable security rules for edge functions

## API Gateway
- Securely exposes backend services
- Handles authentication, throttling & monitoring
- Routes requests to appropriate services

## AWS SNS (Simple Notification Service)
- Pub/sub messaging for notifications
- Delivers security alerts on login attempts
- Triggers Lambda functions for security processing

::right::

## AWS Lambda
- Serverless compute service
- Processes security events from SNS
- Executes security policies and logging
- Stores security events in S3

## AWS S3 (Simple Storage Service)
- Secure object storage
- Stores encrypted user files
- Maintains access logs and audit trails

## CloudWatch
- Monitoring and observability service
- Logs all service activities
- Provides real-time alerts for security events
- Used by admin for monitoring system health

---
layout: default
---

# Direct Supabase Edge Functions to AWS Flow

<div class="grid grid-cols-2 gap-4 mt-4">
<div>

## Current Implementation
- Supabase Edge Functions connect directly to AWS services
- Edge Functions authenticate with AWS using API keys
- S3 operations managed by Edge Functions
- SNS notifications for security events

</div>
<div>

## Future Implementation
- Add AWS Shield for DDoS protection
- Implement WAF for additional security filtering
- Use API Gateway to centralize and secure access
- Expand CloudWatch monitoring for admin dashboard

</div>
</div>

<div class="pt-6">
  <div class="border border-blue-500 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/20">
    <div class="font-bold">Security Benefits</div>
    <ul class="list-disc list-inside pt-2">
      <li>End-to-end encryption across all services</li>
      <li>Comprehensive logging and monitoring</li>
      <li>Real-time security alerts via SNS</li>
      <li>Defense-in-depth with multiple security layers</li>
    </ul>
  </div>
</div>

---
layout: default
---

# Login Notification System Flow

```mermaid
sequenceDiagram
    participant User
    participant ReactApp as React App
    participant Auth as Supabase Auth
    participant EdgeFunc as sns-notifications Edge Function
    participant SNSTopic as AWS SNS Topic
    participant Email as Email Notification
    participant Mobile as Mobile Alert
    
    User->>ReactApp: Login attempt
    ReactApp->>Auth: Login credentials
    Auth-->>ReactApp: Authentication success
    ReactApp->>EdgeFunc: Send login notification
    Note over ReactApp,EdgeFunc: User email, timestamp, event type
    EdgeFunc->>SNSTopic: Publish login event
    SNSTopic->>Email: Send email notification
    SNSTopic->>Mobile: Send mobile alert
    EdgeFunc-->>ReactApp: Notification sent confirmation
```

<div class="pt-4 text-sm">
The login notification system uses Amazon SNS to distribute alerts through multiple channels when a user successfully logs in, providing real-time security monitoring.
</div>

---
layout: center
class: text-center
---

# Thank You

<div class="text-xl">
Contact: <a href="mailto:lemonsterrell@csu.fulllerton.edu">lemonsterrell@csu.fulllerton.edu</a>
</div>

<div class="pt-12">
  <span class="px-2 py-1">
    CloudLock — Securing your digital identity since 2025
  </span>
</div>

<div class="abs-br m-6">
  <a href="https://github.com/LemonmadeDesigns/cloudlock" target="_blank" class="text-xl icon-btn opacity-50 !border-none">
    <carbon-logo-github />
  </a>
</div>
