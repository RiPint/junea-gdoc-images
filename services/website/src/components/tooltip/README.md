# Tooltip

Lightweight tooltip component for displaying contextual information on hover/focus.

## Props

- `content`: string - The text to display in the tooltip
- `position`: "top" | "bottom" | "left" | "right" (default: "top")
- `delay`: number - Delay in ms before showing tooltip (default: 200)

## Usage

```tsx
import { Tooltip } from "@/components/tooltip/tooltip";

<Tooltip content="Edit item">
  <button>
    <span className="material-symbols-outlined">edit</span>
  </button>
</Tooltip>
```

## Implementation Notes

- Uses portal to render tooltip in document body (avoids overflow issues)
- Supports keyboard focus for accessibility
- Includes arrow indicator pointing to trigger element
- Follows design system colors (neutral-800 background)
