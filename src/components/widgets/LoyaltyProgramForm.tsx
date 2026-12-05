"use client";

import type { Dispatch, SetStateAction } from "react";
import { LoyaltyCard } from "@/src/components/widgets/LoyaltyCard";
import LoyaltyStampIconPicker from "@/src/components/widgets/LoyaltyStampIconPicker";
import ConvertibleAmountInput from "@/src/components/widgets/ConvertibleAmountInput";
import type { IconName } from "@/src/components/shared/LoyaltyStamp";
import type {
  LoyaltyProgramConfig,
  LoyaltyProgramType,
  StampBasedConfig,
  WalletBasedConfig,
} from "@/src/types/loyalty";
import {
  STAMP_BASED_GOAL_POINTS_MAX,
  STAMP_BASED_GOAL_POINTS_MIN,
  WALLET_AWARDED_POINTS_MAX,
  WALLET_AWARDED_POINTS_MIN,
  WALLET_CONVERSION_AMOUNT_CENTS_MAX,
  WALLET_CONVERSION_AMOUNT_CENTS_MIN,
  WALLET_BASED_GOAL_POINTS_MAX,
  WALLET_BASED_GOAL_POINTS_MIN,
  isValidWalletAwardedPoints,
  isValidWalletConversionAmountCents,
  isValidLoyaltyProgramGoalPoints,
} from "@/src/lib/utils/loyalty.utils";
import { ArrowBigRightDashIcon } from "lucide-react";
import { formatCurrency } from "@/src/lib/utils/numeric.utils";

export type LoyaltyProgramInput = {
  loyaltyProgramName: string;
  type: LoyaltyProgramType;
  config: LoyaltyProgramConfig;
};

function updateFirstReward(
  program: LoyaltyProgramInput,
  update: (
    reward: LoyaltyProgramInput["config"]["availableRewards"][number],
  ) => LoyaltyProgramInput["config"]["availableRewards"][number],
): LoyaltyProgramInput {
  const availableRewards = program.config.availableRewards.map(
    (reward, index) => (index === 0 ? update(reward) : reward),
  );

  return { ...program, config: { ...program.config, availableRewards } };
}

type LoyaltyProgramFormProps = {
  loyaltyProgramInput: LoyaltyProgramInput;
  setLoyaltyProgramInput: Dispatch<SetStateAction<LoyaltyProgramInput>>;
};

