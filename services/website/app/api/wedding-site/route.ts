import { NextRequest, NextResponse } from 'next/server';
import {
  getDatabase,
  findWeddingSiteByWeddingId,
  createWeddingSite,
  updateWeddingSiteByWeddingId,
  findWeddingSiteBySlug,
  type WeddingSiteStructure,
} from '@junea/database';
import { getWeddingId } from '@/lib/wedding';
import { createWeddingSiteSchema, updateWeddingSiteSchema } from '@/lib/validation';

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
    const weddingId = await getWeddingId();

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
    const parsed = createWeddingSiteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }
    const data = parsed.data;

    // Check if slug is already taken
    const existingSlug = await findWeddingSiteBySlug(db, data.slug.toLowerCase());
    if (existingSlug) {
      return NextResponse.json({ error: 'Slug is already taken' }, { status: 409 });
    }

    const site = await createWeddingSite(db, {
      weddingId,
      slug: data.slug.toLowerCase(),
      private: data.private ?? true,
      password: data.password || null,
      theme: data.theme ?? 'elegant',
      coverImage: data.coverImage ?? 'https://cataas.com/cat',
      siteStructure: data.siteStructure as WeddingSiteStructure,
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
    const parsed = updateWeddingSiteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }
    const data = parsed.data;

    const updateData: Record<string, unknown> = {};

    if (data.slug !== undefined) {
      const normalizedSlug = data.slug.toLowerCase();

      // Check if slug is already taken by another site
      if (normalizedSlug !== existingSite.slug) {
        const existingSlug = await findWeddingSiteBySlug(db, normalizedSlug);
        if (existingSlug) {
          return NextResponse.json({ error: 'Slug is already taken' }, { status: 409 });
        }
      }

      updateData.slug = normalizedSlug;
    }

    if (data.private !== undefined) {
      updateData.private = data.private;
    }

    // Handle password - can be set to a value or null to remove
    if (data.password !== undefined) {
      updateData.password = data.password || null;
    }

    if (data.theme !== undefined) {
      updateData.theme = data.theme;
    }

    if (data.titleFont !== undefined) {
      updateData.titleFont = data.titleFont;
    }

    if (data.textFont !== undefined) {
      updateData.textFont = data.textFont;
    }

    if (data.backgroundColor !== undefined) {
      updateData.backgroundColor = data.backgroundColor;
    }

    if (data.textColor !== undefined) {
      updateData.textColor = data.textColor;
    }

    if (data.accentColor !== undefined) {
      updateData.accentColor = data.accentColor;
    }

    if (data.coverImage !== undefined) {
      updateData.coverImage = data.coverImage;
    }

    if (data.siteStructure !== undefined) {
      updateData.siteStructure = data.siteStructure;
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
