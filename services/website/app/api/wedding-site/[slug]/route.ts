import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, findWeddingSiteBySlug } from '@junea/database';

type RouteParams = {
  params: Promise<{ slug: string }>;
};

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = await params;
    console.log('slug', slug);
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json({ error: 'Invalid slug' }, { status: 400 });
    }

    const db = getDatabase();
    const site = await findWeddingSiteBySlug(db, slug.toLowerCase());
    console.log('site', site);
    if (!site) {
      return NextResponse.json({ error: 'Wedding site not found' }, { status: 404 });
    }

    // If site is not published, don't return it publicly
    if (!site.isPublished) {
      return NextResponse.json({ error: 'This wedding site is not published' }, { status: 403 });
    }

    // Block if wedding is suspended
    if (site.wedding?.status === 'suspended') {
      return NextResponse.json({ error: 'This wedding site is unavailable' }, { status: 403 });
    }

    return NextResponse.json({ data: site });
  } catch (error) {
    console.error('Error fetching wedding site by slug:', error);
    return NextResponse.json({ error: 'Failed to fetch wedding site' }, { status: 500 });
  }
}
