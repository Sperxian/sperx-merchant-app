"use client";

import type { Dispatch, SetStateAction } from "react";
import LoyaltyProgramForm from "@/src/components/widgets/LoyaltyProgramForm";
import type { LoyaltyProgramInput } from "@/src/components/widgets/LoyaltyProgramForm";
import type { LoyaltyProgramType } from "@/src/types/loyalty";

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

      const availableRewards = previous.config.availableRewards;
      if (type === "WALLET_BASED") {
        return {
          ...previous,
          type,
          config: {
            convertibleAmountCents: 0,
            pointsAwarded: 1,
            availableRewards,
          },
        };
      }

      return {
        ...previous,
        type,
        config: {
          stampIcon:
            "stampIcon" in previous.config ? previous.config.stampIcon : "star",
          availableRewards,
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

      <div className="mt-4 w-full">
        <p className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Loyalty Program Type
        </p>
        <div
          role="group"
          aria-label="Loyalty program type"
          className="grid w-full gap-3 sm:grid-cols-2"
        >
          {(["STAMP_BASED", "WALLET_BASED"] as const).map((type) => {
            const isSelected = loyaltyProgramInput.type === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={isSelected}
                onClick={() => changeProgramType(type)}
                className={`rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isSelected
                    ? "border-primary bg-primary/5 dark:bg-primary/10"
                    : "border-slate-200 bg-white hover:border-primary/50 dark:border-white/10 dark:bg-slate-950"
                }`}
              >
                <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {type === "STAMP_BASED" ? "Stamp-based" : "Wallet-based"}
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {type === "STAMP_BASED"
                    ? "Members collect stamps toward a reward."
                    : "Members earn points from spending and can use wallet balances."}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-6 mt-4 h-px w-full bg-slate-100 dark:bg-white/10" />

      <LoyaltyProgramForm
        loyaltyProgramInput={loyaltyProgramInput}
        setLoyaltyProgramInput={setLoyaltyProgramInput}
      />
    </div>
  );
}

export default LoyaltySetupStep;
