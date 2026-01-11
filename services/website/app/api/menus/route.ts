import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, findMenusByWedding, createMenu, encodeId } from '@junea/database';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDatabase();
    
    // TODO: Get weddingId from user's wedding association
    const weddingId = 1;
    
    const menus = await findMenusByWedding(db, weddingId);

    // Transform menus to encode IDs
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
    const { name } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const db = getDatabase();
    
    // TODO: Get weddingId from user's wedding association
    const weddingId = 1;

    const menu = await createMenu(db, {
      name: name.trim(),
      weddingId,
    });

    // Transform menu to encode ID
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

