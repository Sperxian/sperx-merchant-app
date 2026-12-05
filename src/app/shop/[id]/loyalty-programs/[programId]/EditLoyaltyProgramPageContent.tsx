"use client";

import { useEffect, useRef, useState } from "react";
import { CreditCardIcon } from "lucide-react";
import {
  updateLoyaltyProgram,
  type UpdateLoyaltyProgramParams,
} from "@/src/lib/api/loyalty";
import { toastError, toastSuccess } from "@/src/lib/toast";
import { Breadcrumbs } from "@/src/components/shared/Breadcrumbs";
import LoyaltyProgramForm, {
  type LoyaltyProgramInput,
} from "@/src/components/widgets/LoyaltyProgramForm";
import type {
  LoyaltyProgram,
  LoyaltyProgramInfo,
  LoyaltyProgramType,
  StampBasedConfig,
  WalletBasedConfig,
} from "@/src/types/loyalty";
import QrDialogContent from "./QrDialogContent";
import { PageHeading } from "@/src/components/shared/PageHeading";
import { ActionButton } from "@/src/components/shared/ActionButton";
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

function toLoyaltyProgramInput(program: LoyaltyProgram): LoyaltyProgramInput {
  if (!program.config.availableRewards[0]) {
    throw new Error("Loyalty program has no configured reward.");
  }

  return {
    loyaltyProgramName: program.name,
    type: program.type,
    config: program.config,
  };
}

function areLoyaltyProgramsEqual(
  first: LoyaltyProgramInput,
  second: LoyaltyProgramInput,
) {
  return (Object.keys(first) as Array<keyof LoyaltyProgramInput>).every(
    (key) => first[key] === second[key],
  );
}

type Props = {
  initialValue: LoyaltyProgramInfo;
  shopId: string;
  programId: string;
};

