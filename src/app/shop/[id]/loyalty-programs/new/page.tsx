"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CreditCardIcon } from "lucide-react";
import { Breadcrumbs } from "@/src/components/shared/Breadcrumbs";
import LoyaltyProgramForm, {
  type LoyaltyProgramInput,
} from "@/src/components/widgets/LoyaltyProgramForm";
import { createLoyaltyProgram } from "@/src/lib/api/loyalty";
import { toastError, toastSuccess } from "@/src/lib/toast";
import { PageHeading } from "@/src/components/shared/PageHeading";
import { ActionButton } from "@/src/components/shared/ActionButton";
import type { LoyaltyProgramType } from "@/src/types/loyalty";
import {
  isValidLoyaltyProgramGoalPoints,
  isValidWalletAwardedPoints,
  isValidWalletConversionAmountCents,
} from "@/src/lib/utils/loyalty.utils";

function isLoyaltyProgramValid(loyaltyProgram: LoyaltyProgramInput) {
  const reward = loyaltyProgram.config.availableRewards[0];
  const goalPoints = reward?.goalPoints;
  const hasValidGoalPoints =
    typeof goalPoints === "number" &&
    isValidLoyaltyProgramGoalPoints(loyaltyProgram.type, goalPoints);
  const hasValidWalletConfig =
    loyaltyProgram.type !== "WALLET_BASED" ||
    ("convertibleAmountCents" in loyaltyProgram.config &&
      isValidWalletConversionAmountCents(
        loyaltyProgram.config.convertibleAmountCents,
      ) &&
      isValidWalletAwardedPoints(loyaltyProgram.config.pointsAwarded));

  return Boolean(
    loyaltyProgram.loyaltyProgramName.trim() &&
    hasValidGoalPoints &&
    reward.name.trim() &&
    reward.description?.trim() &&
    hasValidWalletConfig,
  );
}

function createInitialLoyaltyProgram(
  type: LoyaltyProgramType,
): LoyaltyProgramInput {
  const defaultReward = {
    code: "PLACEHOLDER",
    goalPoints: 10,
    name: "",
    description: "",
  };

  return type === "WALLET_BASED"
    ? {
      loyaltyProgramName: "",
      type,
      config: {
        convertibleAmountCents: 2500,
        pointsAwarded: 1,
        availableRewards: [{
          ...defaultReward,
          goalPoints: 100,

        }],
      },
    }
    : {
      loyaltyProgramName: "",
      type,
      config: {
        stampIcon: "star",
        availableRewards: [{
          ...defaultReward,
          goalPoints: 10,
        }],
      },
    };
}

function NewLoyaltyProgramPageContent() {
  const { id: shopId } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedType = searchParams.get("type");
  const type: LoyaltyProgramType =
    selectedType === "WALLET_BASED" ? "WALLET_BASED" : "STAMP_BASED";
  const [loyaltyProgram, setLoyaltyProgram] = useState<LoyaltyProgramInput>(
    () => createInitialLoyaltyProgram(type),
  );
  const [isSaving, setIsSaving] = useState(false);

  async function saveLoyaltyProgram() {
    if (!isLoyaltyProgramValid(loyaltyProgram)) {
      toastError("Please complete all loyalty program details.");
      return;
    }

    setIsSaving(true);

    try {
      const availableRewards = loyaltyProgram.config.availableRewards.map(
        ({ name, description, goalPoints }) => ({
          name,
          description,
          goalPoints,
        }),
      );

      const config =
        loyaltyProgram.type === "STAMP_BASED" &&
          "stampIcon" in loyaltyProgram.config
          ? {
            stampIcon: loyaltyProgram.config.stampIcon,
            availableRewards,
          }
          : loyaltyProgram.type === "WALLET_BASED" &&
            "convertibleAmountCents" in loyaltyProgram.config
            ? {
              convertibleAmountCents:
                loyaltyProgram.config.convertibleAmountCents,
              pointsAwarded: loyaltyProgram.config.pointsAwarded,
              availableRewards,
            }
            : null;

      if (!config) {
        throw new Error("Loyalty program type and configuration do not match.");
      }

      const createdProgram = await createLoyaltyProgram(shopId, {
        name: loyaltyProgram.loyaltyProgramName,
        type: loyaltyProgram.type,
        config,
      });
      toastSuccess("Loyalty program created.");
      router.push(
        `/shop/${shopId}/loyalty-programs/${createdProgram.id}`,
      );
    } catch (error) {
      toastError(error, "Unable to create the loyalty program. Please try again.");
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
    { label: "New Loyalty Program" },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Breadcrumbs items={breadcrumbItems} />

      <PageHeading
        eyebrow="Engagement"
        title="Create a loyalty program"
        description="Set up a reward members can earn with every visit."
      />

      <div className="flex w-full flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70 sm:p-7">
        <LoyaltyProgramForm
          loyaltyProgramInput={loyaltyProgram}
          setLoyaltyProgramInput={setLoyaltyProgram}
        />
        <hr className="border-slate-100 dark:border-white/10" />
        <div className="flex w-full flex-col justify-between gap-3 sm:flex-row-reverse">
          <ActionButton
            onClick={saveLoyaltyProgram}
            disabled={isSaving || !isLoyaltyProgramValid(loyaltyProgram)}
            className="rounded-xl px-5 py-2.5 text-sm disabled:opacity-40"
          >
            {isSaving ? "Saving..." : "Save"}
          </ActionButton>
          <ActionButton
            variant="neutral"
            onClick={() => router.push(`/shop/${shopId}/loyalty-programs`)}
            className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5 sm:w-fit"
          >
            Back
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

export default function NewLoyaltyProgramPage() {
  return (
    <Suspense
      fallback={
        <div role="status" className="p-6 text-slate-600 dark:text-slate-300">
          Loading loyalty program form...
        </div>
      }
    >
      <NewLoyaltyProgramPageContent />
    </Suspense>
  );
}
