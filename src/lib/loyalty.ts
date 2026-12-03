import type { LoyaltyProgramType } from "@/src/types/loyalty";

export const STAMP_BASED_GOAL_POINTS_MIN = 2;
export const STAMP_BASED_GOAL_POINTS_MAX = 15;
export const WALLET_BASED_GOAL_POINTS_MIN = 1;
export const WALLET_BASED_GOAL_POINTS_MAX = 999;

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

export function isValidLoyaltyProgramGoalPoints(
  type: LoyaltyProgramType,
  goalPoints: number,
): boolean {
  return type === "STAMP_BASED"
    ? isValidStampBasedGoalPoints(goalPoints)
    : isValidWalletBasedGoalPoints(goalPoints);
}
