# ResponseSummary

Component displaying RSVP response statistics with a donut chart and top responses.

## Features

- Donut chart showing response breakdown (OUI, NON, EN ATTENTE, AUTRE)
- Legend with percentages for each category
- Top responses section showing guest groups with completion rates
- Color-coded indicators matching design system

## Usage

```tsx
import { ResponseSummary } from "./_components/response-summary/response-summary";

<ResponseSummary />;
```

## Implementation Notes

- SVG donut chart with calculated arc paths
- Values are currently hardcoded for demo
- Colors match the Figma design

