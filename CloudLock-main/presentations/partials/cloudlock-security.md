
---
layout: default
---

# Security Best Practices

<div class="grid grid-cols-2 gap-x-4">
<div>

## Credential Management
- AWS credentials stored in Supabase secrets
- Automatic key rotation policies
- No hardcoded secrets anywhere in codebase

## Authentication Flow
- JWT token validation at API Gateway
- Custom claims for role-based access
- Short TTL for access tokens

</div>
<div>

## IAM Least Privilege
- Lambda execution role with minimal permissions:
  - S3 PutObject for specific bucket paths
  - SNS Publish to specific topics
  - CloudWatch PutMetricData
  - SecretsManager GetSecretValue

## Edge Function Security
- Environment variables encrypted at rest
- CORS headers properly configured
- Input validation before processing

</div>
</div>

<div class="mt-6 p-3 bg-orange-500/10 border-l-4 border-orange-500">
  <strong>Critical Security Mechanism:</strong> Self-destruct protocol leverages AWS SNS to simultaneously notify multiple systems to purge user data and revoke access credentials
</div>
