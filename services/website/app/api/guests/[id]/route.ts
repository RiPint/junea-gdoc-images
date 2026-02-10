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
import { updateGuestSchema } from '@/lib/validation';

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
    const parsed = updateGuestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }
    const data = parsed.data;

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

    if (data.name !== undefined) updateData.name = data.name;
    if (data.telephone !== undefined) updateData.telephone = data.telephone || null;
    if (data.address !== undefined) updateData.address = data.address || null;
    if (data.table !== undefined) updateData.table = data.table || null;
    if (data.menuId !== undefined) updateData.menuId = data.menuId || null;
    if (data.attendanceStatus !== undefined) updateData.attendanceStatus = data.attendanceStatus;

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
