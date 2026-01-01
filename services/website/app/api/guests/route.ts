import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, findGuestsByWeddingLight, createGuest } from '@junea/database';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sortKey = searchParams.get('sort') as string | null;
  const sortOrder = searchParams.get('order') as 'asc' | 'desc' | null;
  const query = searchParams.get('q');
  const statusFilter = searchParams.get('status');
  const menuFilter = searchParams.get('menu');

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDatabase();
    
    // TODO: Get weddingId from user's wedding association
    // For now, we'll use a placeholder weddingId
    const weddingId = 1;
    
    const allGuests = await findGuestsByWeddingLight(db, weddingId);
    
    // Compute stats from ALL guests (before filtering)
    const stats = {
      total: allGuests.length,
      responded: allGuests.filter(g => g.attendanceStatus === 'rsvp_accepted').length,
      pending: allGuests.filter(g => 
        g.attendanceStatus === 'created' || 
        g.attendanceStatus === 'rsvp_sent_sms' || 
        g.attendanceStatus === 'rsvp_sent_email' ||
        g.attendanceStatus === 'seen'
      ).length,
      declined: allGuests.filter(g => 
        g.attendanceStatus === 'rsvp_declined' || 
        g.attendanceStatus === 'guest_cancelled' ||
        g.attendanceStatus === 'admin_cancelled'
      ).length,
    };
    
    let guests = [...allGuests];

    // Apply search filter
    if (query) {
      const lowerQuery = query.toLowerCase();
      guests = guests.filter(guest => 
        guest.name?.toLowerCase().includes(lowerQuery) ||
        guest.address?.toLowerCase().includes(lowerQuery) ||
        guest.menu?.name?.toLowerCase().includes(lowerQuery) ||
        guest.category?.name?.toLowerCase().includes(lowerQuery)
      );
    }

    // Apply status filter
    if (statusFilter) {
      const statuses = statusFilter.split(',');
      guests = guests.filter(guest => statuses.includes(guest.attendanceStatus));
    }

    // Apply menu filter
    if (menuFilter) {
      const menus = menuFilter.split(',');
      guests = guests.filter(guest => {
        const guestMenu = guest.menu?.name?.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return menus.some(m => guestMenu?.includes(m.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
      });
    }

    // Apply sorting
    if (sortKey && sortOrder) {
      guests.sort((a, b) => {
        let aValue = (a as any)[sortKey];
        let bValue = (b as any)[sortKey];

        if (sortKey === 'menu') {
          aValue = a.menu?.name;
          bValue = b.menu?.name;
        }
        
        if (sortKey === 'category') {
          aValue = a.category?.name;
          bValue = b.category?.name;
        }

        if (aValue === undefined && bValue === undefined) return 0;
        if (aValue === undefined) return sortOrder === 'asc' ? -1 : 1;
        if (bValue === undefined) return sortOrder === 'asc' ? 1 : -1;

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortOrder === 'asc' 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return NextResponse.json({
      data: guests,
      total: guests.length,
      stats,
    });
  } catch (error) {
    console.error('Error fetching guests:', error);
    return NextResponse.json({ error: 'Failed to fetch guests' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, telephone, address, table, menuId } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const db = getDatabase();
    
    // TODO: Get weddingId from user's wedding association
    const weddingId = 1;

    const guest = await createGuest(db, {
      name: name.trim(),
      telephone: telephone?.trim() || null,
      address: address?.trim() || null,
      table: table?.trim() || null,
      menuId: menuId || null,
      weddingId,
      attendanceStatus: 'created',
    });

    return NextResponse.json({ data: guest }, { status: 201 });
  } catch (error) {
    console.error('Error creating guest:', error);
    return NextResponse.json({ error: 'Failed to create guest' }, { status: 500 });
  }
}
