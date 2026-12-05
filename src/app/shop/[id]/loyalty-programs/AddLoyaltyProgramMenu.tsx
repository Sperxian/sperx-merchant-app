"use client";

import { ActionButton } from "@/src/components/shared/ActionButton";
import type { LoyaltyProgramType } from "@/src/types/loyalty";
import { PlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type AddLoyaltyProgramMenuProps = {
  onSelect: (type: LoyaltyProgramType) => void;
};

export default function AddLoyaltyProgramMenu({
  onSelect,
}: AddLoyaltyProgramMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  const selectType = (type: LoyaltyProgramType) => {
    setIsOpen(false);
    onSelect(type);
  };

  return (
    <div ref={menuRef} className="relative">
      <ActionButton
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="add-new-loyalty-menu"
        className="w-fit rounded-xl px-4 py-2.5 text-sm"
      >
        <PlusIcon className="h-5 w-5" aria-hidden="true" />
        <span>Add New</span>
      </ActionButton>
      <div
        id="add-new-loyalty-menu"
        hidden={!isOpen}
        className="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-white/10 dark:bg-slate-900"
      >
        <p className="px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          Choose a loyalty program type
        </p>
        <button
          type="button"
          onClick={() => selectType("STAMP_BASED")}
          className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-primary/5 hover:text-primary dark:text-slate-200 dark:hover:bg-white/5"
        >
          <span className="block font-medium text-primary dark:text-primary-lighter">
            Stamp Loyalty Program
          </span>
          <span className="mt-1 block whitespace-normal text-xs text-slate-500 dark:text-slate-400">
            Members collect stamps toward a reward.
          </span>
        </button>
        <button
          type="button"
          onClick={() => selectType("WALLET_BASED")}
          className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-primary/5 hover:text-primary dark:text-slate-200 dark:hover:bg-white/5"
        >
          <span className="block font-medium text-primary dark:text-primary-lighter">
            Wallet Loyalty Program
          </span>
          <span className="mt-1 block whitespace-normal text-xs text-slate-500 dark:text-slate-400">
            Members top-up their wallets upfront and earn points from spending.
          </span>
        </button>
      </div>
    </div>
  );
}
