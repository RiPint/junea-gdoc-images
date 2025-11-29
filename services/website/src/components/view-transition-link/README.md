# ViewTransitionLink

A Link component that triggers the View Transitions API for smooth page transitions.

## Usage

```tsx
import { ViewTransitionLink } from '@/components/view-transition-link/view-transition-link';

<ViewTransitionLink href="/about">
  Go to About
</ViewTransitionLink>
```

## Features

- Wraps next-intl's Link component
- Triggers `document.startViewTransition()` on navigation
- Falls back to normal navigation if API not supported
- Preserves modifier key behavior (ctrl+click, etc.)
