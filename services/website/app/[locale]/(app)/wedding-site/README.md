# Wedding Site Builder

Wedding website builder page that allows users to create and customize their wedding website.

## Components

- `page-header.tsx` - Header with greeting, notifications and user avatar
- `wedding-site-builder.tsx` - Main builder container with tabs, theme dropdown and preview toggle
- `wedding-site-form.tsx` - Configuration form with sections and fields
- `wedding-site-preview.tsx` - Live preview of the wedding website via iframe

## Features

- Toggle between "Customize" and "Preview" tabs
- Enable/disable preview panel with toggle switch
- Theme selector dropdown (elegant, dolce_vita, romantique, boheme)
- Configure site header (title, subtitle, RSVP date, button text, cover image)
- Enable/disable sections (Programme, Locations, etc.)
- Device mode switcher (desktop/mobile) in preview
- Live iframe preview of the public wedding page

## Route

`/wedding-site` - Wedding website builder page

## Database Schema

The `wedding_sites` table stores website configuration:
- `id` (uuid) - Primary key
- `wedding_id` (integer) - Foreign key to weddings table (unique, one site per wedding)
- `slug` (varchar) - URL slug for public access (unique)
- `private` (boolean) - Whether the site is private (default: true)
- `theme` (varchar) - Theme ID (elegant, dolce_vita, romantique, boheme)
- `cover_image` (text) - Cover image URL (default: https://cataas.com/cat)
- `site_structure` (jsonb) - Form configuration data
- `created_at`, `updated_at` - Timestamps

## API Endpoints

- `GET /api/wedding-site` - Get current wedding's site
- `POST /api/wedding-site` - Create new site
- `PATCH /api/wedding-site` - Update existing site
- `GET /api/wedding-site/[slug]` - Get site by slug (public, only if not private)

## Public Page

- `/wedding/[slug]` - Public wedding site page (accessible if not private)
