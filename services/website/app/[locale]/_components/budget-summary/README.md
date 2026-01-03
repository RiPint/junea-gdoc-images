# BudgetSummary

Dashboard tab content for budget overview.

## Purpose

Displays budget breakdown when the "Budget engagé" tab is selected in the dashboard's "Tableau de bord" section.

## Layout

- **Left section**: "Détail des dépenses" - Three expense items (Engagé, Payé, Reste à payer)
- **Right section**: "Répartition du budget" - Donut chart with legend showing percentages

## Data Source

Uses `useBudgetSummary()` hook to fetch:
- `totalEstimated` → Engagé (committed budget)
- `totalPaid` → Payé (amount already paid)
- `totalRemaining` → Reste à payer (remaining balance)

## Sub-components

- `DonutChart` - SVG donut chart visualization
- `LegendItem` - Chart legend with color dot and percentage
- `ExpenseDetailItem` - Single expense row with icon, label, subtitle, and amount
