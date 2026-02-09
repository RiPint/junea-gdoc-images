'use client';

type FontDropdownProps = {
  value: string;
  onChange: (value: string) => void;
  fonts: string[];
};

export function FontDropdown({ value, onChange, fonts }: FontDropdownProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm text-neutral-500 font-medium appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-neutral-300"
      >
        {fonts.map((font) => (
          <option key={font} value={font}>{font}</option>
        ))}
      </select>
      <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-neutral-400 pointer-events-none">
        keyboard_arrow_down
      </span>
    </div>
  );
}
