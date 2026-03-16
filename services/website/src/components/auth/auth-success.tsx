'use client';

import { type ReactNode } from 'react';
import { Link } from '@/i18n/routing';

type AuthSuccessProps = {
  icon?: string;
  title: string;
  description: string;
  linkHref: string;
  linkLabel: string;
  children?: ReactNode;
};

export function AuthSuccess({ icon = 'mark_email_read', title, description, linkHref, linkLabel, children }: AuthSuccessProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="material-symbols-outlined mb-4 text-5xl text-neutral-900">
        {icon}
      </span>
      <h4 className="text-neutral-900">{title}</h4>
      <p className="mt-3 text-sm leading-relaxed text-neutral-500">
        {description}
      </p>
      {children}
      <Link
        href={linkHref}
        className="mt-6 text-sm font-medium text-neutral-900 hover:underline"
      >
        {linkLabel}
      </Link>
    </div>
  );
}
