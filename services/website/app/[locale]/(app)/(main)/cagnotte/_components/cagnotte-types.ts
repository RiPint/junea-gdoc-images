export type CagnotteMode = 'free' | 'gift_list' | 'both';

export type CagnotteConfig = {
  title: string;
  description: string;
  objective: string | null;
  goal: number;
  mode: CagnotteMode;
  theme: string;
  coverImage: string | null;
  coverImageHeight: number;
  coverImagePosition: string;
  isPublished: boolean;
  titleFont: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  accentColor: string | null;
};

export type GiftItem = {
  id: string;
  title: string;
  description: string | null;
  targetAmount: number;
  imageUrl: string | null;
  sortOrder: number;
  funded?: number;
};

export type Contribution = {
  id: string;
  contributorName: string;
  contributorEmail: string;
  amount: number;
  message: string | null;
  paymentStatus: string;
  paidAt: string | null;
  createdAt: string;
  giftItemTitle?: string | null;
};

export type CagnotteStats = {
  totalAmount: number;
  count: number;
  percentOfGoal: number;
};
