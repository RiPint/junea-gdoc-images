'use client';

import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { formatRsvpDateTime } from './guest-table-cells';
import type { RsvpSubmission, CustomQuestion } from '@/hooks/use-guests';

type GuestSubmissionsDropdownProps = {
  position: { top: number; left: number };
  submissions: RsvpSubmission[];
  dropdownRef: RefObject<HTMLDivElement | null>;
  visibleQuestions: CustomQuestion[];
};

export function GuestSubmissionsDropdown({
  position,
  submissions,
  dropdownRef,
  visibleQuestions,
}: GuestSubmissionsDropdownProps) {
  return createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-[9999] min-w-[280px] max-w-[400px] rounded-xl border border-[#E5DFD1] bg-white p-3 shadow-xlarge animate-[fadeIn_100ms_ease-out]"
      style={{ top: position.top, left: position.left }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mb-2 text-[11px] font-medium text-neutral-400 uppercase tracking-wider px-1">
        Réponses précédentes ({submissions.length})
      </div>
      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {submissions.map((submission) => (
          <div
            key={submission.id}
            className="rounded-lg bg-[#F6F2E9]/50 px-3 py-2 space-y-1"
          >
            <div className="flex items-center justify-between gap-3">
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                submission.eventType === 'rsvp_accepted'
                  ? 'bg-[#D4EDDA] text-[#276749]'
                  : 'bg-[#FFD7D8] text-[#CA390C]'
              }`}>
                {submission.eventType === 'rsvp_accepted' ? 'Oui' : 'Non'}
              </span>
              <span className="text-[11px] text-neutral-500">
                {formatRsvpDateTime(submission.createdAt)}
              </span>
            </div>
            {visibleQuestions.length > 0 && (
              <div className="space-y-0.5 pt-1">
                {visibleQuestions.map((question) => {
                  const raw = submission.answers?.[question.id] || '';
                  if (!raw) return null;
                  let display = raw;
                  if (raw.startsWith('[')) {
                    try {
                      const arr = JSON.parse(raw);
                      if (Array.isArray(arr)) display = arr.join(', ');
                    } catch { /* keep raw */ }
                  }
                  return (
                    <div key={question.id} className="flex items-baseline gap-2 text-[11px]">
                      <span className="text-neutral-400 shrink-0">{question.label}:</span>
                      <span className="text-neutral-700">{display}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>,
    document.body
  );
}
