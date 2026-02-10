'use server';

import { auth } from '@/lib/auth';
import { updateUserPreferencesSchema } from '@/lib/validation';

export async function getCurrentUser() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    firstName: session.user.firstName,
    lastName: session.user.lastName,
    image: session.user.image,
  };
}

export async function updateUserPreferences(preferences: {
  theme?: 'light' | 'dark' | 'system';
  locale?: string;
}) {
  const parsed = updateUserPreferencesSchema.safeParse(preferences);
  if (!parsed.success) {
    throw new Error('Invalid input');
  }

  const session = await auth();

  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  // Here you would typically save to database
  // Example: await db.update(users).set({ preferences }).where(eq(users.id, session.user.id))

  return {
    success: true,
    userId: session.user.id,
    preferences: parsed.data,
  };
}
