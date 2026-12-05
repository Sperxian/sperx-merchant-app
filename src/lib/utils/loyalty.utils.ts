import type { LoyaltyProgramType } from "@/src/types/loyalty";

export const STAMP_BASED_GOAL_POINTS_MIN = 2;
export const STAMP_BASED_GOAL_POINTS_MAX = 15;
export const WALLET_BASED_GOAL_POINTS_MIN = 1;
export const WALLET_BASED_GOAL_POINTS_MAX = 999;
export const WALLET_CONVERSION_AMOUNT_CENTS_MIN = 100;
export const WALLET_CONVERSION_AMOUNT_CENTS_MAX = 9_999_900;
export const WALLET_AWARDED_POINTS_MIN = 1;
export const WALLET_AWARDED_POINTS_MAX = 999;

export function isValidStampBasedGoalPoints(goalPoints: number): boolean {
  return (
    Number.isInteger(goalPoints) &&
    goalPoints >= STAMP_BASED_GOAL_POINTS_MIN &&
    goalPoints <= STAMP_BASED_GOAL_POINTS_MAX
  );
}

export function isValidWalletBasedGoalPoints(goalPoints: number): boolean {
  return (
    Number.isInteger(goalPoints) &&
    goalPoints >= WALLET_BASED_GOAL_POINTS_MIN &&
    goalPoints <= WALLET_BASED_GOAL_POINTS_MAX
  );
}

export function isValidWalletConversionAmountCents(amountCents: number): boolean {
  return (
    Number.isInteger(amountCents) &&
    amountCents >= WALLET_CONVERSION_AMOUNT_CENTS_MIN &&
    amountCents <= WALLET_CONVERSION_AMOUNT_CENTS_MAX
  );
}

export function isValidWalletAwardedPoints(pointsAwarded: number): boolean {
  return (
    Number.isInteger(pointsAwarded) &&
    pointsAwarded >= WALLET_AWARDED_POINTS_MIN &&
    pointsAwarded <= WALLET_AWARDED_POINTS_MAX
  );
}

export function isValidLoyaltyProgramGoalPoints(
  type: LoyaltyProgramType,
  goalPoints: number,
): boolean {
  return type === "STAMP_BASED"
    ? isValidStampBasedGoalPoints(goalPoints)
    : isValidWalletBasedGoalPoints(goalPoints);
}
