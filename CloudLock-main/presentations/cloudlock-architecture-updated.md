
---
theme: default
background: /lovable-uploads/0e75befa-4b1f-463c-a9ca-d9ccdddaf225.png
class: text-center
highlighter: shiki
lineNumbers: false
drawings:
  persist: false
transition: slide-left
title: CloudLock Updated Architecture
mdc: true
---

# 🔒 **CloudLock**

## Updated Architecture Diagram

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
  <div class="bg-white p-6 rounded-xl shadow-xl">
    <img src="/lovable-uploads/c3733699-b733-455b-b402-d5b6c874fdde.png" class="h-90 rounded" />
  </div>
</div>

---
layout: default
---

# Detailed Architecture Flow

```mermaid
sequenceDiagram
    participant User
    participant ReactApp as React Frontend App
    participant SupabaseAuth as Supabase Authentication
    participant EdgeFunction as Supabase Edge Function (s3-operations)
    participant AWSS3 as AWS S3 Storage
    participant CloudWatch as AWS CloudWatch
    
    User->>ReactApp: Interacts with UI
    
    %% Authentication Flow
    ReactApp->>SupabaseAuth: Authenticate user
    SupabaseAuth-->>ReactApp: Return JWT token
    
    %% File List Flow
    User->>ReactApp: Request file list
    ReactApp->>EdgeFunction: Request files (operation: 'list')
    Note over ReactApp,EdgeFunction: Includes user JWT & userId
    EdgeFunction->>AWSS3: ListObjectsV2Command
    AWSS3-->>EdgeFunction: Return file list
    EdgeFunction->>CloudWatch: Log operation
    EdgeFunction-->>ReactApp: Format & return files
    ReactApp-->>User: Display files
    
    %% Upload Flow
    User->>ReactApp: Select file to upload
    ReactApp->>EdgeFunction: Get presigned URL (operation: 'getUploadUrl')
    EdgeFunction->>AWSS3: Generate S3 presigned URL
    EdgeFunction-->>ReactApp: Return presigned URL
    ReactApp->>AWSS3: Upload file directly using presigned URL
    ReactApp->>EdgeFunction: Confirm upload (optional)
    EdgeFunction->>CloudWatch: Log upload success
    ReactApp-->>User: Display upload success
    
    %% Delete Flow
    User->>ReactApp: Delete file
    ReactApp->>EdgeFunction: Delete request (operation: 'delete')
    EdgeFunction->>AWSS3: DeleteObjectCommand
    AWSS3-->>EdgeFunction: Confirm deletion
    EdgeFunction->>CloudWatch: Log deletion
    EdgeFunction-->>ReactApp: Return success response
    ReactApp-->>User: Update UI, remove file
```

---
layout: two-cols
---

# Frontend Components

<div class="text-sm">

### React Application
- **StorageTest**: Main page component
- **AuthStatusIndicator**: Shows auth state
- **FileUploadSection**: Upload interface
- **FileList**: Display S3 files

### Hooks
- **useS3FileOperations**: Core S3 operations
- **useAuth**: Authentication management

</div>

::right::

# Backend Components

<div class="text-sm">

### Supabase Edge Function
- **s3-operations**: Single edge function handling:
  - File listing (ListObjectsV2Command)
  - Presigned URL generation (PutObjectCommand)
  - File deletion (DeleteObjectCommand)
  
### AWS Components
- **S3 Bucket**: Stores user files
- **CloudWatch**: Logs operations & errors
- **IAM**: Manages permissions

</div>

---
layout: default
---

# Detailed Edge Function Flow

<div class="grid grid-cols-3 gap-4">
<div>

## Request Handling
1. Receive HTTP request
2. Parse operation type:
   - `list`
   - `getUploadUrl`
   - `delete`
3. Extract user ID
4. Validate parameters

</div>
<div>

## Security
1. CORS headers management
2. JWT validation (via Supabase)
3. User-specific path prefixing
   - Files stored under `userId/`
4. Error handling & sanitization

</div>
<div>

## AWS Integration
1. Initialize S3 client with credentials
2. Execute S3 commands:
   - ListObjectsV2Command
   - PutObjectCommand
   - DeleteObjectCommand
3. Format responses for frontend
4. Log operations to CloudWatch

</div>
</div>

<div class="mt-6 bg-blue-500/10 p-3 rounded border border-blue-500/20">
<strong>Security Note:</strong> All user files are stored with the user's ID as prefix, ensuring users can only access their own files. Authentication is handled by Supabase, and the edge function enforces this access control.
</div>

---
layout: default
---

# Data Flow & Security Overview

<div>
  <img src="/lovable-uploads/08364936-de86-4948-b60f-c1aa65575258.png" class="h-60 mx-auto rounded shadow-xl" />
</div>

<div class="grid grid-cols-2 gap-4 mt-4">
<div>

## Authentication Flow
- User logs in via Supabase Auth
- JWT token stored in browser
- Token included with each request
- Edge function verifies token validity
- User ID extracted from token

</div>
<div>

## File Security
- Files namespaced by user ID prefix
- S3 operations limited to user's directory
- Presigned URLs expire after 10 minutes
- CORS restrictions prevent unauthorized access
- CloudWatch logs provide audit trail

</div>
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

