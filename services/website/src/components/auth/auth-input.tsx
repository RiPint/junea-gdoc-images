'use client';

import { type InputHTMLAttributes } from 'react';

type AuthInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>;

export function AuthInput(props: AuthInputProps) {
  return (
    <input
      {...props}
      className="w-full rounded-xl border border-[#E5DFD1] bg-white/60 px-3 py-2 text-xs text-neutral-700 placeholder:text-neutral-400 focus:border-neutral-700 focus:outline-none"
    />
  );
}
