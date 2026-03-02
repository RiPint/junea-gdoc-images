# ContractorsSummary

Dashboard tab content for contractors/vendors overview.

## Purpose

Displays vendor list when the "Prestataires bloqués" tab is selected in the dashboard's "Tableau de bord" section.

## Layout

- Section header: "Prestataires bloqués"
- List of vendors with status badges

## Data Source

**Currently uses mock data.** Real vendor integration to be implemented later.

Mock vendors:
- "Traiteur Le Gourmet" - En attente de devis
- "Photographe Studio Pro" - Contrat à signer
- "Fleuriste Les Roses" - Relance nécessaire

## Status Types

| Status | Label | Background | Text Color |
|--------|-------|------------|------------|
| waiting_quote | En attente de devis | Cream | Neutral |
| contract_to_sign | Contrat à signer | Yellow | Orange |
| follow_up_needed | Relance nécessaire | Pink | Red |

## Sub-components

- `VendorListItem` - Single vendor row with name and status badge
