import type { LoyaltyProgram, LoyaltyProgramType } from "./loyalty";

export type MemberSummary = {
  id: string;
  identityId: string | null;
  guestId: string | null;
  loyaltyProgram: LoyaltyProgram;
  netPoints: number;
  walletBalance: number | null;
  accumulatedTopUp: number | null;
  topUpCount: number | null;
  totalAccumulatedPoints: number;
  totalRedeemedPoints: number;
  totalRedeemedRewards: number;
  dateCreated: Date;
};

export type MemberLoyaltyDto = {
  id: string;
  identityId: string | null;
  guestId: string | null;
  loyaltyProgram: LoyaltyProgram;
  points: number;
  walletBalance?: number | null;
  dateCreated: Date;
};

export type MemberLoyaltySummary = {
  id: string;
  points: number;
  identityId: string | null;
  guestId: string | null;
  loyaltyProgramId: string;
  loyaltyProgramName: string;
  loyaltyProgramType: string;
  dateCreated: Date;
}

export type MemberPointTransaction = {
  id?: number;
  memberId: string;
  points: number;
  notes?: string;
  dateCreated: Date;
};

export type MemberLoyaltyHistoryItem = {
  walletTransactionId: number | null;
  pointTransactionId: number | null;
  transactionDate: Date;
  type: 'ACCUMULATION' | 'WALLET_TOP_UP' | 'WALLET_SPEND' | 'REDEMPTION'
  points: number | null;
  balance: number | null;
  reward: {
    redemptionId: string;
    name: string;
  } | null;
  notes?: string;
}

export type ShopLoyaltyHistoryTransactionItem = Omit<MemberLoyaltyHistoryItem, "reward"> & {
  memberId: string;
  loyaltyProgram: {
    id: string;
    name: string;
    type: LoyaltyProgramType;
  };
  rewardName: string | null;
};
