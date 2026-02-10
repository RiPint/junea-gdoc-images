import { whaFetch } from "./wha-client";
import type {
  WhaAccount,
  WhaCreateAccountRequest,
  WhaWallet,
  WhaCreateWalletRequest,
  WhaCashInRequest,
  WhaCashInResponse,
  WhaTransaction,
  WhaLinkBankAccountRequest,
  WhaBankAccount,
  WhaCashOutRequest,
  WhaCashOutResponse,
} from "./wha-types";

export async function createCoupleAccount(
  data: WhaCreateAccountRequest
): Promise<WhaAccount> {
  return whaFetch<WhaAccount>("POST", "/v1/accounts", data as unknown as Record<string, unknown>);
}

export async function createPotWallet(
  accountId: string,
  label = "Cagnotte mariage"
): Promise<WhaWallet> {
  const request: WhaCreateWalletRequest = {
    accountId,
    label,
    currency: "EUR",
  };
  return whaFetch<WhaWallet>("POST", "/v1/wallets", request as unknown as Record<string, unknown>);
}

export async function initiateCashIn(params: {
  walletId: string;
  amount: number;
  returnUrl: string;
  cancelUrl?: string;
  feeAmount?: number;
  metadata?: Record<string, string>;
}): Promise<WhaCashInResponse> {
  const feesWalletId = process.env.WHA_FEES_WALLET_ID;

  const request: WhaCashInRequest = {
    walletId: params.walletId,
    amount: params.amount,
    currency: "EUR",
    returnUrl: params.returnUrl,
    cancelUrl: params.cancelUrl,
    feeAmount: params.feeAmount,
    feeWalletId: params.feeAmount && feesWalletId ? feesWalletId : undefined,
    metadata: params.metadata,
  };

  return whaFetch<WhaCashInResponse>("POST", "/v1/cashin", request as unknown as Record<string, unknown>);
}

export async function confirmCashIn(
  transactionId: string
): Promise<WhaTransaction> {
  return whaFetch<WhaTransaction>("GET", `/v1/transactions/${transactionId}`);
}

export async function linkBankAccount(
  data: WhaLinkBankAccountRequest
): Promise<WhaBankAccount> {
  return whaFetch<WhaBankAccount>("POST", "/v1/bank-accounts", data as unknown as Record<string, unknown>);
}

export async function initiateCashOut(
  walletId: string,
  bankAccountId: string,
  amount: number
): Promise<WhaCashOutResponse> {
  const request: WhaCashOutRequest = {
    walletId,
    bankAccountId,
    amount,
    currency: "EUR",
  };
  return whaFetch<WhaCashOutResponse>("POST", "/v1/cashout", request as unknown as Record<string, unknown>);
}

export async function getWalletBalance(walletId: string): Promise<number> {
  const wallet = await whaFetch<WhaWallet>("GET", `/v1/wallets/${walletId}`);
  return wallet.balance;
}
