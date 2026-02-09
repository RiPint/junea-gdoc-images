import { NextRequest, NextResponse } from 'next/server';
import {
  getDatabase,
  findWeddingSiteByWeddingId,
  createWeddingSite,
  updateWeddingSiteByWeddingId,
  findWeddingSiteBySlug,
} from '@junea/database';
import { getWeddingId, getOrCreateWeddingId } from '@/lib/wedding';

export async function GET() {
  try {
    const weddingId = await getWeddingId();

    if (!weddingId) {
      return NextResponse.json({ data: null });
    }

    const db = getDatabase();
    const site = await findWeddingSiteByWeddingId(db, weddingId);

    return NextResponse.json({ data: site });
  } catch (error) {
    console.error('Error fetching wedding site:', error);
    return NextResponse.json({ error: 'Failed to fetch wedding site' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const weddingId = await getOrCreateWeddingId();

    if (!weddingId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDatabase();

    // Check if site already exists
    const existingSite = await findWeddingSiteByWeddingId(db, weddingId);
    if (existingSite) {
      return NextResponse.json(
        { error: 'Wedding site already exists. Use PATCH to update.' },
        { status: 409 }
      );
    }

    const body = await request.json();
    const { slug, private: isPrivate, password, theme, coverImage, siteStructure } = body;

    if (!slug || typeof slug !== 'string' || !slug.trim()) {
      return NextResponse.json({ error: 'Slug is required' }, { status: 400 });
    }

    if (!siteStructure) {
      return NextResponse.json({ error: 'Site structure is required' }, { status: 400 });
    }

    // Check if slug is already taken
    const existingSlug = await findWeddingSiteBySlug(db, slug.trim().toLowerCase());
    if (existingSlug) {
      return NextResponse.json({ error: 'Slug is already taken' }, { status: 409 });
    }

    const site = await createWeddingSite(db, {
      weddingId,
      slug: slug.trim().toLowerCase(),
      private: isPrivate ?? true,
      password: password || null,
      theme: theme ?? 'elegant',
      coverImage: coverImage ?? 'https://cataas.com/cat',
      siteStructure,
    });

    return NextResponse.json({ data: site }, { status: 201 });
  } catch (error) {
    console.error('Error creating wedding site:', error);
    return NextResponse.json({ error: 'Failed to create wedding site' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const weddingId = await getWeddingId();

    if (!weddingId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDatabase();

    // Check if site exists
    const existingSite = await findWeddingSiteByWeddingId(db, weddingId);
    if (!existingSite) {
      return NextResponse.json(
        { error: 'Wedding site not found. Use POST to create.' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { slug, private: isPrivate, password, theme, coverImage, siteStructure } = body;

    const updateData: Record<string, unknown> = {};

    if (slug !== undefined) {
      if (typeof slug !== 'string' || !slug.trim()) {
        return NextResponse.json({ error: 'Invalid slug' }, { status: 400 });
      }

      const normalizedSlug = slug.trim().toLowerCase();

      // Check if slug is already taken by another site
      if (normalizedSlug !== existingSite.slug) {
        const existingSlug = await findWeddingSiteBySlug(db, normalizedSlug);
        if (existingSlug) {
          return NextResponse.json({ error: 'Slug is already taken' }, { status: 409 });
        }
      }

      updateData.slug = normalizedSlug;
    }

    if (isPrivate !== undefined) {
      updateData.private = isPrivate;
    }

    // Handle password - can be set to a value or null to remove
    if (password !== undefined) {
      updateData.password = password || null;
    }

    if (theme !== undefined) {
      updateData.theme = theme;
    }

    if (coverImage !== undefined) {
      updateData.coverImage = coverImage;
    }

    if (siteStructure !== undefined) {
      updateData.siteStructure = siteStructure;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const site = await updateWeddingSiteByWeddingId(db, weddingId, updateData);

    return NextResponse.json({ data: site });
  } catch (error) {
    console.error('Error updating wedding site:', error);
    return NextResponse.json({ error: 'Failed to update wedding site' }, { status: 500 });
  }
}
