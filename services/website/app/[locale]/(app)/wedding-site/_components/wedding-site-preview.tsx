'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

type DeviceMode = 'desktop' | 'mobile';

type WeddingSitePreviewProps = {
  deviceMode?: DeviceMode;
  slug?: string | null;
  refreshKey?: string | number;
  onSectionHover?: (sectionId: string | null) => void;
  hoveredSection?: string | null;
  onFieldUpdate?: (sectionId: string, fieldPath: string, value: string) => void;
  isReloading?: boolean;
};

// Real viewport sizes for the iframe content
const VIEWPORT_SIZES = {
  desktop: { width: 1440, height: 6000 },
  mobile: { width: 375, height: 812 },
};

export function WeddingSitePreview({ 
  deviceMode = 'desktop', 
  slug, 
  refreshKey,
  onSectionHover,
  onFieldUpdate,
  isReloading = false,
}: WeddingSitePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [isIframeReloading, setIsIframeReloading] = useState(false);
  const prevRefreshKeyRef = useRef(refreshKey);
  const viewport = VIEWPORT_SIZES[deviceMode];
  const isMobile = deviceMode === 'mobile';
  
  // Track when refreshKey changes to show loading state
  useEffect(() => {
    if (prevRefreshKeyRef.current !== refreshKey) {
      setIsIframeReloading(true);
      prevRefreshKeyRef.current = refreshKey;
    }
  }, [refreshKey]);
  
  // Combined loading state
  const showLoadingOverlay = isReloading || isIframeReloading;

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

  // Handle messages from the iframe
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const { data } = event;
      
      if (data?.type === 'EDITOR_MODE_CHECK') {
        // Iframe is asking if it should be in editor mode
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'EDITOR_MODE_INIT' }, 
          '*'
        );
      }
      
      if (data?.type === 'EDITOR_MODE_READY') {
        // Iframe is ready for editor mode
        setIframeLoaded(true);
      }
      
      if (data?.type === 'SECTION_HOVER' && onSectionHover) {
        // Iframe reports a section hover
        onSectionHover(data.sectionId);
      }

      if (data?.type === 'SECTION_MOVE') {
        handleMoveSection(data.sectionId, data.direction);
      }

      if (data?.type === 'SECTION_DELETE') {
        handleDeleteSection(data.sectionId);
      }

      if (data?.type === 'FIELD_UPDATE' && onFieldUpdate) {
        // Iframe reports a field update from inline editing
        onFieldUpdate(data.sectionId, data.fieldPath, data.value);
      }
    }

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onSectionHover, onFieldUpdate]);

  // Initialize editor mode when iframe loads
  const handleIframeLoad = useCallback(() => {
    // Clear reloading state
    setIsIframeReloading(false);
    
    // Send editor mode init after a small delay to ensure the iframe is ready
    setTimeout(() => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'EDITOR_MODE_INIT' }, 
        '*'
      );
    }, 100);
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

  // Build iframe URL with edit mode parameter
  const iframeUrl = slug ? `/wedding/${slug}?edit=true` : null;

  return (
    <div 
      ref={containerRef}
      className={`h-full w-full overflow-auto relative ${isMobile ? 'flex justify-center items-center' : ''}`}
    >
      <div
        className={`relative bg-white overflow-hidden ${isMobile ? 'rounded-[12px] shadow-medium flex-shrink-0' : ''}`}
        style={{
          width: previewWidth || '100%',
          height: previewHeight || 'auto',
        }}
      >
        {iframeUrl ? (
          <>
            <iframe
              ref={iframeRef}
              key={`${deviceMode}-${refreshKey}`}
              src={iframeUrl}
              title="Wedding Site Preview"
              onLoad={handleIframeLoad}
              style={{
                width: viewport.width,
                height: viewport.height,
                border: 'none',
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            />
            
            {/* Loading Overlay */}
            {showLoadingOverlay && (
              <div className="absolute inset-0 bg-neutral-900/20 backdrop-blur-[1px] flex items-center justify-center z-50 transition-opacity">
                <div className="flex flex-col items-center gap-3 p-6 bg-white/90 rounded-2xl shadow-lg">
                  <div className="h-8 w-8 animate-spin rounded-full border-3 border-neutral-200 border-t-neutral-600" />
                  <span className="text-sm font-medium text-neutral-600">Mise à jour...</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-400 text-sm">
            No preview available yet
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Handles moving a section up or down in the wedding site.
 * 
 * IMPLEMENTATION GUIDE:
 * To implement the backend for section reordering:
 * 
 * 1. Create an API endpoint: PATCH /api/wedding-site/sections/[id]/position
 *    - Request body: { direction: 'up' | 'down' }
 *    - Response: { success: boolean, sections: WeddingSiteSection[] }
 * 
 * 2. Server action (app/actions/wedding-site.ts):
 *    export async function moveWeddingSiteSection(sectionId: string, direction: 'up' | 'down') {
 *      const session = await auth();
 *      if (!session?.user) throw new Error('Unauthorized');
 *      
 *      const wedding = await findWeddingByUserId(db, session.user.id);
 *      const site = await findWeddingSiteByWeddingId(db, wedding.id);
 *      
 *      const sections = [...site.siteStructure.sections];
 *      const index = sections.findIndex(s => s.id === sectionId);
 *      
 *      if (index === -1) throw new Error('Section not found');
 *      
 *      const newIndex = direction === 'up' ? index - 1 : index + 1;
 *      if (newIndex < 0 || newIndex >= sections.length) return sections;
 *      
 *      // Swap positions
 *      [sections[index], sections[newIndex]] = [sections[newIndex], sections[index]];
 *      
 *      await updateWeddingSite(db, site.id, {
 *        siteStructure: { ...site.siteStructure, sections },
 *      });
 *      
 *      return sections;
 *    }
 */
function handleMoveSection(sectionId: string, direction: 'up' | 'down') {
  console.log('Move section:', sectionId, direction);
  // TODO: Implement backend call
}

/**
 * Handles deleting a section from the wedding site.
 * 
 * IMPLEMENTATION GUIDE:
 * To implement the backend for section deletion:
 * 
 * 1. Create an API endpoint: DELETE /api/wedding-site/sections/[id]
 *    - Response: { success: boolean }
 * 
 * 2. Server action (app/actions/wedding-site.ts):
 *    export async function deleteWeddingSiteSection(sectionId: string) {
 *      const session = await auth();
 *      if (!session?.user) throw new Error('Unauthorized');
 *      
 *      const wedding = await findWeddingByUserId(db, session.user.id);
 *      const site = await findWeddingSiteByWeddingId(db, wedding.id);
 *      
 *      const sections = site.siteStructure.sections.filter(s => s.id !== sectionId);
 *      
 *      await updateWeddingSite(db, site.id, {
 *        siteStructure: { ...site.siteStructure, sections },
 *      });
 *      
 *      return { success: true };
 *    }
 * 
 * 3. Consider adding a confirmation dialog before deletion
 * 4. Consider soft-delete (setting enabled: false) vs hard delete
 */
function handleDeleteSection(sectionId: string) {
  console.log('Delete section:', sectionId);
  // TODO: Implement backend call with confirmation
}
