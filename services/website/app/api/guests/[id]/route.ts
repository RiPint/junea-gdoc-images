import { NextRequest, NextResponse } from 'next/server';
import {
  getDatabase,
  updateGuest,
  softDeleteGuest,
  findGuestById,
  findGuestWithRelationsById,
  findWeddingsByOrganizer,
  decodeId,
  transformGuestForResponse,
} from '@junea/database';
import { auth } from '@/lib/auth';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const guestId = decodeId(id);

    if (guestId === null) {
      return NextResponse.json({ error: 'Invalid guest ID' }, { status: 400 });
    }

    const db = getDatabase();

    const weddings = await findWeddingsByOrganizer(db, session.user.id);
    if (weddings.length === 0) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    const weddingId = weddings[0].id;

    const guest = await findGuestWithRelationsById(db, guestId);
    if (!guest || guest.weddingId !== weddingId) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    return NextResponse.json(transformGuestForResponse(guest));
  } catch (error) {
    console.error('Error fetching guest:', error);
    return NextResponse.json({ error: 'Failed to fetch guest' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const guestId = decodeId(id);

    if (guestId === null) {
      return NextResponse.json({ error: 'Invalid guest ID' }, { status: 400 });
    }

    const body = await request.json();
    const { name, telephone, address, table, menuId } = body;

    if (name !== undefined && (!name || typeof name !== 'string' || !name.trim())) {
      return NextResponse.json({ error: 'Name cannot be empty' }, { status: 400 });
    }

    const db = getDatabase();

    const weddings = await findWeddingsByOrganizer(db, session.user.id);
    if (weddings.length === 0) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    const weddingId = weddings[0].id;

    const existingGuest = await findGuestById(db, guestId);
    if (!existingGuest || existingGuest.weddingId !== weddingId) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};

    if (name !== undefined) updateData.name = name.trim();
    if (telephone !== undefined) updateData.telephone = telephone?.trim() || null;
    if (address !== undefined) updateData.address = address?.trim() || null;
    if (table !== undefined) updateData.table = table?.trim() || null;
    if (menuId !== undefined) updateData.menuId = menuId || null;

    const guest = await updateGuest(db, guestId, updateData);

    return NextResponse.json({ data: transformGuestForResponse(guest) });
  } catch (error) {
    console.error('Error updating guest:', error);
    return NextResponse.json({ error: 'Failed to update guest' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const guestId = decodeId(id);

    if (guestId === null) {
      return NextResponse.json({ error: 'Invalid guest ID' }, { status: 400 });
    }

    const db = getDatabase();

    const weddings = await findWeddingsByOrganizer(db, session.user.id);
    if (weddings.length === 0) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    const weddingId = weddings[0].id;

    const existingGuest = await findGuestById(db, guestId);
    if (!existingGuest || existingGuest.weddingId !== weddingId) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    await softDeleteGuest(db, guestId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting guest:', error);
    return NextResponse.json({ error: 'Failed to delete guest' }, { status: 500 });
  }
}
