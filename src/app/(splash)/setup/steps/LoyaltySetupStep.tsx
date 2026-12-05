"use client";

import type { Dispatch, SetStateAction } from "react";
import LoyaltyProgramForm from "@/src/components/widgets/LoyaltyProgramForm";
import type { LoyaltyProgramInput } from "@/src/components/widgets/LoyaltyProgramForm";
import type { LoyaltyProgramType } from "@/src/types/loyalty";
import LoyaltyProgramTypeSelector from "./LoyaltyProgramTypeSelector";

type LoyaltySetupStepProps = {
  loyaltyProgramInput: LoyaltyProgramInput;
  setLoyaltyProgramInput: Dispatch<SetStateAction<LoyaltyProgramInput>>;
};

export function LoyaltySetupStep({
  loyaltyProgramInput,
  setLoyaltyProgramInput,
}: LoyaltySetupStepProps) {
  function changeProgramType(type: LoyaltyProgramType) {
    setLoyaltyProgramInput((previous) => {
      if (previous.type === type) return previous;

      const defaultReward = previous.config.availableRewards[0];
      if (type === "WALLET_BASED") {
        return {
          ...previous,
          type,
          config: {
            convertibleAmountCents: 2500,
            pointsAwarded: 1,
            availableRewards: [{
              ...defaultReward,
              goalPoints: 100,
            }],
          },
        };
      }

      return {
        ...previous,
        type,
        config: {
          stampIcon:
            "stampIcon" in previous.config ? previous.config.stampIcon : "star",
          availableRewards: [{
            ...defaultReward,
            goalPoints: 10,
          }],
        },
      };
    });
  }

  return (
    <div className="w-full">
      <div className="mb-4 w-full text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
        Design Your First Loyalty Program
      </div>

      <span className="pb-4 text-sm leading-6 text-slate-500 dark:text-slate-400">
        Most shops use the following default settings for their loyalty program.
        Feel free to customize them base on your business needs. You can always
        adjust these later.
      </span>

      <LoyaltyProgramTypeSelector
        selectedType={loyaltyProgramInput.type}
        onChange={changeProgramType}
      />

      <div className="mb-6 mt-4 h-px w-full bg-slate-100 dark:bg-white/10" />

      <LoyaltyProgramForm
        loyaltyProgramInput={loyaltyProgramInput}
        setLoyaltyProgramInput={setLoyaltyProgramInput}
      />
    </div>
  );
}

export default LoyaltySetupStep;
