
---
layout: two-cols
---

# Monitoring & Logging

<div class="mb-4">
  <img src="/lovable-uploads/08364936-de86-4948-b60f-c1aa65575258.png" class="h-50 rounded shadow" />
</div>

### CloudWatch Integration

- Real-time monitoring of Lambda executions
- Custom metrics for security events
- Automated alerts for unusual patterns
- Resource usage tracking for scaling

::right::

# S3 Logging Architecture

```plaintext
/logs/
  └── users/
      └── {user_id}/
          ├── actions/
          │   ├── {timestamp}_login.json
          │   ├── {timestamp}_password_update.json
          │   └── {timestamp}_vault_access.json
          │
          └── alerts/
              ├── {timestamp}_breach_detected.json
              ├── {timestamp}_suspicious_access.json
              └── {timestamp}_self_destruct.json
```

### Log Structure

```json
{
  "timestamp": "2025-04-12T15:23:45Z",
  "user_id": "57392d4a-5dc8-4391-8c90-41f3eba845b7",
  "event_type": "password_update",
  "metadata": {
    "ip_address": "203.0.113.42",
    "device": "macOS / Chrome 98.0.4758.102",
    "location": "San Francisco, CA, US"
  },
  "severity": "INFO"
}
```
