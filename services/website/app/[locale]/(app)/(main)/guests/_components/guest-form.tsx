'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';

type Menu = {
  id: string;
  name: string;
};

type GuestFormData = {
  name: string;
  email: string;
  telephone: string;
  address: string;
  table: string;
  menuId: string | null;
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
      menuId: null,
    }
  );
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loadingMenus, setLoadingMenus] = useState(true);
  const [showNewMenuInput, setShowNewMenuInput] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');
  const [creatingMenu, setCreatingMenu] = useState(false);

  useEffect(() => {
    async function fetchMenus() {
      try {
        const response = await fetch('/api/menus');
        if (response.ok) {
          const data = await response.json();
          setMenus(data.data || []);
        }
      } catch (error) {
        console.error('Error fetching menus:', error);
      } finally {
        setLoadingMenus(false);
      }
    }
    fetchMenus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'menuId') {
      setFormData(prev => ({ ...prev, menuId: value || null }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCreateMenu = async () => {
    if (!newMenuName.trim()) return;
    
    setCreatingMenu(true);
    try {
      const response = await fetch('/api/menus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newMenuName.trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        const newMenu = data.data;
        setMenus(prev => [...prev, newMenu].sort((a, b) => a.name.localeCompare(b.name)));
        setFormData(prev => ({ ...prev, menuId: newMenu.id }));
        setNewMenuName('');
        setShowNewMenuInput(false);
      }
    } catch (error) {
      console.error('Error creating menu:', error);
    } finally {
      setCreatingMenu(false);
    }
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

      {/* Menu */}
      <div>
        <label htmlFor="menuId" className="mb-1.5 block text-sm font-medium text-neutral-700">
          {t('form.menu_label')}
        </label>
        <div className="flex gap-2">
          <select
            id="menuId"
            name="menuId"
            value={formData.menuId || ''}
            onChange={handleChange}
            disabled={loadingMenus}
            className="flex-1 rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-neutral-400 focus:outline-none disabled:opacity-50"
          >
            <option value="">{loadingMenus ? t('form.loading_menus') : t('form.select_menu')}</option>
            {menus.map(menu => (
              <option key={menu.id} value={menu.id}>
                {menu.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowNewMenuInput(!showNewMenuInput)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD1] bg-cream-50 text-neutral-600 transition-colors hover:bg-cream-100"
            title={t('form.add_menu')}
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
          </button>
        </div>

        {showNewMenuInput && (
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={newMenuName}
              onChange={(e) => setNewMenuName(e.target.value)}
              placeholder={t('form.new_menu_placeholder')}
              className="flex-1 rounded-xl border border-[#E5DFD1] bg-cream-50 px-4 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-neutral-400 focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateMenu();
                }
              }}
            />
            <button
              type="button"
              onClick={handleCreateMenu}
              disabled={creatingMenu || !newMenuName.trim()}
              className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creatingMenu ? '...' : t('form.create_menu')}
            </button>
          </div>
        )}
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

