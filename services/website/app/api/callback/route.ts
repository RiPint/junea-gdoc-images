import { handleAuth, withAuth } from '@workos-inc/authkit-nextjs';
import { NextRequest, NextResponse } from 'next/server';
import PostHogClient from '@/lib/posthog';

// Custom handler to identify users with PostHog after authentication
async function handleAuthWithPostHog(request: NextRequest) {
  // First, handle the auth callback with WorkOS
  const response = await handleAuth()(request);
  
  // After successful authentication, identify the user with PostHog
  try {
    const { user } = await withAuth();
    
    if (user) {
      const posthog = PostHogClient();
      
      if (posthog) {
        posthog.identify({
          distinctId: user.id,
          properties: {
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || undefined,
          },
        });
        
        // Ensure the event is sent before continuing
        await posthog.shutdown();
      }
    }
  } catch (error) {
    // User might not be authenticated yet, that's okay
    console.error('PostHog identification error:', error);
  }
  
  return response;
}

export const GET = handleAuthWithPostHog;
