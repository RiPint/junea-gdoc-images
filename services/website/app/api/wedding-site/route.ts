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
import { updateWeddingSiteSchema } from '@/lib/validation';

export async function GET() {
  try {
    const weddingId = await getWeddingId();

    if (!weddingId) {
      return NextResponse.json({ data: null });
    }

    const db = getDatabase();
    const site = await findWeddingSiteByWeddingId(db, weddingId);

    return NextResponse.json({ data: site ?? null });
  } catch (error) {
    console.error('Error fetching wedding site:', error);
    return NextResponse.json({ error: 'Failed to fetch wedding site' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const weddingId = await getWeddingId();

    if (!weddingId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDatabase();
    const existingSite = await findWeddingSiteByWeddingId(db, weddingId);

    const body = await request.json();
    const parsed = updateWeddingSiteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }
    const data = parsed.data;

    // Slug uniqueness check
    if (data.slug !== undefined) {
      const normalizedSlug = data.slug.toLowerCase();

      if (normalizedSlug !== existingSite?.slug) {
        const existingSlug = await findWeddingSiteBySlug(db, normalizedSlug);
        if (existingSlug) {
          return NextResponse.json({ error: 'Slug is already taken' }, { status: 409 });
        }
      }

      data.slug = normalizedSlug;
    }

    // Upsert: create if not exists, update otherwise
    if (!existingSite) {
      if (!data.slug) {
        return NextResponse.json({ error: 'Slug is required to create a site' }, { status: 400 });
      }

      const site = await createWeddingSite(db, {
        weddingId,
        slug: data.slug,
        isPublished: data.isPublished ?? false,
        password: data.password || null,
        theme: data.theme ?? 'elegant',
        coverImage: data.coverImage ?? 'https://cataas.com/cat',
        siteStructure: (data.siteStructure ?? {}) as WeddingSiteStructure,
        ...(data.titleFont !== undefined && { titleFont: data.titleFont }),
        ...(data.textFont !== undefined && { textFont: data.textFont }),
        ...(data.backgroundColor !== undefined && { backgroundColor: data.backgroundColor }),
        ...(data.textColor !== undefined && { textColor: data.textColor }),
        ...(data.accentColor !== undefined && { accentColor: data.accentColor }),
      });

      return NextResponse.json({ data: site }, { status: 201 });
    }

    const updateData: Record<string, unknown> = {};

    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.isPublished !== undefined) updateData.isPublished = data.isPublished;
    if (data.password !== undefined) updateData.password = data.password || null;
    if (data.theme !== undefined) updateData.theme = data.theme;
    if (data.titleFont !== undefined) updateData.titleFont = data.titleFont;
    if (data.textFont !== undefined) updateData.textFont = data.textFont;
    if (data.backgroundColor !== undefined) updateData.backgroundColor = data.backgroundColor;
    if (data.textColor !== undefined) updateData.textColor = data.textColor;
    if (data.accentColor !== undefined) updateData.accentColor = data.accentColor;
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;
    if (data.siteStructure !== undefined) updateData.siteStructure = data.siteStructure;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const site = await updateWeddingSiteByWeddingId(db, weddingId, updateData);

    return NextResponse.json({ data: site });
  } catch (error) {
    console.error('Error saving wedding site:', error);
    return NextResponse.json({ error: 'Failed to save wedding site' }, { status: 500 });
  }
}
