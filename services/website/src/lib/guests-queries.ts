import { getDatabase, findGuestsByWeddingLight } from "@junea/database";
import { getWeddingId } from "@/lib/wedding";
import type {
  GuestsResponse,
  GuestFilters,
  GuestStats,
  ExtendedGuest,
} from "@/hooks/use-guests";

export async function fetchGuestsServer(
  filters?: GuestFilters
): Promise<GuestsResponse> {
  const weddingId = await getWeddingId();

  if (!weddingId) {
    return {
      data: [],
      total: 0,
      stats: { total: 0, responded: 0, pending: 0, declined: 0 },
    };
  }

  const db = getDatabase();
  const allGuests = await findGuestsByWeddingLight(db, weddingId);

  // Compute stats from ALL guests (before filtering)
  const stats: GuestStats = {
    total: allGuests.length,
    responded: allGuests.filter((g) => g.attendanceStatus === "rsvp_accepted")
      .length,
    pending: allGuests.filter(
      (g) =>
        g.attendanceStatus === "created" ||
        g.attendanceStatus === "rsvp_sent_sms" ||
        g.attendanceStatus === "rsvp_sent_email" ||
        g.attendanceStatus === "seen"
    ).length,
    declined: allGuests.filter(
      (g) =>
        g.attendanceStatus === "rsvp_declined" ||
        g.attendanceStatus === "guest_cancelled" ||
        g.attendanceStatus === "admin_cancelled"
    ).length,
  };

  let guests = [...allGuests] as ExtendedGuest[];

  // Apply search filter
  if (filters?.q) {
    const lowerQuery = filters.q.toLowerCase();
    guests = guests.filter(
      (guest) =>
        guest.name?.toLowerCase().includes(lowerQuery) ||
        guest.address?.toLowerCase().includes(lowerQuery) ||
        guest.menu?.name?.toLowerCase().includes(lowerQuery) ||
        guest.category?.name?.toLowerCase().includes(lowerQuery)
    );
  }

  // Apply status filter
  if (filters?.status && filters.status.length > 0) {
    guests = guests.filter((guest) =>
      filters.status!.includes(guest.attendanceStatus)
    );
  }

  // Apply menu filter
  if (filters?.menu && filters.menu.length > 0) {
    guests = guests.filter((guest) => {
      const guestMenu = guest.menu?.name
        ?.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return filters.menu!.some((m) =>
        guestMenu?.includes(
          m
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
        )
      );
    });
  }

  // Apply sorting
  if (filters?.sort && filters?.order) {
    const sortKey = filters.sort;
    const sortOrder = filters.order;

    guests.sort((a, b) => {
      let aValue = (a as Record<string, unknown>)[sortKey];
      let bValue = (b as Record<string, unknown>)[sortKey];

      if (sortKey === "menu") {
        aValue = a.menu?.name;
        bValue = b.menu?.name;
      }

      if (sortKey === "category") {
        aValue = a.category?.name;
        bValue = b.category?.name;
      }

      if (aValue === undefined && bValue === undefined) return 0;
      if (aValue === undefined) return sortOrder === "asc" ? -1 : 1;
      if (bValue === undefined) return sortOrder === "asc" ? 1 : -1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if ((aValue as number) < (bValue as number))
        return sortOrder === "asc" ? -1 : 1;
      if ((aValue as number) > (bValue as number))
        return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }

  return {
    data: guests,
    total: guests.length,
    stats,
  };
}
