'use client';

import { useTranslations } from 'next-intl';
import { useState, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { publishCagnotte } from '@actions/cagnotte';

type CagnotteShareViewProps = {
  weddingToken: string | null;
  isPublished: boolean;
  onPublish: () => void;
};

export function CagnotteShareView({ weddingToken, isPublished, onPublish }: CagnotteShareViewProps) {
  const t = useTranslations('cagnotte.share');
  const [copied, setCopied] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareLink = weddingToken ? `${baseUrl}/c/${weddingToken}` : '';

  async function handlePublish() {
    setIsPublishing(true);
    try {
      const result = await publishCagnotte();
      console.log('[cagnotte-publish] result:', JSON.stringify(result));
      if (result.success) {
        onPublish();
      } else {
        console.error('[cagnotte-publish] failed:', result.error);
      }
    } catch (error) {
      console.error('[cagnotte-publish] exception:', error);
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  const handleDownloadQR = useCallback(() => {
    const svg = document.getElementById('cagnotte-qr-code');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      if (ctx) {
        ctx.fillStyle = '#FFFCF5';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, 400, 400);
      }
      const link = document.createElement('a');
      link.download = 'cagnotte-qr-code.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  }, []);

  if (!isPublished) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="material-symbols-outlined text-[48px] text-neutral-300 mb-4">link_off</span>
        <p className="text-sm text-neutral-500 mb-4">{t('not_published')}</p>
        <button
          onClick={handlePublish}
          disabled={isPublishing}
          className="px-6 py-2 bg-[#FF696C] text-cream-50 text-sm font-medium rounded-full hover:bg-[#e85c5f] transition-colors disabled:opacity-50"
        >
          {isPublishing ? '...' : t('publish')}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 justify-center gap-12 pt-8">
      <div className="w-[482px]">
        <div className="mb-6">
          <h3 className="font-heading text-2xl font-bold leading-[140%] tracking-[-0.02em] text-neutral-900 mb-1">
            {t('title')}
          </h3>
          <p className="text-xs text-neutral-900 leading-[150%] tracking-[-0.02em]">
            {t('description')}
          </p>
        </div>

        {/* Link + Copy */}
        <div className="flex items-center gap-2 mb-6">
          <div className="flex-1 max-w-[297px]">
            <div className="flex items-center px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl">
              <span className="text-xs text-neutral-900 truncate">{shareLink}</span>
            </div>
          </div>
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center px-2.5 py-2 bg-neutral-900 border border-[#E5DFD1] rounded-xl min-w-[118px]"
          >
            <span className="text-sm font-medium text-cream-100">
              {copied ? t('copied') : t('copy_link')}
            </span>
          </button>
        </div>

        {/* QR Code */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-[123px] h-[123px] bg-cream-50 rounded-lg border border-[#E5DFD1] flex items-center justify-center">
            {shareLink ? (
              <QRCodeSVG id="cagnotte-qr-code" value={shareLink} size={107} bgColor="#FFFCF5" fgColor="#2A2825" level="M" />
            ) : (
              <div className="w-[107px] h-[107px] bg-cream-100 rounded animate-pulse" />
            )}
          </div>
          <button
            onClick={handleDownloadQR}
            disabled={!shareLink}
            className="flex items-center justify-center px-2.5 py-2 border border-[#E5DFD1] rounded-xl min-w-[118px] disabled:opacity-50"
          >
            <span className="text-sm font-medium text-neutral-500">{t('download')}</span>
          </button>
        </div>

        {/* Share via */}
        <div>
          <h4 className="font-heading text-base font-bold leading-[140%] tracking-[-0.02em] text-neutral-900 mb-4">
            {t('share_via')}
          </h4>
          <div className="flex items-center gap-1.5">
            {['whatsapp', 'mail'].map((id) => (
              <button key={id} className="flex flex-col items-center justify-center w-[59px] gap-1 hover:opacity-80 transition-opacity">
                <span className="material-symbols-outlined text-[20px] text-neutral-700">
                  {id === 'whatsapp' ? 'chat' : 'mail'}
                </span>
                <span className="text-[8px] text-neutral-900 leading-[150%] tracking-[-0.02em] capitalize">{id}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="w-[482px]">
        <div className="mb-6">
          <h3 className="font-heading text-2xl font-bold leading-[140%] tracking-[-0.02em] text-neutral-900 mb-1">
            {t('preview_title')}
          </h3>
          <p className="text-xs text-neutral-900 leading-[150%] tracking-[-0.02em]">
            {t('preview_description')}
          </p>
        </div>
      </div>
    </div>
  );
}
