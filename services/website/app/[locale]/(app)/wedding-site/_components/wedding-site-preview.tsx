'use client';

import { useRef, useState, useEffect } from 'react';

type DeviceMode = 'desktop' | 'mobile';

type WeddingSitePreviewProps = {
  deviceMode?: DeviceMode;
  slug?: string | null;
  refreshKey?: string | number;
};

// Real viewport sizes for the iframe content
const VIEWPORT_SIZES = {
  desktop: { width: 1440, height: 6000 },
  mobile: { width: 375, height: 812 },
};

export function WeddingSitePreview({ deviceMode = 'desktop', slug, refreshKey }: WeddingSitePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const viewport = VIEWPORT_SIZES[deviceMode];
  const isMobile = deviceMode === 'mobile';

  useEffect(() => {
    function measure() {
      if (!containerRef.current) return;
      setContainerWidth(containerRef.current.clientWidth);
      setContainerHeight(containerRef.current.clientHeight);
    }

    measure();
    
    const resizeObserver = new ResizeObserver(measure);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, []);

  // Don't render until we have measurements
  const hasMeasurements = containerWidth > 0 && containerHeight > 0;

  // Calculate scale based on device mode
  let scale = 1;
  let previewWidth = containerWidth;
  let previewHeight = containerHeight;

  if (hasMeasurements) {
    if (isMobile) {
      // Mobile: fit in container with padding, centered
      const padding = 32;
      const availableWidth = containerWidth - padding;
      const availableHeight = containerHeight - padding;
      const scaleX = availableWidth / viewport.width;
      const scaleY = availableHeight / viewport.height;
      scale = Math.min(scaleX, scaleY, 1);
      previewWidth = viewport.width * scale;
      previewHeight = viewport.height * scale;
    } else {
      // Desktop: FILL the entire container width
      scale = containerWidth / viewport.width;
      previewWidth = containerWidth;
      previewHeight = viewport.height * scale;
    }
  }

  return (
    <div 
      ref={containerRef}
      className={`h-full w-full overflow-auto ${isMobile ? 'flex justify-center items-center' : ''}`}
    >
      <div
        className={`relative bg-white overflow-hidden ${isMobile ? 'rounded-[12px] shadow-medium flex-shrink-0' : ''}`}
        style={{
          width: previewWidth || '100%',
          height: previewHeight || 'auto',
        }}
      >
        {slug ? (
          <iframe
            key={`${deviceMode}-${refreshKey}`}
            src={`/wedding/${slug}`}
            title="Wedding Site Preview"
            style={{
              width: viewport.width,
              height: viewport.height,
              border: 'none',
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-400 text-sm">
            No preview available yet
          </div>
        )}
      </div>
    </div>
  );
}
