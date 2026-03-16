'use client';

import { type ReactNode } from 'react';

type AuthButtonProps = {
  children: ReactNode;
  isPending?: boolean;
  disabled?: boolean;
  type?: 'submit' | 'button';
  onClick?: () => void;
};

export function AuthButton({ children, isPending, disabled, type = 'submit', onClick }: AuthButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isPending || disabled}
      className="w-full rounded-full bg-[#FF696C] py-2.5 text-[13px] font-medium tracking-tight text-cream-50 transition-colors hover:bg-[#ff5558] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}
