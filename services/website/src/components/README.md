# Shared Components

This directory contains reusable components used across multiple pages in the website service.

## Organization

Components are organized by type:

- **`/ui`** - Generic UI components (buttons, cards, modals, dialogs, etc.)
- **`/forms`** - Form-related components (input fields, selects, checkboxes, etc.)
- **`/layout`** - Layout components (navigation, footer, headers, sidebars, etc.)
- **Root level** - Utility components that don't fit specific categories (e.g., locale-switcher)

## Guidelines

- All component folders MUST include a README.md
- Use lowercase-with-dashes naming (e.g., `user-profile/user-profile.tsx`)
- Main component file must match folder name exactly
- NEVER use `index.tsx`
- Each component should have ONE clear responsibility
- Components must not exceed 150 lines

## Page-Specific Components

For components used only on specific pages, use:
`/app/[locale]/{page}/_components/{component-name}/`