export default function EditLoyaltyProgramPageContent({
  initialValue,
  shopId,
  programId,
}: Props) {
  const [loyaltyProgram, setLoyaltyProgram] = useState(() =>
    toLoyaltyProgramInput(initialValue),
  );
  const [savedLoyaltyProgram, setSavedLoyaltyProgram] = useState(() =>
    toLoyaltyProgramInput(initialValue),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isQrDialogOpen, setIsQrDialogOpen] = useState(false);
  const qrDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = qrDialogRef.current;
    if (!dialog) {
      return;
    }

    if (isQrDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isQrDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [isQrDialogOpen]);

  async function saveLoyaltyProgram() {
    const hasInvalidGoalPoints = loyaltyProgram.config.availableRewards.some(
      ({ goalPoints }) =>
        !isValidLoyaltyProgramGoalPoints(loyaltyProgram.type, goalPoints),
    );
    if (hasInvalidGoalPoints) {
      const minimum =
        loyaltyProgram.type === "STAMP_BASED"
          ? STAMP_BASED_GOAL_POINTS_MIN
          : WALLET_BASED_GOAL_POINTS_MIN;
      const maximum =
        loyaltyProgram.type === "STAMP_BASED"
          ? STAMP_BASED_GOAL_POINTS_MAX
          : WALLET_BASED_GOAL_POINTS_MAX;
      toastError(
        `Goal points must be between ${minimum} and ${maximum} only.`,
      );
      return;
    }

    if (loyaltyProgram.type === "WALLET_BASED") {
      const walletConfig = loyaltyProgram.config as WalletBasedConfig;
      if (!isValidWalletConversionAmountCents(walletConfig.convertibleAmountCents)) {
        toastError(
          `Conversion amount must be between ${(
            WALLET_CONVERSION_AMOUNT_CENTS_MIN / 100
          ).toLocaleString("en-PH", { style: "currency", currency: "PHP" })} and ${(
            WALLET_CONVERSION_AMOUNT_CENTS_MAX / 100
          ).toLocaleString("en-PH", { style: "currency", currency: "PHP" })}.`,
        );
        return;
      }
      if (!isValidWalletAwardedPoints(walletConfig.pointsAwarded)) {
        toastError(
          `Awarded points must be a whole number between ${WALLET_AWARDED_POINTS_MIN} and ${WALLET_AWARDED_POINTS_MAX}.`,
        );
        return;
      }
    }

    setIsSaving(true);

    try {
      let updateConfig: UpdateLoyaltyProgramParams["config"];
      if (loyaltyProgram.type === ("WALLET_BASED" as LoyaltyProgramType)) {
        const walletConfig = loyaltyProgram.config as WalletBasedConfig;
        updateConfig = {
          convertibleAmountCents: walletConfig.convertibleAmountCents,
          pointsAwarded: walletConfig.pointsAwarded,
          availableRewards: walletConfig.availableRewards.map(
            ({ name, description, goalPoints }) => ({
              name,
              description,
              goalPoints,
            }),
          ),
        };
      } else {
        const stampConfig = loyaltyProgram.config as StampBasedConfig;
        updateConfig = {
          stampIcon: stampConfig.stampIcon,
          availableRewards: stampConfig.availableRewards.map(
            ({ name, description, goalPoints }) => ({
              name,
              description,
              goalPoints,
            }),
          ),
        };
      }

      await updateLoyaltyProgram(shopId, programId, {
        name: loyaltyProgram.loyaltyProgramName,
        type: initialValue.type,
        config: updateConfig,
      });
      setSavedLoyaltyProgram(loyaltyProgram);
      toastSuccess("Loyalty program saved.");
    } catch (error) {
      toastError(
        error,
        "Unable to save the loyalty program. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const breadcrumbItems = [
    {
      label: "Loyalty Programs",
      href: `/shop/${shopId}/loyalty-programs`,
      icon: CreditCardIcon,
    },
    { label: loyaltyProgram.loyaltyProgramName },
  ];

  const isDirty = !areLoyaltyProgramsEqual(loyaltyProgram, savedLoyaltyProgram);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Breadcrumbs items={breadcrumbItems} />

      <PageHeading
        eyebrow="Engagement"
        title={`Manage ${loyaltyProgram.loyaltyProgramName}`}
        description="Update your program details, reward, and member QR code."
      />

      <div className="flex w-full flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70 sm:p-7">
        <LoyaltyProgramForm
          loyaltyProgramInput={loyaltyProgram}
          setLoyaltyProgramInput={setLoyaltyProgram}
        />
        {!isDirty && (
          <div className="w-full flex justify-end px-2 md:px-6">
            <button
              type="button"
              onClick={() => setIsQrDialogOpen(true)}
              className="w-fit text-sm font-semibold text-primary underline underline-offset-4 transition hover:text-primary-dark dark:text-primary-lighter dark:hover:text-primary-lightest"
            >
              Show QR code
            </button>
          </div>
        )}
        {isDirty ? (
          <>
            <hr className="border-slate-100 dark:border-white/10" />
            <div className="flex w-full flex-col justify-between gap-3 sm:flex-row-reverse">
              <ActionButton
                onClick={() => saveLoyaltyProgram()}
                disabled={isSaving}
                className="rounded-xl px-5 py-2.5 text-sm disabled:opacity-40"
              >
                {isSaving ? "Saving..." : "Save"}
              </ActionButton>
              <button
                type="button"
                onClick={() => setLoyaltyProgram(savedLoyaltyProgram)}
                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5 sm:w-fit"
              >
                Cancel
              </button>
            </div>
          </>
        ) : null}
      </div>

      <dialog
        ref={qrDialogRef}
        aria-labelledby="loyalty-qr-dialog-title"
        onClose={() => setIsQrDialogOpen(false)}
        className="fixed m-auto max-h-[calc(100%-2rem)] w-[min(90vw,64rem)] rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
      >
        <QrDialogContent
          loyaltyProgramInfo={initialValue}
          onClose={() => setIsQrDialogOpen(false)}
        />
      </dialog>
    </div>
  );
}
