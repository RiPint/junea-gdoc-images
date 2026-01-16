'use client';

type DeviceMode = 'desktop' | 'mobile';

type WeddingSitePreviewProps = {
  deviceMode?: DeviceMode;
  slug?: string | null;
};

export function WeddingSitePreview({ deviceMode = 'desktop', slug }: WeddingSitePreviewProps) {
  const isDesktop = deviceMode === 'desktop';

  return (
    <div className="h-full flex justify-center items-start overflow-auto">
      <div
        className={`bg-white rounded-[12px] overflow-hidden transition-all min-h-[600px] ${
          isDesktop ? 'w-full max-w-[726px]' : 'w-[375px]'
        }`}
      >
        {slug ? (
          <iframe
            src={`/wedding/${slug}`}
            className="w-full h-full min-h-[600px] border-0"
            title="Wedding Site Preview"
          />
        ) : (
          <div className="flex items-center justify-center h-full min-h-[600px] text-neutral-400 text-sm">
            No preview available yet
          </div>
        )}
      </div>
    </div>
  );
}
