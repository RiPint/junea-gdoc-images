# TodoSidebar

Dark-themed sidebar component for managing wedding planning tasks.

## Features

- Header with "À faire" title and completion counter
- Filter dropdown (Vue d'ensemble)
- Add task button with dashed border
- Task list with status indicators
- Status badges: Terminé (green), À faire (red), En cours (yellow)
- Completed tasks show checkmark and strikethrough text

## Usage

```tsx
import { TodoSidebar } from "./_components/todo-sidebar/todo-sidebar";

<TodoSidebar />;
```

## Implementation Notes

- Uses dark background (neutral-700)
- Cream-colored text for contrast
- Status badges match Figma color scheme
- Tasks data is currently hardcoded

