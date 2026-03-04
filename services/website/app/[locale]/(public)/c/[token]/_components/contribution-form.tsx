'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

type ContributionFormProps = {
  token: string;
  selectedItemId: string | null;
  accentColor?: string;
};

const AMOUNT_PRESETS = [25, 50, 100, 150];

export function ContributionForm({ token, selectedItemId, accentColor = '#FF696C' }: ContributionFormProps) {
  const t = useTranslations('cagnotte.public');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [amount, setAmount] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustom = amount === null;
  const finalAmount = isCustom ? Number(customAmount) || 0 : amount;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !finalAmount) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/cagnotte/${token}/contribute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contributorName: name,
          contributorEmail: email,
          amount: finalAmount,
          message: message || undefined,
          potItemId: selectedItemId || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Payment failed');
        return;
      }

      if (data.paymentPageUrl) {
        window.location.href = data.paymentPageUrl;
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-cream-50 rounded-2xl border border-[#E5DFD1] p-6">
      <h3 className="font-heading text-xl font-bold tracking-[-0.02em] text-neutral-900 mb-4">
        {t('contribute')}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount presets */}
        <div>
          <label className="text-xs font-medium text-neutral-700 mb-2 block">{t('amount_label')}</label>
          <div className="flex flex-wrap gap-2">
            {AMOUNT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => { setAmount(preset); setCustomAmount(''); }}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-colors border"
                style={
                  amount === preset
                    ? { borderColor: accentColor, backgroundColor: `${accentColor}15`, color: accentColor }
                    : { borderColor: '#E5DFD1', color: '#525252' }
                }
              >
                {preset} €
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmount(null)}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-colors border"
              style={
                isCustom
                  ? { borderColor: accentColor, backgroundColor: `${accentColor}15`, color: accentColor }
                  : { borderColor: '#E5DFD1', color: '#525252' }
              }
            >
              {t('custom_amount')}
            </button>
          </div>
          {isCustom && (
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="0"
              min="1"
              className="mt-2 w-[140px] px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-neutral-300"
            />
          )}
        </div>

        {/* Name & Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-neutral-700 mb-1 block">{t('name_label')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('name_placeholder')}
              required
              className="w-full px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-neutral-700 mb-1 block">{t('email_label')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('email_placeholder')}
              required
              className="w-full px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
            />
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="text-xs font-medium text-neutral-700 mb-1 block">{t('message_label')}</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('message_placeholder')}
            rows={2}
            className="w-full px-3 py-2 bg-cream-50 border border-[#E5DFD1] rounded-xl text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 resize-none"
          />
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || !finalAmount || !name || !email}
          className="w-full py-3 text-white text-sm font-medium rounded-full transition-colors disabled:opacity-50 hover:opacity-90"
          style={{ backgroundColor: accentColor }}
        >
          {isSubmitting ? '...' : t('submit', { amount: finalAmount })}
        </button>

        <p className="text-[10px] text-neutral-400 text-center">{t('fees_info')}</p>
      </form>
    </div>
  );
}
