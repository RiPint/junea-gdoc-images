'use server';

import { signOut as workosSignOut, withAuth } from '@workos-inc/authkit-nextjs';
import PostHogClient from '@/lib/posthog';

export async function signOut() {
  try {
    // Get the current user before signing out
    const { user } = await withAuth();
    
    if (user) {
      // Capture the sign-out event in PostHog
      const posthog = PostHogClient();
      
      if (posthog) {
        posthog.capture({
          distinctId: user.id,
          event: 'user_signed_out',
          properties: {
            email: user.email,
          },
        });
        
        // Ensure the event is sent before signing out
        await posthog.shutdown();
      }
    }
  } catch (error) {
    // If we can't get the user or track the event, still proceed with sign out
    console.error('PostHog sign-out tracking error:', error);
  }
  
  // Perform the actual sign out
  await workosSignOut();
}

