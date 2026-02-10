import { NextRequest, NextResponse } from 'next/server';
import {
  getDatabase,
  findMenusByWedding,
  findWeddingsByOrganizer,
  createMenu,
  encodeId,
} from '@junea/database';
import { auth } from '@/lib/auth';
import { createMenuSchema } from '@/lib/validation';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDatabase();

    const weddings = await findWeddingsByOrganizer(db, session.user.id);
    if (weddings.length === 0) {
      return NextResponse.json({ data: [], total: 0 });
    }

    const weddingId = weddings[0].id;

    const menus = await findMenusByWedding(db, weddingId);

    const transformedMenus = menus.map(menu => ({
      ...menu,
      id: encodeId(menu.id),
    }));

    return NextResponse.json({
      data: transformedMenus,
      total: transformedMenus.length
    });
  } catch (error) {
    console.error('Error fetching menus:', error);
    return NextResponse.json({ error: 'Failed to fetch menus' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createMenuSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }
    const data = parsed.data;

    const db = getDatabase();

    const weddings = await findWeddingsByOrganizer(db, session.user.id);
    if (weddings.length === 0) {
      return NextResponse.json({ error: 'No wedding found' }, { status: 404 });
    }

    const weddingId = weddings[0].id;

    const menu = await createMenu(db, {
      name: data.name,
      weddingId,
    });

    const transformedMenu = {
      ...menu,
      id: encodeId(menu.id),
    };

    return NextResponse.json({ data: transformedMenu }, { status: 201 });
  } catch (error) {
    console.error('Error creating menu:', error);
    return NextResponse.json({ error: 'Failed to create menu' }, { status: 500 });
  }
}
