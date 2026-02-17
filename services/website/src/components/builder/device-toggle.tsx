'use client';

type DeviceToggleProps = {
  mode: 'desktop' | 'mobile';
  onModeChange: (mode: 'desktop' | 'mobile') => void;
  desktopTitle?: string;
  mobileTitle?: string;
};

export function DeviceToggle({
  mode,
  onModeChange,
  desktopTitle = 'Desktop',
  mobileTitle = 'Mobile',
}: DeviceToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-cream-100 rounded-lg p-1">
      <button
        type="button"
        onClick={() => onModeChange('desktop')}
        className={`px-0.5 pt-0.5 rounded-[4px] ${mode === 'desktop' ? 'bg-cream-50' : ''}`}
        title={desktopTitle}
      >
        <span className="material-symbols-outlined text-neutral-800">desktop_windows</span>
      </button>
      <button
        type="button"
        onClick={() => onModeChange('mobile')}
        className={`px-0.5 pt-0.5 rounded-[4px] ${mode === 'mobile' ? 'bg-cream-50' : ''}`}
        title={mobileTitle}
      >
        <span className="material-symbols-outlined text-neutral-800">phone_android</span>
      </button>
    </div>
  );
}
