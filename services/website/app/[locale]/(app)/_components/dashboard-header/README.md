# DashboardHeader

Header component for the wedding planning dashboard.

## Features

- Greeting with couple's name
- Wedding date and location badges
- Real-time countdown timer with gradient background
- Chat and notification buttons with badge
- User avatar
- Progress stepper showing wedding planning stages

## Props

| Prop | Type | Description |
|------|------|-------------|
| coupleName | string | Names of the couple (e.g., "Yohan & Léa") |
| weddingDate | Date | Target wedding date for countdown |
| location | string | Wedding location (e.g., "Provence") |

## Usage

```tsx
import { DashboardHeader } from "./_components/dashboard-header/dashboard-header";

<DashboardHeader
  coupleName="Yohan & Léa"
  weddingDate={new Date("2026-07-11")}
  location="Provence"
/>;
```

## Implementation Notes

- Countdown updates every second
- Progress stepper shows 8 stages from Setup to Jour J
- Uses gradient blurs for countdown background effect

