'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import {
  setupPaymentAccount,
  getPaymentAccountStatus,
  linkBankAccountAction,
  initiateCashOutAction,
  deletePaymentAccount,
} from '@actions/cagnotte';

type PaymentSetupSectionProps = {
  kycStatus: string | null;
  hasAccount: boolean;
  hasBankAccount: boolean;
  hasWallet: boolean;
};

export function PaymentSetupSection({ kycStatus, hasAccount, hasBankAccount, hasWallet }: PaymentSetupSectionProps) {
  const t = useTranslations('cagnotte.builder.payment_setup');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [iban, setIban] = useState('');
  const [bic, setBic] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [currentKyc, setCurrentKyc] = useState(kycStatus);
  const [bankLinked, setBankLinked] = useState(hasBankAccount);
  const [accountExists, setAccountExists] = useState(hasAccount);

  async function handleDeleteAccount() {
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await deletePaymentAccount();
      if (result.success) {
        setAccountExists(false);
        setCurrentKyc(null);
        setBankLinked(false);
      } else {
        setError(result.error ?? 'Unknown error');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSetupAccount() {
    if (!firstName || !lastName || !email || !birthDate) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await setupPaymentAccount({ firstName, lastName, email, birthDate });
      console.log('[payment-setup] result:', JSON.stringify(result));
      if (result.success) {
        setCurrentKyc(result.kycStatus ?? 'pending');
      } else {
        setError(result.error ?? 'Unknown error');
      }
    } catch (err) {
      console.error('[payment-setup] exception:', err);
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLinkBank() {
    if (!iban || !bic) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await linkBankAccountAction(iban, bic);
      console.log('[bank-link] result:', JSON.stringify(result));
      if (result.success) {
        setBankLinked(true);
      } else {
        setError(result.error ?? 'Unknown error');
      }
    } catch (err) {
      console.error('[bank-link] exception:', err);
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleWithdraw() {
    const amount = Number(withdrawAmount);
    if (!amount || amount <= 0) return;
    setIsSubmitting(true);
    try {
      await initiateCashOutAction(amount);
      setWithdrawAmount('');
    } catch (error) {
      console.error('Withdraw failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  // No account yet
  if (!hasWallet && !currentKyc && !accountExists) {
    return (
      <div className="border border-[#E5DFD1] rounded-xl p-4 space-y-3">
        <h4 className="text-sm font-bold text-neutral-900">{t('title')}</h4>
        <p className="text-xs text-neutral-500">{t('description')}</p>
        <div className="space-y-2">
          <input
            value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={t('first_name')}
            className="w-full px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
          <input
            value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder={t('last_name')}
            className="w-full px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
          <input
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('email')} type="email"
            className="w-full px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
          <input
            value={birthDate} onChange={(e) => setBirthDate(e.target.value)} placeholder={t('birth_date')} type="date"
            className="w-full px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
        </div>
        {error && (
          <p className="text-xs text-red-500">{error}</p>
        )}
        <button
          onClick={handleSetupAccount} disabled={isSubmitting || !firstName || !lastName || !email || !birthDate}
          className="px-4 py-1.5 bg-[#FF696C] text-cream-50 text-xs font-medium rounded-full hover:bg-[#e85c5f] transition-colors disabled:opacity-50"
        >
          {t('setup_account')}
        </button>
      </div>
    );
  }

  return (
    <div className="border border-[#E5DFD1] rounded-xl p-4 space-y-3">
      <h4 className="text-sm font-bold text-neutral-900">{t('title')}</h4>

      {/* KYC Status */}
      {currentKyc && (
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${currentKyc === 'verified' ? 'bg-green-500' : 'bg-amber-500'}`} />
          <span className="text-xs text-neutral-700">
            {t(`kyc_status.${currentKyc}` as Parameters<typeof t>[0])}
          </span>
        </div>
      )}

      {/* Delete account */}
      {accountExists && (
        <button
          onClick={handleDeleteAccount}
          disabled={isSubmitting}
          className="px-3 py-1 text-xs text-red-600 border border-red-300 rounded-full hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? 'Suppression...' : 'Supprimer le compte de paiement'}
        </button>
      )}

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {/* Bank account */}
      {!bankLinked ? (
        <div className="space-y-2 pt-2">
          <p className="text-xs font-medium text-neutral-700">{t('link_bank')}</p>
          <input
            value={iban} onChange={(e) => setIban(e.target.value)} placeholder={t('iban_placeholder')}
            className="w-full px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
          <input
            value={bic} onChange={(e) => setBic(e.target.value)} placeholder={t('bic_placeholder')}
            className="w-full px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
          />
          {error && (
            <p className="text-xs text-red-500">{error}</p>
          )}
          <button
            onClick={handleLinkBank} disabled={isSubmitting || !iban || !bic}
            className="px-4 py-1.5 bg-[#FF696C] text-cream-50 text-xs font-medium rounded-full hover:bg-[#e85c5f] transition-colors disabled:opacity-50"
          >
            {t('link_bank')}
          </button>
        </div>
      ) : (
        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span>
            <span className="text-xs text-neutral-700">{t('bank_linked')}</span>
          </div>
          {/* Withdraw */}
          <div className="flex gap-2 items-center pt-1">
            <input
              type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder={t('withdraw_amount')}
              className="flex-1 px-2.5 py-1.5 bg-cream-50 border border-[#E5DFD1] rounded-lg text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300"
            />
            <button
              onClick={handleWithdraw} disabled={isSubmitting || !withdrawAmount}
              className="px-4 py-1.5 bg-neutral-900 text-cream-50 text-xs font-medium rounded-full hover:bg-neutral-800 transition-colors disabled:opacity-50"
            >
              {t('withdraw')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
