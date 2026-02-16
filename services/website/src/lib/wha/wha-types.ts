// W-HA API Account types

export type WhaCreateAccountRequest = {
  firstName: string;
  lastName: string;
  email: string;
  birthDate?: string; // YYYY-MM-DD
  birthCountry?: string; // ISO 3166-1 alpha-3
  birthCity?: string;
  nationality?: string; // ISO 3166-1 alpha-3
  address?: {
    label1: string;
    zipCode: string;
    city: string;
    country: string; // ISO 3166-1 alpha-3
  };
};

export type WhaAccount = {
  id: string; // AS-XXX
};

// Wallet types
export type WhaCreateWalletRequest = {
  accountId: string;
  currency?: string;
  tag?: string;
};

export type WhaWallet = {
  id: string; // WE-XXX
  account_id: string;
  status: string;
  type: string;
  balance: number;
  balance_available: number;
  currency: string;
  tag?: string;
};

// Cash-in (card payment) types
export type WhaCashInRequest = {
  walletId: string;
  amount: number;
  returnUrl: string;
  returnUrlFail?: string;
  feeAmount?: number;
  feeWalletId?: string;
  partnerRef: string;
  tag?: string;
};

export type WhaCashInResponse = {
  id: string; // TX-XXX
  redirect_url: string;
  payment_url: string;
  payment_token: string;
};

export type WhaTransactionStatus =
  | "INITIATED"
  | "AUTHORIZED"
  | "CANCELLED"
  | "CONFIRMED"
  | "FAILED"
  | "REFUNDED"
  | "TIMED_OUT"
  | "TO_VALIDATE"
  | "REJECTED";

export type WhaTransaction = {
  id: string;
  status: WhaTransactionStatus;
  type: string;
  amount: number;
  fees?: number;
  currency: string;
  creation_date: string;
  execution_date?: string;
};

// Bank account types
export type WhaLinkBankAccountRequest = {
  accountId: string;
  iban: string;
  bic?: string;
  holderName: string;
};

export type WhaBankAccount = {
  id: string; // BA-XXX
  account_id: string;
  number: string;
  bic?: string;
  status: string;
  holder_name: string;
};

// Cash-out (withdrawal) types
export type WhaCashOutRequest = {
  senderWalletId: string;
  bankAccountId: string;
  amount: number;
  partnerRef: string;
};

export type WhaCashOutResponse = {
  id: string; // TX-XXX
  sender_balance: number;
  sender_available_balance: number;
};

// Webhook types (notification system)
export type WhaWebhookEvent = {
  creation_date: string;
  details: Array<{ key: string; value: string }>;
};
