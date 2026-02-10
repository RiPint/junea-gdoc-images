// W-HA API Account types
export type WhaAccountType = "NATURAL_PERSON" | "LEGAL_PERSON";

export type WhaCreateAccountRequest = {
  type: WhaAccountType;
  firstName: string;
  lastName: string;
  email: string;
  birthDate?: string;
  nationality?: string;
  address?: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
};

export type WhaAccount = {
  id: string; // AS-XXX
  type: WhaAccountType;
  status: string;
  firstName: string;
  lastName: string;
  email: string;
};

// Wallet types
export type WhaCreateWalletRequest = {
  accountId: string;
  label: string;
  currency: string;
};

export type WhaWallet = {
  id: string; // WE-XXX
  accountId: string;
  label: string;
  currency: string;
  balance: number;
};

// Cash-in (card payment) types
export type WhaCashInRequest = {
  walletId: string;
  amount: number;
  currency: string;
  returnUrl: string;
  cancelUrl?: string;
  feeAmount?: number;
  feeWalletId?: string;
  metadata?: Record<string, string>;
};

export type WhaCashInResponse = {
  transactionId: string;
  paymentPageUrl: string;
  status: string;
};

export type WhaTransactionStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "REFUNDED";

export type WhaTransaction = {
  id: string;
  status: WhaTransactionStatus;
  amount: number;
  currency: string;
  createdAt: string;
};

// Bank account types
export type WhaLinkBankAccountRequest = {
  accountId: string;
  iban: string;
  bic: string;
  label?: string;
};

export type WhaBankAccount = {
  id: string; // BA-XXX
  accountId: string;
  iban: string;
  bic: string;
  status: string;
};

// Cash-out (withdrawal) types
export type WhaCashOutRequest = {
  walletId: string;
  bankAccountId: string;
  amount: number;
  currency: string;
  label?: string;
};

export type WhaCashOutResponse = {
  transactionId: string;
  status: string;
};

// Webhook types
export type WhaWebhookEvent = {
  eventType: string;
  transactionId: string;
  status: WhaTransactionStatus;
  amount?: number;
  timestamp: string;
  signature: string;
};
