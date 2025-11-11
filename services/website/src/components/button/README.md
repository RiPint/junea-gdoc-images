# Button

A reusable button component with multiple variants and sizes.

## Props

- `variant`: 'primary' | 'secondary' | 'danger' (default: 'primary')
- `size`: 'sm' | 'md' | 'lg' (default: 'md')
- Extends all native button HTML attributes

## Usage

```tsx
<Button variant="primary" size="md">Click me</Button>
<Button variant="danger" onClick={handleDelete}>Delete</Button>
```

