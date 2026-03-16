'use client';

type AuthErrorProps = {
  message: string | null | undefined;
};

export function AuthError({ message }: AuthErrorProps) {
  if (!message) return null;

  return (
    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {message}
    </div>
  );
}
