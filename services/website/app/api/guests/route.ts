import { NextRequest, NextResponse } from 'next/server';
import { Guest } from '@junea/database';

// Mock with relations that we would get from Drizzle
type GuestWithRelations = Guest & {
  menu?: { name: string };
  category?: { name: string };
};

const MOCK_GUESTS: any[] = [
  {
    id: 1,
    name: 'Natali Craig',
    attendanceStatus: 'rsvp_accepted',
    contact: 'Meadow Lane Oakland',
    categoryId: 1,
    category: { name: 'Brunch' },
    menuId: 1,
    menu: { name: 'Viande' },
    address: 'Meadow Lane Oakland',
    table: 'Table 1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    name: 'Kate Morrison',
    attendanceStatus: 'rsvp_declined',
    contact: 'Larry San Francisco',
    categoryId: 1,
    category: { name: 'Brunch' },
    menuId: 2,
    menu: { name: 'Végétarien' },
    address: 'Larry San Francisco',
    table: 'Table 2',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    name: 'Drew Cano',
    attendanceStatus: 'rsvp_accepted',
    contact: 'Bagwell Avenue Ocala',
    categoryId: 2,
    category: { name: 'Allergie' },
    menuId: 3,
    menu: { name: 'Vegan' },
    address: 'Bagwell Avenue Ocala',
    table: 'Table 1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 4,
    name: 'Orlando Diggs',
    attendanceStatus: 'rsvp_accepted',
    contact: 'Washburn Baton Rouge',
    categoryId: 1,
    category: { name: 'Logement' },
    menuId: 1,
    menu: { name: 'Viande' },
    address: 'Washburn Baton Rouge',
    table: 'Table 3',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 5,
    name: 'Andi Lane',
    attendanceStatus: 'rsvp_accepted',
    contact: 'Nest Lane Olivette',
    menuId: 3,
    menu: { name: 'Vegan' },
    categoryId: 1,
    category: { name: 'Logement' },
    address: 'Nest Lane Olivette',
    table: 'Table 2',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 6,
    name: 'Natali Craig',
    attendanceStatus: 'created',
    contact: 'Meadow Lane Oakland',
    menuId: 4,
    menu: { name: 'Poisson' },
    categoryId: 1,
    category: { name: 'Brunch' },
    address: 'Meadow Lane Oakland',
    table: 'Table 1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 7,
    name: 'Kate Morrison',
    attendanceStatus: 'rsvp_accepted',
    contact: 'Larry San Francisco',
    menuId: 1,
    menu: { name: 'Viande' },
    address: 'Larry San Francisco',
    table: 'Table 3',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 8,
    name: 'Drew Cano',
    attendanceStatus: 'rsvp_accepted',
    contact: 'Bagwell Avenue Ocala',
    menuId: 2,
    menu: { name: 'Végétarien' },
    address: 'Bagwell Avenue Ocala',
    table: 'Table 1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 9,
    name: 'Orlando Diggs',
    attendanceStatus: 'rsvp_accepted',
    contact: 'Washburn Baton Rouge',
    menuId: 4,
    menu: { name: 'Poisson' },
    address: 'Washburn Baton Rouge',
    table: 'Table 2',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sortKey = searchParams.get('sort') as string | null;
  const sortOrder = searchParams.get('order') as 'asc' | 'desc' | null;
  const query = searchParams.get('q');
  const statusFilter = searchParams.get('status');
  const menuFilter = searchParams.get('menu');
  
  // Simulate database delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  let guests = [...MOCK_GUESTS];

  if (query) {
    const lowerQuery = query.toLowerCase();
    guests = guests.filter(guest => 
      guest.name?.toLowerCase().includes(lowerQuery) ||
      guest.address?.toLowerCase().includes(lowerQuery) ||
      guest.menu?.name?.toLowerCase().includes(lowerQuery) ||
      guest.category?.name?.toLowerCase().includes(lowerQuery)
    );
  }

  if (statusFilter) {
    const statuses = statusFilter.split(',');
    guests = guests.filter(guest => statuses.includes(guest.attendanceStatus));
  }

  if (menuFilter) {
    const menus = menuFilter.split(',');
    // Normalize menu names for comparison
    guests = guests.filter(guest => {
      const guestMenu = guest.menu?.name?.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return menus.some(m => guestMenu?.includes(m.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
    });
  }

  if (sortKey && sortOrder) {
    guests.sort((a, b) => {
      let aValue = (a as any)[sortKey];
      let bValue = (b as any)[sortKey];

      // Handle nested sorting if needed (e.g. menu name)
      if (sortKey === 'menu') {
         aValue = a.menu?.name;
         bValue = b.menu?.name;
      }
      
      if (sortKey === 'category') {
         aValue = a.category?.name;
         bValue = b.category?.name;
      }

      // Handle undefined values
      if (aValue === undefined && bValue === undefined) return 0;
      if (aValue === undefined) return sortOrder === 'asc' ? -1 : 1;
      if (bValue === undefined) return sortOrder === 'asc' ? 1 : -1;

      // String sorting
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOrder === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      // Number sorting
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }

  return NextResponse.json({
    data: guests,
    total: guests.length
  });
}
