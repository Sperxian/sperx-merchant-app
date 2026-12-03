"use client";

import "@/src/app/globals.css";
import { CreditCardIcon, StoreIcon } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShopStep } from "@/src/app/(splash)/setup/steps/ShopSetupStep";
import { LoyaltySetupStep } from "@/src/app/(splash)/setup/steps/LoyaltySetupStep";
import type { LoyaltyProgramInput } from "@/src/components/widgets/LoyaltyProgramForm";
import { MultiStepForm } from "../../../components/shared/MultiStepForm";
import { setupShop } from "@/src/lib/api/shop";
import { toastError } from "@/src/lib/toast";
import {
  isValidLoyaltyProgramGoalPoints,
  isValidWalletAwardedPoints,
  isValidWalletConversionAmountCents,
} from "@/src/lib/utils/loyalty.utils";

export default function SetupPageContent() {
  const router = useRouter();
  const stepsMetadata = [
    {
      title: "Shop",
      icon: StoreIcon,
    },
    {
      title: "Loyalty Program",
      icon: CreditCardIcon,
    },
  ];

  const [shopName, setShopName] = useState("");
  const [loyaltyProgram, setLoyaltyProgram] = useState<LoyaltyProgramInput>({
    loyaltyProgramName: "Loyalty Program",
    type: "STAMP_BASED",
    config: {
      stampIcon: "star",
      availableRewards: [
        {
          code: "PLACEHOLDER",
          goalPoints: 10,
          name: "Free Item",
          description: "You get a free item once you complete the points.",
        },
      ],
    },
  });

  const onSubmit = async () => {
    const reward = loyaltyProgram.config.availableRewards[0];
    const hasValidGoalPoints =
      typeof reward?.goalPoints === "number" &&
      isValidLoyaltyProgramGoalPoints(
        loyaltyProgram.type,
        reward.goalPoints,
      );
    const hasValidWalletConfig =
      loyaltyProgram.type !== "WALLET_BASED" ||
      ("convertibleAmountCents" in loyaltyProgram.config &&
        isValidWalletConversionAmountCents(
          loyaltyProgram.config.convertibleAmountCents,
        ) &&
        isValidWalletAwardedPoints(loyaltyProgram.config.pointsAwarded));

    if (
      !shopName.trim() ||
      !loyaltyProgram.loyaltyProgramName.trim() ||
      !reward?.name.trim() ||
      !reward.description?.trim() ||
      !hasValidGoalPoints ||
      !hasValidWalletConfig
    ) {
      toastError("Please complete all loyalty program details.");
      return;
    }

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
      toastError("Unable to prepare the loyalty program configuration.");
      return;
    }

    const setupParams = {
      shop: { name: shopName },
      loyaltyProgram: {
        name: loyaltyProgram.loyaltyProgramName,
        type: loyaltyProgram.type,
        config,
      },
    };

    const { shop } = await setupShop(setupParams);
    router.push(`/shop/${shop.id}/loyalty-programs`);
  };

  return (
    <div className="relative mx-auto flex min-h-dvh w-full flex-col items-center justify-center gap-8 overflow-hidden bg-slate-50 px-4 py-8 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 md:py-12">
      <div className="pointer-events-none absolute -right-7 -top-7 h-[120px] w-[120px] rounded-full border-[18px] border-primary/10" />
      <div className="pointer-events-none absolute -bottom-5 left-[18px] h-[180px] w-[180px] rounded-full border-[20px] border-primary/10" />
      <div className="pointer-events-none absolute bottom-[35%] left-[5%] h-[320px] w-[320px] rounded-full border-[12px] border-primary/5" />
      <MultiStepForm stepsMetadata={stepsMetadata} onSubmit={onSubmit}>
        <ShopStep shopName={shopName} setShopName={setShopName} />

        <LoyaltySetupStep
          loyaltyProgramInput={loyaltyProgram}
          setLoyaltyProgramInput={setLoyaltyProgram}
        />
      </MultiStepForm>
    </div>
  );
}
