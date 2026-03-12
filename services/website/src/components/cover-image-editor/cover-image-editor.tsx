'use client';

import { useRef } from 'react';

const MAX_FILE_SIZE = 500_000; // 500KB data URL limit

export type CoverImageEditorLabels = {
  title: string;
  placeholder: string;
  help: string;
  change?: string;
  removeTitle?: string;
  heightLabel?: string;
  positionLabel?: string;
};

type CoverImageEditorProps = {
  coverImage: string | null;
  height: number;
  position: string;
  onImageChange: (image: string | null) => void;
  onHeightChange: (height: number) => void;
  onPositionChange: (position: string) => void;
  labels: CoverImageEditorLabels;
  minHeight?: number;
  maxHeight?: number;
};

export function CoverImageEditor({
  coverImage,
  height,
  position,
  onImageChange,
  onHeightChange,
  onPositionChange,
  labels,
  minHeight = 80,
  maxHeight = 400,
}: CoverImageEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result.length > MAX_FILE_SIZE) {
          alert('Image trop volumineuse. Veuillez choisir une image de moins de 500 Ko.');
          return;
        }
        onImageChange(result);
      };
      reader.readAsDataURL(file);
    }
  }

  function handleUploadClick() {
    fileInputRef.current?.click();
  }

  function handleRemove() {
    onImageChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  const clampedHeight = Math.max(minHeight, Math.min(maxHeight, height || minHeight));

  return (
    <div className="space-y-3">
      {/* Upload / Preview */}
      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {labels.title}
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        {coverImage ? (
          <div className="flex items-end gap-3">
            <div className="relative w-[145px] h-[79px] rounded-lg overflow-hidden border border-dashed border-[#E5DFD1] group">
              <div
                className="w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url(${coverImage})` }}
              />
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-1 right-1 p-0.5 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                title={labels.removeTitle ?? 'Supprimer'}
              >
                <span className="material-symbols-outlined text-white text-[14px]">close</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleUploadClick}
              className="px-4 py-1 bg-[#FF696C] text-cream-50 text-xs font-normal rounded-full hover:bg-[#e85c5f] transition-colors"
            >
              {labels.change ?? 'Changer'}
            </button>
          </div>
        ) : (
          <div
            onClick={handleUploadClick}
            className="w-[145px] h-[79px] border border-dashed border-[#E5DFD1] rounded-lg bg-cream-50 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-cream-100/50 transition-colors"
          >
            <span className="material-symbols-outlined text-lg text-neutral-500 rotate-180">
              publish
            </span>
            <p className="text-[10px] text-neutral-400 font-medium text-center px-2 leading-[150%]">
              {labels.placeholder}
            </p>
          </div>
        )}
        <p className="text-[10px] text-neutral-400 leading-[150%] tracking-[-0.02em] pt-1">
          {labels.help}
        </p>
      </div>

      {/* Height & Position controls — only when image is set */}
      {coverImage && (
        <CoverImageControls
          height={clampedHeight}
          position={position}
          onHeightChange={onHeightChange}
          onPositionChange={onPositionChange}
          heightLabel={labels.heightLabel}
          positionLabel={labels.positionLabel}
          minHeight={minHeight}
          maxHeight={maxHeight}
        />
      )}
    </div>
  );
}

type CoverImageControlsProps = {
  height: number;
  position: string;
  onHeightChange: (height: number) => void;
  onPositionChange: (position: string) => void;
  heightLabel?: string;
  positionLabel?: string;
  minHeight: number;
  maxHeight: number;
};

const POSITIONS = [
  { value: 'top', icon: 'vertical_align_top' },
  { value: 'center', icon: 'vertical_align_center' },
  { value: 'bottom', icon: 'vertical_align_bottom' },
] as const;

const POSITION_TITLES: Record<string, string> = {
  top: 'Haut',
  center: 'Centre',
  bottom: 'Bas',
};

function CoverImageControls({
  height,
  position,
  onHeightChange,
  onPositionChange,
  heightLabel,
  positionLabel,
  minHeight,
  maxHeight,
}: CoverImageControlsProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
            {heightLabel ?? "Hauteur de l\u2019image"}
          </label>
          <span className="text-[10px] text-neutral-500">{height}px</span>
        </div>
        <input
          type="range"
          min={minHeight}
          max={maxHeight}
          value={height}
          onChange={(e) => onHeightChange(Number(e.target.value))}
          className="w-full h-1.5 bg-[#E5DFD1] rounded-full appearance-none cursor-pointer accent-[#FF696C]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[10px] font-medium text-neutral-900 tracking-[-0.02em]">
          {positionLabel ?? "Position de l\u2019image"}
        </label>
        <div className="flex gap-1">
          {POSITIONS.map((pos) => (
            <button
              key={pos.value}
              type="button"
              onClick={() => onPositionChange(pos.value)}
              className={`flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                position === pos.value
                  ? 'bg-[#FFC2C3] text-neutral-900'
                  : 'bg-cream-50 border border-[#E5DFD1] text-neutral-600 hover:bg-cream-100'
              }`}
              title={POSITION_TITLES[pos.value]}
            >
              <span className="material-symbols-outlined text-[16px]">{pos.icon}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
