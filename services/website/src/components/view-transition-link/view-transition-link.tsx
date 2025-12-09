'use client';

import { Link, usePathname } from '@/i18n/routing';
import { type ComponentProps, type MouseEvent, startTransition } from 'react';
import { useRouter } from '@/i18n/routing';

type LinkProps = ComponentProps<typeof Link>;

export function ViewTransitionLink({ href, onClick, children, ...props }: LinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    // Call original onClick if provided
    onClick?.(e);

    // If default was prevented, don't do anything
    if (e.defaultPrevented) return;

    // Check if it's a modified click (ctrl, meta, etc.)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    // Skip if already on the same page
    const targetPath = typeof href === 'string' ? href : href.pathname;
    if (pathname === targetPath) {
      e.preventDefault();
      return;
    }

    e.preventDefault();

    // Use startTransition to enable View Transitions with Next.js
    startTransition(() => {
      router.push(href as string);
    });
  }

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
