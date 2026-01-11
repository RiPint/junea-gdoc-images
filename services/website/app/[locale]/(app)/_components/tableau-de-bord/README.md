# TableauDeBord

Main dashboard section with tabbed content.

## Purpose

Container component for the "Tableau de bord" section on the homepage. Manages tab selection state and renders appropriate content based on selected tab.

## Tabs

| Tab | Card Label | Content Component | Link |
|-----|------------|-------------------|------|
| guests | Invités total | ResponseSummary | /guests |
| budget | Budget engagé | BudgetSummary | /budget |
| contractors | Prestataires bloqués | ContractorsSummary | /budget |

## State

- `selectedTab`: Currently selected tab ("guests" | "budget" | "contractors")
- Default: "guests"

## Sub-components

- `DashboardStats` - Tab cards (clickable)
- `ResponseSummary` - Guests tab content
- `BudgetSummary` - Budget tab content
- `ContractorsSummary` - Contractors tab content

## Dynamic Link

The "Gérer mes..." link text and href change based on selected tab.
