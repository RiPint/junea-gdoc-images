'use client';

import { useTranslations } from 'next-intl';
import { useState, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { FormConfig } from './rsvp-types';

type RsvpShareViewProps = {
  weddingToken: string | null;
  formConfig: FormConfig;
};

export function RsvpShareView({ weddingToken, formConfig }: RsvpShareViewProps) {
  const t = useTranslations('rsvp.share');
  const [copied, setCopied] = useState(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareLink = weddingToken ? `${baseUrl}/r/${weddingToken}` : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownloadQR = useCallback(() => {
    const svg = document.getElementById('rsvp-qr-code');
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
      link.download = 'rsvp-qr-code.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  }, []);

  const socialLinks = [
    { id: 'messenger', label: 'Messenger', icon: 'messenger' },
    { id: 'instagram', label: 'Instagram', icon: 'instagram' },
    { id: 'whatsapp', label: "What's app", icon: 'whatsapp' },
    { id: 'mail', label: 'Mail', icon: 'mail' },
  ];

  return (
    <div className="flex flex-1 justify-center gap-12 pt-8">
      {/* Left Column - Share Form */}
      <div className="w-[482px]">
        {/* Share Section Header */}
        <div className="mb-6">
          <h3 className="font-heading text-2xl font-bold leading-[140%] tracking-[-0.02em] text-neutral-900 mb-1">
            {t('title')}
          </h3>
          <p className="text-xs text-neutral-900 leading-[150%] tracking-[-0.02em]">
            {t('description')}
          </p>
        </div>

        {/* Link Input with Copy Button */}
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

        {/* QR Code Section */}
        <div className="flex items-center gap-2 mb-6">
          {/* QR Code */}
          <div className="w-[123px] h-[123px] bg-cream-50 rounded-lg border border-[#E5DFD1] flex items-center justify-center">
            {shareLink ? (
              <QRCodeSVG
                id="rsvp-qr-code"
                value={shareLink}
                size={107}
                bgColor="#FFFCF5"
                fgColor="#2A2825"
                level="M"
              />
            ) : (
              <div className="w-[107px] h-[107px] bg-cream-100 rounded animate-pulse" />
            )}
          </div>

          {/* Download Button */}
          <button
            onClick={handleDownloadQR}
            disabled={!shareLink}
            className="flex items-center justify-center px-2.5 py-2 border border-[#E5DFD1] rounded-xl min-w-[118px] disabled:opacity-50"
          >
            <span className="text-sm font-medium text-neutral-500">{t('download')}</span>
          </button>
        </div>

        {/* Embed Checkbox */}
        <label className="flex items-center gap-3 mb-8 cursor-pointer">
          <div className="w-[18px] h-[18px] bg-cream-50 border border-[#E5DFD1] rounded" />
          <span className="text-xs text-neutral-900 leading-[150%] tracking-[-0.02em]">
            {t('embed_checkbox')}
          </span>
        </label>

        {/* Share Via Section */}
        <div>
          <h4 className="font-heading text-base font-bold leading-[140%] tracking-[-0.02em] text-neutral-900 mb-4">
            {t('share_via')}
          </h4>
          <div className="flex items-center gap-1.5">
            {socialLinks.map((social) => (
              <button
                key={social.id}
                className="flex flex-col items-center justify-center w-[59px] gap-1 hover:opacity-80 transition-opacity"
              >
                <div className="w-5 h-5 flex items-center justify-center">
                  {social.id === 'messenger' && (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle cx="10" cy="10" r="10" fill="#2A2825"/>
                      <path d="M10 4C6.13 4 3 6.87 3 10.5c0 2.04.99 3.86 2.55 5.05v2.45l2.35-1.29c.63.17 1.29.27 1.99.27 3.87 0 7-2.87 7-6.48C17 6.87 13.87 4 10 4zm.7 8.7l-1.78-1.9-3.47 1.9 3.82-4.06 1.82 1.9 3.43-1.9-3.82 4.06z" fill="#FFFCF5"/>
                    </svg>
                  )}
                  {social.id === 'instagram' && (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <rect width="20" height="20" rx="5" fill="#2A2825"/>
                      <circle cx="10" cy="10" r="3" stroke="#FFFCF5" strokeWidth="1.5" fill="none"/>
                      <circle cx="14.5" cy="5.5" r="1" fill="#FFFCF5"/>
                    </svg>
                  )}
                  {social.id === 'whatsapp' && (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle cx="10" cy="10" r="10" fill="#2A2825"/>
                      <path d="M10 4.5c-3.04 0-5.5 2.46-5.5 5.5 0 .97.25 1.88.7 2.67L4.5 15.5l2.92-.77c.76.41 1.63.65 2.58.65 3.04 0 5.5-2.46 5.5-5.5S13.04 4.5 10 4.5zm0 10c-.82 0-1.59-.21-2.26-.58l-.16-.1-1.66.44.44-1.62-.11-.17A4.48 4.48 0 015.5 10c0-2.49 2.01-4.5 4.5-4.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5z" fill="#FFFCF5"/>
                    </svg>
                  )}
                  {social.id === 'mail' && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2A2825" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2"/>
                      <path d="M22 6L12 13 2 6"/>
                    </svg>
                  )}
                </div>
                <span className="text-[8px] text-neutral-900 leading-[150%] tracking-[-0.02em]">
                  {social.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column - Link Preview */}
      <div className="w-[482px]">
        {/* Preview Section Header */}
        <div className="mb-6">
          <h3 className="font-heading text-2xl font-bold leading-[140%] tracking-[-0.02em] text-neutral-900 mb-1">
            {t('preview_title')}
          </h3>
          <p className="text-xs text-neutral-900 leading-[150%] tracking-[-0.02em]">
            {t('preview_description')}
          </p>
        </div>

        {/* Preview Card */}
        <div className="border-l border-neutral-500 pl-2.5">
          {/* Junea Logo Mini */}
          <div className="flex items-center gap-1 mb-1">
            <svg width="9" height="12" viewBox="0 0 22 30" fill="none">
              <path d="M20.7888 15.0831L20.4865 23.0765C20.4865 23.0765 20.1922 28.1504 17.0912 29.0986C17.069 29.105 17.0467 29.1082 17.0228 29.1082H10.0238C10.0095 29.1082 9.99678 29.1082 9.98405 29.1114C9.8154 29.1416 8.57438 29.2959 7.23472 27.7224C5.89506 26.1488 5.58003 23.7082 5.56094 23.5522C5.56094 23.5475 5.56094 23.5427 5.56094 23.5379C5.50526 23.277 5.42729 20.7027 5.58163 19.4267C5.58799 19.3757 5.61026 19.3296 5.64845 19.2946C5.70732 19.2405 5.82187 19.1737 6.04303 19.1291C6.37078 19.0639 6.52512 19.293 6.57762 19.398C6.59194 19.4283 6.59989 19.4601 6.59989 19.4951V20.1935C6.59989 20.1935 6.44875 23.3518 6.89742 24.4798C6.89742 24.4798 7.78204 26.8982 8.93078 27.5728C10.0795 28.2474 11.1837 28.0629 11.2871 28.0469C11.2935 28.0469 11.2967 28.0454 11.303 28.0438C11.4239 28.0167 12.8097 27.6715 13.47 25.9929C14.1383 24.3 14.1351 22.9636 14.1351 22.8697C14.1351 22.8665 14.1351 22.8633 14.1351 22.8585L14.3849 16.7314L14.6219 4.13512L14.6363 3.08503C14.6379 2.96411 14.7365 2.86865 14.8558 2.86865L20.8238 2.90366C20.9464 2.90366 21.0434 3.00548 21.0418 3.1264L20.7904 15.0783L20.7888 15.0831Z" fill="#2A2825"/>
              <path d="M4.22297 16.7998C2.75444 16.1491 1.67094 14.9256 1.10453 13.5653C0.538113 12.2049 0.45697 10.7141 0.652668 9.2758C0.756086 8.51528 0.939057 7.74839 1.35591 7.07697C2.02097 6.00142 3.23494 5.25681 4.53164 4.81928C5.82834 4.38174 7.21891 4.21945 8.59676 4.06194C9.87755 3.91397 11.1583 3.76601 12.4391 3.61963" stroke="#2A2825" strokeWidth="1.11373" strokeMiterlimit="10" strokeLinecap="round"/>
            </svg>
            <span className="text-[10px] font-bold text-neutral-900">JUNEA</span>
          </div>

          {/* Link Title */}
          <h4 className="font-heading text-base font-bold leading-[140%] tracking-[-0.02em] text-[#4358F5] mb-1">
            {formConfig.title}
          </h4>
          <p className="text-xs text-neutral-900 leading-[150%] tracking-[-0.02em] mb-3">
            {formConfig.subtitle}
          </p>

          {/* Preview Image */}
          {formConfig.coverImage ? (
            <div
              className="w-[371px] h-[189px] rounded-[20px] bg-neutral-200 overflow-hidden"
              style={{
                backgroundImage: `url(${formConfig.coverImage})`,
                backgroundSize: 'cover',
                backgroundPosition: formConfig.coverImagePosition || 'center',
              }}
            />
          ) : (
            <div className="w-[371px] h-[189px] rounded-[20px] bg-cream-100 border border-dashed border-[#E5DFD1] flex items-center justify-center">
              <span className="text-xs text-neutral-400">Aucune image de couverture</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
