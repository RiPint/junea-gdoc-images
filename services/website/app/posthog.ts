// app/posthog.ts
import { PostHog } from 'posthog-node'

export default function PostHogClient() {
  // Disable PostHog in local development
  if (process.env.NODE_ENV === 'development') {
    return null
  }
  
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST
  
  if (!apiKey) {
    throw new Error('NEXT_PUBLIC_POSTHOG_KEY environment variable is required')
  }
  
  if (!host) {
    throw new Error('NEXT_PUBLIC_POSTHOG_HOST environment variable is required')
  }
  
  const posthogClient = new PostHog(apiKey, {
    host,
    flushAt: 1,
    flushInterval: 0
  })
  return posthogClient
}
