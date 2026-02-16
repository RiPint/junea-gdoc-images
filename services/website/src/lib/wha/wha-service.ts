import { whaFetch } from "./wha-client";
import type {
  WhaAccount,
  WhaCreateAccountRequest,
  WhaWallet,
  WhaCashInResponse,
  WhaTransaction,
  WhaLinkBankAccountRequest,
  WhaBankAccount,
  WhaCashOutResponse,
} from "./wha-types";

export async function createCoupleAccount(
  data: WhaCreateAccountRequest
): Promise<WhaAccount> {
  // Personal info goes inside "subscriber" object per W-HA API docs.
  // Providing firstname + lastname + birthdate + birth_city + birth_country
  // auto-upgrades the account from LEVEL_0 to LEVEL_1.
  const subscriber: Record<string, unknown> = {
    firstname: data.firstName,
    lastname: data.lastName,
  };
  if (data.birthDate) subscriber.birthdate = data.birthDate;
  if (data.birthCountry) subscriber.birth_country = data.birthCountry;
  if (data.birthCity) subscriber.birth_city = data.birthCity;
  if (data.nationality) subscriber.nationality = data.nationality;

  const body: Record<string, unknown> = {
    subscriber,
    email: data.email,
  };

  if (data.address) {
    body.address = {
      label1: data.address.label1,
      zip_code: data.address.zipCode,
      city: data.address.city,
      country: data.address.country,
    };
  }

  return whaFetch<WhaAccount>("POST", "/api/accounts/standard", body);
}

export async function createPotWallet(
  accountId: string,
  tag = "Cagnotte mariage"
): Promise<WhaWallet> {
  return whaFetch<WhaWallet>("POST", "/api/wallets", {
    account_id: accountId,
    type: "EMONEY",
    currency: "EUR",
    tag,
  });
}

export async function initiateCashIn(params: {
  walletId: string;
  amount: number;
  returnUrl: string;
  returnUrlFail?: string;
  feeAmount?: number;
  partnerRef: string;
  tag?: string;
}): Promise<WhaCashInResponse> {
  const feesWalletId = process.env.WHA_FEES_WALLET_ID;

  const body: Record<string, unknown> = {
    partner_ref: params.partnerRef,
    receiver_wallet_id: params.walletId,
    amount: params.amount,
    return_url: params.returnUrl,
  };
  if (params.returnUrlFail) body.return_url_fail = params.returnUrlFail;
  if (params.tag) body.tag = params.tag;
  if (params.feeAmount && feesWalletId && feesWalletId.startsWith("WE-")) {
    body.fees = params.feeAmount;
    body.fees_wallet_id = feesWalletId;
  }

  return whaFetch<WhaCashInResponse>("POST", "/api/cash-in/creditcards/init", body);
}

export async function confirmCashIn(
  transactionId: string
): Promise<WhaTransaction> {
  return whaFetch<WhaTransaction>("PUT", `/api/cash-in/${transactionId}`);
}

export async function linkBankAccount(
  data: WhaLinkBankAccountRequest
): Promise<WhaBankAccount> {
  return whaFetch<WhaBankAccount>("POST", "/api/bankaccounts", {
    account_id: data.accountId,
    number: data.iban,
    bic: data.bic,
    holder_name: data.holderName,
  });
}

export async function initiateCashOut(
  senderWalletId: string,
  bankAccountId: string,
  amount: number,
  partnerRef: string
): Promise<WhaCashOutResponse> {
  return whaFetch<WhaCashOutResponse>("POST", "/api/cash-out", {
    partner_ref: partnerRef,
    sender_wallet_id: senderWalletId,
    bankaccount_id: bankAccountId,
    amount,
  });
}

export async function getWalletBalance(walletId: string): Promise<number> {
  const wallet = await whaFetch<WhaWallet>("GET", `/api/wallets/${walletId}`);
  return wallet.balance;
}

export async function deleteAccount(accountId: string): Promise<void> {
  await whaFetch<void>("DELETE", `/api/accounts/${accountId}`);
}
