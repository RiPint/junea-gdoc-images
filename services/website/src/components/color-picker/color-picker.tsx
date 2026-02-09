'use client';

type ColorPickerProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  return (
    <div className="flex items-center gap-2 px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-[19px] h-[19px] rounded border border-[#E5DFD1] cursor-pointer"
      />
      <span className="text-sm text-neutral-500 flex-1">{label}</span>
    </div>
  );
}
