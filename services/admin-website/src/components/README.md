# Shared Components

This directory contains reusable components used across multiple pages in the admin website.

## Structure

Components are organized by feature/type:
- `auth-controls/` - Authentication UI components (Sign In/Sign Out buttons)

## Usage

Import shared components using the `@/components` path alias:

```typescript
import { AuthControls } from '@/components/auth-controls/auth-controls';
```

## Guidelines

- Only place components here if they are used in multiple pages
- Page-specific components should go in `/app/{page}/_components/`
- Each component folder should include a `README.md` with documentation

