# AuthControls

Client component that renders authentication controls on the locale homepage.

## Props/Interface

None – pulls auth state via `useAuth`.

## Usage

```tsx
<AuthControls />
```

## Implementation Notes

- Uses `useAuth` to detect the signed-in user without forcing redirects.
- Submits the `signOut` server action when the user clicks the sign-out button.
- Shows a dashed placeholder with `signIn` copy when unauthenticated.

