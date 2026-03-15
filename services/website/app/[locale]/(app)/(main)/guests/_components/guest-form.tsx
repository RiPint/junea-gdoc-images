'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

type GuestFormData = {
  name: string;
  email: string;
  telephone: string;
  address: string;
  table: string;
};

type GuestFormProps = {
  initialData?: GuestFormData;
  onSubmit: (data: GuestFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel: string;
  submittingLabel: string;
};

export function GuestForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel,
  submittingLabel,
}: GuestFormProps) {
  const t = useTranslations('guests');
  const [formData, setFormData] = useState<GuestFormData>(
    initialData || {
      name: '',
      email: '',
      telephone: '',
      address: '',
      table: '',
    }
  );
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name */}
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-neutral-700">
          {t('form.name_label')} <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          value={formData.name}
          onChange={handleChange}
          placeholder={t('form.name_placeholder')}
          className="w-full rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none"
        />
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-neutral-700">
          {t('form.email_label')}
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder={t('form.email_placeholder')}
          className="w-full rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none"
        />
      </div>

      {/* Telephone */}
      <div>
        <label htmlFor="telephone" className="mb-1.5 block text-sm font-medium text-neutral-700">
          {t('form.telephone_label')}
        </label>
        <input
          type="tel"
          id="telephone"
          name="telephone"
          value={formData.telephone}
          onChange={handleChange}
          placeholder={t('form.telephone_placeholder')}
          maxLength={30}
          className="w-full rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none"
        />
      </div>

      {/* Address */}
      <div>
        <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-neutral-700">
          {t('form.address_label')}
        </label>
        <input
          type="text"
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder={t('form.address_placeholder')}
          className="w-full rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div>
        <label htmlFor="table" className="mb-1.5 block text-sm font-medium text-neutral-700">
          {t('form.table_label')}
        </label>
        <input
          type="text"
          id="table"
          name="table"
          value={formData.table}
          onChange={handleChange}
          placeholder={t('form.table_placeholder')}
          className="w-full rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-cream-100"
        >
          {t('form.cancel')}
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !formData.name.trim()}
          className="flex-1 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

