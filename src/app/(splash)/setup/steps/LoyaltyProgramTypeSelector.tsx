"use client";

import type { LoyaltyProgramType } from "@/src/types/loyalty";

type LoyaltyProgramTypeSelectorProps = {
  selectedType: LoyaltyProgramType;
  onChange: (type: LoyaltyProgramType) => void;
};

export function LoyaltyProgramTypeSelector({
  selectedType,
  onChange,
}: LoyaltyProgramTypeSelectorProps) {
  const isStampBasedSelected = selectedType === "STAMP_BASED";
  const isWalletBasedSelected = selectedType === "WALLET_BASED";

  return (
    <div className="mt-4 w-full">
      <p className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
        Loyalty Program Type
      </p>
      <div
        role="group"
        aria-label="Loyalty program type"
        className="grid w-full gap-3 sm:grid-cols-2"
      >
        <button
          type="button"
          aria-pressed={isStampBasedSelected}
          onClick={() => onChange("STAMP_BASED")}
          className={`rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            isStampBasedSelected
              ? "border-primary bg-primary/5 dark:bg-primary/10"
              : "border-slate-200 bg-white hover:border-primary/50 dark:border-white/10 dark:bg-slate-950"
          }`}
        >
          <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
            Stamp Loyalty Program
          </span>
          <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">
            Members collect stamps toward a reward.
          </span>
        </button>

        <button
          type="button"
          aria-pressed={isWalletBasedSelected}
          onClick={() => onChange("WALLET_BASED")}
          className={`rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            isWalletBasedSelected
              ? "border-primary bg-primary/5 dark:bg-primary/10"
              : "border-slate-200 bg-white hover:border-primary/50 dark:border-white/10 dark:bg-slate-950"
          }`}
        >
          <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
            Wallet Loyalty Program
          </span>
          <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">
            Members top-up their wallets upfront and earn points from spending.
          </span>
        </button>
      </div>
    </div>
  );
}

export default LoyaltyProgramTypeSelector;
