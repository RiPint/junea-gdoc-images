---
name: junea-analytics
description: "Use when implementing analytics, event tracking, or user behavior tracking. Triggers on: posthog, analytics, tracking, event, capture, user identification."
---

# Junea Analytics (PostHog)

## Overview

- PostHog for analytics and user behavior tracking
- User identification handled automatically via `PostHogIdentifier` component
- Track important user actions as events

## When to Track

Track events for:
- User interactions (button clicks, form submissions, feature usage)
- Content interactions (downloads, shares, favorites)
- Business-critical actions (purchases, subscriptions, conversions)
- Error states that matter for product understanding

## Server-Side Tracking

```typescript
import PostHogClient from '@/app/posthog';

export async function myServerAction() {
  const { user } = await withAuth();

  const posthog = PostHogClient();

  posthog.capture({
    distinctId: user.id,
    event: 'descriptive_event_name',
    properties: {
      key: 'value',
    },
  });

  // CRITICAL: Ensure event is sent before function completes
  await posthog.shutdown();
}
```

## Client-Side Tracking

```typescript
'use client';
import posthog from 'posthog-js';

function MyComponent() {
  const handleAction = () => {
    posthog.capture('descriptive_event_name', {
      key: 'value',
    });
  };

  return <button onClick={handleAction}>Do Something</button>;
}
```

## Event Naming Conventions

- Use `snake_case` (e.g., `user_signed_up`, `project_created`)
- Be descriptive but concise (`form_submitted` not `button_clicked`)
- Group related events with prefixes (`project_created`, `project_updated`, `project_deleted`)
- Avoid generic names (`checkout_completed` not `done`)

## User Identification

- Automatic via `PostHogIdentifier` in root layout
- Sign-in: Users identified with Authentik ID + properties
- Sign-out: Session reset via `posthog.reset()`
- **Do NOT manually call** `posthog.identify()` or `posthog.reset()`

## Best Practices

- Always call `await posthog.shutdown()` in server actions
- Include relevant context in event properties
- Track both success and failure states
- Avoid tracking PII beyond user properties
- Debug mode enabled in `instrumentation-client.ts`
