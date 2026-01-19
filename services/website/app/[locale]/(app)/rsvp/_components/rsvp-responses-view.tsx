'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
import { getRsvpResponses, type RsvpResponsesData, type RsvpGuestResponse, type CustomQuestion } from '@actions/rsvp-form';

type RsvpResponsesViewProps = {
  showPanel: boolean;
};

export function RsvpResponsesView({ showPanel }: RsvpResponsesViewProps) {
  const t = useTranslations('rsvp.responses');
  const [data, setData] = useState<RsvpResponsesData>({ customQuestions: [], guests: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadResponses() {
      try {
        const result = await getRsvpResponses();
        setData(result);
      } catch (error) {
        console.error('Failed to load RSVP responses:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadResponses();
  }, []);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
      </div>
    );
  }

  const { guests, customQuestions } = data;
  const acceptedCount = guests.filter(r => r.attendanceStatus === 'rsvp_accepted').length;
  const declinedCount = guests.filter(r => r.attendanceStatus === 'rsvp_declined').length;

  return (
    <div className="flex flex-1 gap-6 overflow-hidden">
      <div className={`flex-1 overflow-y-auto ${showPanel ? 'pr-6' : ''}`}>
        <RsvpResponsesHeader 
          total={guests.length} 
          accepted={acceptedCount} 
          declined={declinedCount} 
        />
        {guests.length === 0 ? (
          <RsvpEmptyState />
        ) : (
          <RsvpResponsesTable guests={guests} customQuestions={customQuestions} />
        )}
      </div>
    </div>
  );
}

type RsvpResponsesHeaderProps = {
  total: number;
  accepted: number;
  declined: number;
};

function RsvpResponsesHeader({ total, accepted, declined }: RsvpResponsesHeaderProps) {
  const t = useTranslations('rsvp.responses');
  
  return (
    <div className="mb-6">
      <h3 className="font-heading text-xl font-semibold text-neutral-900 mb-2">
        {t('title')}
      </h3>
      <div className="flex items-center gap-4 text-sm">
        <span className="text-neutral-500">
          {total} réponse{total !== 1 ? 's' : ''}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-neutral-600">{accepted} oui</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-400" />
          <span className="text-neutral-600">{declined} non</span>
        </span>
      </div>
    </div>
  );
}

function RsvpEmptyState() {
  const t = useTranslations('rsvp.responses');
  
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 bg-cream-50 rounded-2xl border border-cream-100">
      <span className="material-symbols-outlined text-5xl text-neutral-400 mb-4">
        inbox
      </span>
      <p className="text-lg font-medium text-neutral-700 mb-2">
        {t('empty')}
      </p>
      <p className="text-sm text-neutral-500 text-center max-w-md">
        {t('empty_description')}
      </p>
    </div>
  );
}

type RsvpResponsesTableProps = {
  guests: RsvpGuestResponse[];
  customQuestions: CustomQuestion[];
};

function RsvpResponsesTable({ guests, customQuestions }: RsvpResponsesTableProps) {
  const t = useTranslations('rsvp.responses.table');

  return (
    <div className="bg-white rounded-2xl border border-cream-100 overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-cream-100 bg-cream-50">
            <th className="text-left py-3 px-4 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
              Prénom
            </th>
            <th className="text-left py-3 px-4 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
              Nom
            </th>
            <th className="text-left py-3 px-4 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
              {t('email')}
            </th>
            <th className="text-left py-3 px-4 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
              Téléphone
            </th>
            <th className="text-left py-3 px-4 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
              Présence
            </th>
            {customQuestions.map((question) => (
              <th 
                key={question.id} 
                className="text-left py-3 px-4 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap"
              >
                {question.label}
              </th>
            ))}
            <th className="text-left py-3 px-4 text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
              {t('submitted_at')}
            </th>
          </tr>
        </thead>
        <tbody>
          {guests.map((guest) => (
            <RsvpResponseRow 
              key={guest.guestId} 
              guest={guest} 
              customQuestions={customQuestions} 
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

type RsvpResponseRowProps = {
  guest: RsvpGuestResponse;
  customQuestions: CustomQuestion[];
};

function RsvpResponseRow({ guest, customQuestions }: RsvpResponseRowProps) {
  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(guest.submittedAt));

  const isAccepted = guest.attendanceStatus === 'rsvp_accepted';
  
  // Split "Prénom Nom" into separate parts
  const nameParts = guest.guestName.split(' ');
  const firstName = nameParts[0] || '—';
  const lastName = nameParts.slice(1).join(' ') || '—';

  return (
    <tr className="border-b border-cream-100 hover:bg-cream-50/50 transition-colors">
      <td className="py-3 px-4">
        <span className="font-medium text-neutral-900">{firstName}</span>
      </td>
      <td className="py-3 px-4">
        <span className="font-medium text-neutral-900">{lastName}</span>
      </td>
      <td className="py-3 px-4 text-sm text-neutral-600">
        {guest.guestEmail || '—'}
      </td>
      <td className="py-3 px-4 text-sm text-neutral-600">
        {guest.guestTelephone || '—'}
      </td>
      <td className="py-3 px-4">
        <span 
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
            isAccepted 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isAccepted ? 'bg-green-500' : 'bg-red-500'}`} />
          {isAccepted ? 'Oui' : 'Non'}
        </span>
      </td>
      {customQuestions.map((question) => (
        <td key={question.id} className="py-3 px-4 text-sm text-neutral-600">
          {guest.customAnswers[question.id] || '—'}
        </td>
      ))}
      <td className="py-3 px-4 text-sm text-neutral-600 whitespace-nowrap">{formattedDate}</td>
    </tr>
  );
}