export default function LoyaltyProgramForm({
  loyaltyProgramInput,
  setLoyaltyProgramInput,
}: LoyaltyProgramFormProps) {
  const reward = loyaltyProgramInput.config.availableRewards[0];
  if (!reward) {
    throw new Error("Loyalty program has no configured reward.");
  }

  const isStampBased = loyaltyProgramInput.type === "STAMP_BASED";
  const isWalletBased = loyaltyProgramInput.type === "WALLET_BASED";
  const hasValidGoalPoints = isValidLoyaltyProgramGoalPoints(
    loyaltyProgramInput.type,
    reward.goalPoints,
  );
  const goalPointsMin = isStampBased ? STAMP_BASED_GOAL_POINTS_MIN : WALLET_BASED_GOAL_POINTS_MIN;
  const goalPointsMax = isStampBased ? STAMP_BASED_GOAL_POINTS_MAX : WALLET_BASED_GOAL_POINTS_MAX;

  const walletConfig = isWalletBased ? (loyaltyProgramInput.config as WalletBasedConfig) : undefined;
  const hasValidWalletConversionAmount = !walletConfig || isValidWalletConversionAmountCents(walletConfig.convertibleAmountCents);
  const hasValidWalletAwardedPoints = !walletConfig || isValidWalletAwardedPoints(walletConfig.pointsAwarded);

  const minSpendToGoal = isWalletBased && walletConfig
    ? (walletConfig.availableRewards[0].goalPoints / walletConfig.pointsAwarded) * (walletConfig.convertibleAmountCents / 100)
    : undefined;

  return (
    <div className="w-full">
      <div className="flex w-full flex-col items-start gap-4">
        <div className="flex w-full">
          {isStampBased && (
            <LoyaltyStampIconPicker
              stampIcon={
                (loyaltyProgramInput.config as StampBasedConfig)
                  .stampIcon as IconName
              }
              onChange={(icon) =>
                setLoyaltyProgramInput((previous) => {
                  if (previous.type !== "STAMP_BASED") return previous;
                  return {
                    ...previous,
                    config: { ...previous.config, stampIcon: icon },
                  };
                })
              }
            />
          )}
          <input
            id="loyaltyProgramName"
            name="loyaltyProgramName"
            type="text"
            placeholder="Your Loyalty Program's Name"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            value={loyaltyProgramInput.loyaltyProgramName}
            onChange={(event) =>
              setLoyaltyProgramInput((previous) => ({
                ...previous,
                loyaltyProgramName: event.target.value,
              }))
            }
          />
        </div>

        <div className="flex w-full flex-col gap-4 md:mt-8 md:flex-row">
          <div className="flex w-full flex-col gap-4 md:w-2/5">
            {walletConfig && (
              <div className="flex flex-col">
                <label
                  htmlFor="convertibleAmountCents"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Spend Amount (₱) to Points Conversion
                </label>

                <div className="flex flex-row items-center justify-between">
                  <ConvertibleAmountInput
                    key={walletConfig.convertibleAmountCents}
                    amountCents={walletConfig.convertibleAmountCents}
                    isValid={hasValidWalletConversionAmount}
                    onAmountCentsChange={(convertibleAmountCents) =>
                      setLoyaltyProgramInput((previous) =>
                        previous.type === "WALLET_BASED"
                          ? {
                            ...previous,
                            config: {
                              ...previous.config,
                              convertibleAmountCents,
                            },
                          }
                          : previous,
                      )
                    }
                  />
                  <span className="px-2">
                    <ArrowBigRightDashIcon size={20} color="white" />
                  </span>
                  <input
                    id="pointsAwarded"
                    name="pointsAwarded"
                    type="number"
                    min={WALLET_AWARDED_POINTS_MIN}
                    max={WALLET_AWARDED_POINTS_MAX}
                    step={1}
                    aria-invalid={!hasValidWalletAwardedPoints}
                    aria-describedby={
                      hasValidWalletAwardedPoints
                        ? undefined
                        : "pointsAwardedError"
                    }
                    value={
                      (loyaltyProgramInput.config as WalletBasedConfig)
                        .pointsAwarded
                    }
                    onChange={(event) =>
                      setLoyaltyProgramInput((previous) =>
                        previous.type === "WALLET_BASED"
                          ? {
                            ...previous,
                            config: {
                              ...previous.config,
                              pointsAwarded: Number(event.target.value),
                            },
                          }
                          : previous,
                      )
                    }
                    placeholder="Points Awarded"
                    className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-right text-slate-900 shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                {!hasValidWalletConversionAmount && (
                  <span
                    id="convertibleAmountCentsError"
                    role="alert"
                    className="mt-1 text-xs text-red-600 dark:text-red-400"
                  >
                    Conversion amount must be between{" "}
                    {(WALLET_CONVERSION_AMOUNT_CENTS_MIN / 100).toLocaleString(
                      "en-PH",
                      { style: "currency", currency: "PHP" },
                    )}{" "}
                    and{" "}
                    {(WALLET_CONVERSION_AMOUNT_CENTS_MAX / 100).toLocaleString(
                      "en-PH",
                      { style: "currency", currency: "PHP" },
                    )}
                    .
                  </span>
                )}
                {!hasValidWalletAwardedPoints && (
                  <span
                    id="pointsAwardedError"
                    role="alert"
                    className="mt-1 text-xs text-red-600 dark:text-red-400"
                  >
                    Awarded points must be a whole number between{" "}
                    {WALLET_AWARDED_POINTS_MIN} and {WALLET_AWARDED_POINTS_MAX}.
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-col">
              <label
                htmlFor="goalPoints"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                How many points to claim reward?
              </label>
              <input
                id="goalPoints"
                name="goalPoints"
                type="number"
                min={goalPointsMin}
                max={goalPointsMax}
                step={1}
                placeholder="Goal Points"
                aria-describedby={
                  hasValidGoalPoints ? undefined : "goalPointsError"
                }
                aria-invalid={!hasValidGoalPoints}
                className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-right text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                value={reward.goalPoints}
                onChange={(event) =>
                  setLoyaltyProgramInput((previous) =>
                    updateFirstReward(previous, (previousReward) => ({
                      ...previousReward,
                      goalPoints: Number(event.target.value),
                    })),
                  )
                }
              />
              {!hasValidGoalPoints && (
                <span
                  id="goalPointsError"
                  role="alert"
                  className="mt-1 text-xs text-red-600 dark:text-red-400"
                >
                  Goal points must be between {goalPointsMin} and{" "}
                  {goalPointsMax} only.
                </span>
              )}
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="rewardName"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Reward Name
              </label>
              <input
                id="rewardName"
                name="rewardName"
                type="text"
                placeholder="Reward Name"
                className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                value={reward.name}
                onChange={(event) =>
                  setLoyaltyProgramInput((previous) =>
                    updateFirstReward(previous, (previousReward) => ({
                      ...previousReward,
                      name: event.target.value,
                    })),
                  )
                }
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="rewardDescription"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Reward Description
              </label>
              <textarea
                id="rewardDescription"
                name="rewardDescription"
                placeholder="Reward Description"
                className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                value={reward.description ?? ""}
                onChange={(event) =>
                  setLoyaltyProgramInput((previous) =>
                    updateFirstReward(previous, (previousReward) => ({
                      ...previousReward,
                      description: event.target.value,
                    })),
                  )
                }
              />
            </div>
          </div>

          <div className="flex flex-col w-full items-center justify-center md:w-3/5 gap-4">
            <LoyaltyCardPreview
              loyaltyProgramInput={loyaltyProgramInput}
              reward={reward}
            />
            {(isWalletBased && minSpendToGoal !== undefined) && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Customer spends at least{" "}
                <span className="font-medium text-md text-secondary">{formatCurrency(minSpendToGoal)}</span>{" "}
                to redeem reward.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type LoyaltyCardPreviewProps = {
  loyaltyProgramInput: LoyaltyProgramInput;
  reward: LoyaltyProgramInput["config"]["availableRewards"][number];
};

export function LoyaltyCardPreview({
  loyaltyProgramInput,
  reward,
}: LoyaltyCardPreviewProps) {
  const isStampBased = loyaltyProgramInput.type === "STAMP_BASED";
  const previewMin = isStampBased
    ? STAMP_BASED_GOAL_POINTS_MIN
    : WALLET_BASED_GOAL_POINTS_MIN;
  const previewMax = isStampBased
    ? STAMP_BASED_GOAL_POINTS_MAX
    : WALLET_BASED_GOAL_POINTS_MAX;
  const previewGoalPoints = Math.min(
    Math.max(reward.goalPoints, previewMin),
    previewMax,
  );
  const previewConfig = {
    ...loyaltyProgramInput.config,
    availableRewards: loyaltyProgramInput.config.availableRewards.map(
      (availableReward, index) =>
        index === 0
          ? { ...availableReward, goalPoints: previewGoalPoints }
          : availableReward,
    ),
  };

  return (
    <div className="max-w-[350px] w-[90%] min-w-[300px] max-h-[250px]">
      <LoyaltyCard
        current={Math.max(Math.floor(previewGoalPoints * 0.8), 1)}
        balance={isStampBased ? undefined : 3500}
        loyaltyProgram={{
          name: loyaltyProgramInput.loyaltyProgramName,
          type: loyaltyProgramInput.type,
          config: previewConfig,
        }}
      />
    </div>
  );
}
