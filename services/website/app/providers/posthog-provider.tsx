'use client';

import { useSession } from 'next-auth/react';
import posthog from 'posthog-js';
import { useEffect } from 'react';

export function PostHogIdentifier() {
  const { data: session } = useSession();
  const user = session?.user;

  useEffect(() => {
    // Skip PostHog in development
    if (process.env.NODE_ENV === 'development') {
      return;
    }

    if (user) {
      // Identify the user with PostHog on the client side
      posthog.identify(user.id, {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || undefined,
      });
    } else {
      // Reset PostHog when user logs out
      posthog.reset();
    }
  }, [user]);

  return null;
}

