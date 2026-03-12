'use client';

type PublishToggleProps = {
  isPublished: boolean;
  isToggling?: boolean;
  disabled?: boolean;
  onToggle: () => void;
  publishLabel?: string;
  unpublishLabel?: string;
};

export function PublishToggle({
  isPublished,
  isToggling = false,
  disabled = false,
  onToggle,
  publishLabel = 'Publier',
  unpublishLabel = 'Retirer',
}: PublishToggleProps) {
  const isDisabled = isToggling || disabled;

  return (
    <div className="flex items-center gap-2">
      <span
        className={`text-[14px] font-medium leading-[150%] tracking-[-0.02em] ${
          isDisabled ? 'text-neutral-400' : 'text-neutral-900'
        }`}
      >
        {isPublished ? unpublishLabel : publishLabel}
      </span>
      <button
        type="button"
        onClick={onToggle}
        disabled={isDisabled}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          isDisabled
            ? 'bg-neutral-200 cursor-not-allowed'
            : isPublished
              ? 'bg-[#FF696C]'
              : 'bg-[#E5DFD1]'
        }`}
        title={isPublished ? unpublishLabel : publishLabel}
      >
        {isToggling ? (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="material-symbols-outlined text-[12px] text-white animate-spin">sync</span>
          </span>
        ) : (
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isPublished ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        )}
      </button>
    </div>
  );
}
