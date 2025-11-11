# AuthControls

Authentication controls component that displays Sign In button for unauthenticated users and Sign Out button for authenticated users.

## Usage

Uses WorkOS AuthKit for authentication state management and calls the server action for sign out to ensure PostHog tracking.

## Implementation Notes

- Shows loading skeleton while checking auth state
- Links to `/api/login` for sign in (WorkOS redirect)
- Calls `signOut` server action for proper event tracking
- Styled for dark theme (slate colors)

