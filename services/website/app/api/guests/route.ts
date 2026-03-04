import { NextRequest, NextResponse } from 'next/server';
import {
  getDatabase,
  findGuestsByWedding,
  transformGuestForResponse,
  findAllRsvpResponsesByWedding,
  findRsvpFormConfigByWeddingId,
  encodeId,
  setGuestDuplicateIds,
  clearGuestDuplicateIds,
} from '@junea/database';
import { areNamesSimilar } from '@junea/utils';
import { getWeddingId } from '@/lib/wedding';

export type CustomQuestion = {
  id: string;
  label: string;
};

export type RsvpSubmission = {
  id: string;
  eventType: string;
  createdAt: string;
  answers: Record<string, string>; // fieldId -> value
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sortKey = searchParams.get('sort') as string | null;
  const sortOrder = searchParams.get('order') as 'asc' | 'desc' | null;
  const query = searchParams.get('q');
  const statusFilter = searchParams.get('status');
  const menuFilter = searchParams.get('menu');

  try {
    const weddingId = await getWeddingId();

    if (!weddingId) {
      // Unauthorized or no wedding yet, return empty data
      return NextResponse.json({
        data: [],
        total: 0,
        stats: { totalPersons: 0, totalGuests: 0, adults: 0, children: 0, childrenAgeThreshold: 12, responded: 0, pending: 0, declined: 0 },
        customQuestions: [],
        duplicateGroups: [],
      });
    }

    const db = getDatabase();

    // Fetch guests (with rsvpHistory), ALL RSVP responses (including deleted), and form config in parallel
    const [allGuests, allRsvpResponses, formConfig] = await Promise.all([
      findGuestsByWedding(db, weddingId),
      findAllRsvpResponsesByWedding(db, weddingId),
      findRsvpFormConfigByWeddingId(db, weddingId),
    ]);

    // Build field labels from form config
    const fieldLabels = new Map<string, string>();
    if (formConfig?.questions) {
      for (const question of formConfig.questions) {
        // Skip default questions (coordinates and attendance)
        if (question.id === "default-coordinates" || question.id === "default-attendance") {
          continue;
        }
        if (question.type === "text" && question.textFields) {
          for (const tf of question.textFields) {
            fieldLabels.set(tf.id, tf.placeholder || question.title);
          }
        } else {
          // single_choice / multiple_choice: fieldId = question.id
          fieldLabels.set(question.id, question.title);
        }
      }
    }

    // Group ALL responses by guest, then by submission (deletedAt timestamp)
    // - deletedAt = null → current submission
    // - deletedAt = X → previous submission (grouped by X timestamp)
    const allFieldIds = new Set<string>();
    const responsesByGuestAndSubmission = new Map<number, Map<string, Record<string, string>>>();

    for (const response of allRsvpResponses) {
      if (!responsesByGuestAndSubmission.has(response.guestId)) {
        responsesByGuestAndSubmission.set(response.guestId, new Map());
      }

      // Use deletedAt as submission key, 'current' for non-deleted
      const submissionKey = response.deletedAt?.toISOString() || 'current';
      const guestSubmissions = responsesByGuestAndSubmission.get(response.guestId)!;

      if (!guestSubmissions.has(submissionKey)) {
        guestSubmissions.set(submissionKey, {});
      }
      guestSubmissions.get(submissionKey)![response.fieldId] = response.value;
      allFieldIds.add(response.fieldId);
    }

    // Build custom questions list ordered by form config question/field order
    const orderedFieldIds: string[] = [];
    if (formConfig?.questions) {
      for (const question of formConfig.questions) {
        if (question.id === "default-coordinates" || question.id === "default-attendance") {
          continue;
        }
        if (question.type === "text" && question.textFields) {
          for (const tf of question.textFields) {
            if (allFieldIds.has(tf.id)) {
              orderedFieldIds.push(tf.id);
            }
          }
        } else {
          // single_choice / multiple_choice: fieldId = question.id
          if (allFieldIds.has(question.id)) {
            orderedFieldIds.push(question.id);
          }
        }
      }
    }
    // Append any field IDs from responses that aren't in the config (orphaned)
    for (const id of allFieldIds) {
      if (!orderedFieldIds.includes(id)) {
        orderedFieldIds.push(id);
      }
    }

    const customQuestions: CustomQuestion[] = orderedFieldIds.map((id) => ({
      id,
      label: fieldLabels.get(id) || id,
    }));

    // Separate parent guests and child guests
    const parentGuests = allGuests.filter(g => !g.isChild);
    const childGuests = allGuests.filter(g => g.isChild);

    // Build a map of parentGuestId -> children
    const childrenByParent = new Map<number, typeof childGuests>();
    for (const child of childGuests) {
      if (child.parentGuestId) {
        if (!childrenByParent.has(child.parentGuestId)) {
          childrenByParent.set(child.parentGuestId, []);
        }
        childrenByParent.get(child.parentGuestId)!.push(child);
      }
    }

    // Read age threshold from config (default 12)
    const childrenAgeThreshold = formConfig?.childrenAgeThreshold ?? 12;

    // Compute full stats: totalPersons counts ALL people (parent + +1 + children)
    let totalPersons = 0;
    let adults = 0;
    let children = 0;

    for (const guest of parentGuests) {
      // The guest themselves
      totalPersons += 1;
      adults += 1;

      // +1 / spouse
      if (guest.plusOneName) {
        totalPersons += 1;
        adults += 1;
      }

      // Children linked to this parent
      const guestChildren = childrenByParent.get(guest.id) || [];
      for (const child of guestChildren) {
        totalPersons += 1;
        if (child.age != null && child.age >= childrenAgeThreshold) {
          adults += 1;
        } else {
          children += 1;
        }
      }
    }

    // Compute confirmed person breakdown (adults + children among rsvp_accepted)
    let confirmedAdults = 0;
    let confirmedChildren = 0;

    for (const guest of parentGuests) {
      if (guest.attendanceStatus !== 'rsvp_accepted') continue;

      // The guest themselves
      confirmedAdults += 1;

      // +1 / spouse
      if (guest.plusOneName) {
        confirmedAdults += 1;
      }

      // Children linked to this parent
      const guestChildren = childrenByParent.get(guest.id) || [];
      for (const child of guestChildren) {
        if (child.age != null && child.age >= childrenAgeThreshold) {
          confirmedAdults += 1;
        } else {
          confirmedChildren += 1;
        }
      }
    }

    const stats = {
      totalPersons,
      totalGuests: parentGuests.length,
      adults,
      children,
      childrenAgeThreshold,
      confirmed: parentGuests.filter(g => g.attendanceStatus === 'rsvp_accepted').length,
      confirmedAdults,
      confirmedChildren,
      pending: parentGuests.filter(g =>
        (g.attendanceStatus === 'created' ||
        g.attendanceStatus === 'rsvp_sent_sms' ||
        g.attendanceStatus === 'rsvp_sent_email' ||
        g.attendanceStatus === 'seen') &&
        (!g.rsvpHistory || g.rsvpHistory.length === 0)
      ).length,
      declined: parentGuests.filter(g =>
        g.attendanceStatus === 'rsvp_declined' ||
        g.attendanceStatus === 'guest_cancelled' ||
        g.attendanceStatus === 'admin_cancelled'
      ).length,
    };

    // Only work with parent guests for the list
    let guests = [...parentGuests];

    // Apply search filter
    if (query) {
      const lowerQuery = query.toLowerCase();
      guests = guests.filter(guest =>
        guest.name?.toLowerCase().includes(lowerQuery) ||
        guest.address?.toLowerCase().includes(lowerQuery) ||
        guest.menu?.name?.toLowerCase().includes(lowerQuery) ||
        guest.infoText?.toLowerCase().includes(lowerQuery)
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

        if (sortKey === 'infoText') {
          aValue = a.infoText;
          bValue = b.infoText;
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

    // Transform guests with custom answers, RSVP submissions, and children
    const transformedGuests = guests.map((guest) => {
      const transformed = transformGuestForResponse(guest);
      const guestSubmissions = responsesByGuestAndSubmission.get(guest.id);

      // Transform rsvpHistory to submissions (already sorted by createdAt desc)
      // Match each history entry with its answers
      const submissions: RsvpSubmission[] = (guest.rsvpHistory || []).map((h, idx) => {
        let answers: Record<string, string> = {};

        if (guestSubmissions) {
          if (idx === 0) {
            // Latest submission - use 'current' (non-deleted responses)
            answers = guestSubmissions.get('current') || {};
          } else {
            // Previous submissions - find by deletedAt timestamp
            // The deletedAt of old responses = when they were replaced (next submission time)
            // So for history[1], we look for responses deleted around history[0].createdAt
            const nextSubmissionTime = guest.rsvpHistory![idx - 1].createdAt;

            // Find the closest match in guestSubmissions by deletedAt
            for (const [key, answers_] of guestSubmissions.entries()) {
              if (key === 'current') continue;
              const deletedAt = new Date(key);
              // Allow 1 minute tolerance for matching
              if (Math.abs(deletedAt.getTime() - nextSubmissionTime.getTime()) < 60000) {
                answers = answers_;
                break;
              }
            }
          }
        }

        return {
          id: encodeId(h.id),
          eventType: h.eventType,
          createdAt: h.createdAt.toISOString(),
          answers,
        };
      });

      // Current answers = latest submission's answers
      const currentAnswers = guestSubmissions?.get('current') || {};

      // Get children for this guest
      const guestChildren = childrenByParent.get(guest.id) || [];
      const transformedChildren = guestChildren.map(child => ({
        id: encodeId(child.id),
        name: child.name,
        menuName: child.menu?.name || null,
        age: child.age ?? null,
      }));

      return {
        ...transformed,
        customAnswers: currentAnswers,
        rsvpSubmissions: submissions,
        children: transformedChildren,
      };
    });

    // Detect duplicate pairs among all parent guests (before filtering)
    // duplicateOfGuestIds column states: null = fresh, [] = dismissed, [ids] = active
    const duplicateGroups: Array<{ guestIds: [string, string]; reason: "same_email" | "similar_name" }> = [];
    const duplicateMap = new Map<number, number[]>();

    for (let i = 0; i < parentGuests.length; i++) {
      for (let j = i + 1; j < parentGuests.length; j++) {
        const a = parentGuests[i];
        const b = parentGuests[j];

        // Skip pairs where both guests were previously dismissed
        const aDismissed = Array.isArray(a.duplicateOfGuestIds) && a.duplicateOfGuestIds.length === 0;
        const bDismissed = Array.isArray(b.duplicateOfGuestIds) && b.duplicateOfGuestIds.length === 0;
        if (aDismissed && bDismissed) continue;

        let reason: "same_email" | "similar_name" | null = null;

        if (a.contact && b.contact && a.contact.toLowerCase() === b.contact.toLowerCase()) {
          reason = "same_email";
        } else if (a.name && b.name && areNamesSimilar(a.name, b.name, 0.10)) {
          reason = "similar_name";
        }

        if (reason) {
          duplicateGroups.push({ guestIds: [encodeId(a.id), encodeId(b.id)], reason });
          if (!duplicateMap.has(a.id)) duplicateMap.set(a.id, []);
          if (!duplicateMap.has(b.id)) duplicateMap.set(b.id, []);
          duplicateMap.get(a.id)!.push(b.id);
          duplicateMap.get(b.id)!.push(a.id);
        }
      }
    }

    // Persist detected duplicates to DB
    const dbUpdates: Promise<unknown>[] = [];
    for (const guest of parentGuests) {
      const detected = duplicateMap.get(guest.id);
      const current = guest.duplicateOfGuestIds;
      const isDismissed = Array.isArray(current) && current.length === 0;

      if (detected) {
        if (isDismissed) {
          // Guest was dismissed — don't re-populate
          continue;
        }
        // Write if column is null (fresh) or if detected IDs changed
        const detectedSorted = [...detected].sort();
        const currentSorted = Array.isArray(current) ? [...current].sort() : null;
        if (!currentSorted || JSON.stringify(detectedSorted) !== JSON.stringify(currentSorted)) {
          dbUpdates.push(setGuestDuplicateIds(db, guest.id, detected));
        }
      } else if (Array.isArray(current) && current.length > 0) {
        // Guest was in a pair but no longer is — clear back to null
        dbUpdates.push(clearGuestDuplicateIds(db, guest.id));
      }
    }
    if (dbUpdates.length > 0) {
      await Promise.all(dbUpdates);
    }

    return NextResponse.json({
      data: transformedGuests,
      total: guests.length,
      stats,
      customQuestions,
      duplicateGroups,
    });
  } catch (error) {
    console.error('Error fetching guests:', error);
    return NextResponse.json({ error: 'Failed to fetch guests' }, { status: 500 });
  }
}

