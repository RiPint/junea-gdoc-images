# Sidebar Component

A responsive sidebar navigation component with collapsible state.

## Props

- `isCollapsed`: boolean - Controls the expanded/collapsed state
- `onToggle`: () => void - Callback function when the toggle button is clicked

## Usage

```tsx
import { Sidebar } from '@/components/layout/sidebar/sidebar';

function Layout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  return (
    <Sidebar 
      isCollapsed={isCollapsed} 
      onToggle={() => setIsCollapsed(!isCollapsed)} 
    />
  );
}
```

## Features

- Responsive width transition
- Collapsible text labels
- Icon-only mode
- Active state highlighting
- User profile section
- Integrated with next-intl
- Dynamic guest count badge (fetched from `/api/guests/stats`)

