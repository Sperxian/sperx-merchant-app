"use client";

import React, { useEffect, useRef, useState } from "react";
import { BadgeCheckIcon } from "lucide-react";
import { DynamicIcon } from "lucide-react/dynamic";
import {
  LUCIDE_ICON_NAMES,
  normalizeStampIcon,
  type IconName,
} from "@/src/components/shared/LoyaltyStamp";

type Props = {
  stampIcon: IconName;
  onChange?: (icon: IconName) => void;
};

export default function LoyaltyStampIconPicker({
  stampIcon,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const normalizedStampIcon = normalizeStampIcon(stampIcon);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredIcons = LUCIDE_ICON_NAMES.filter((name) =>
    name.includes(search.trim().toLowerCase().replaceAll(" ", "-")),
  );

  const groups: Array<{ title: string; names: IconName[] }> = [
    { title: "Coffee & Food", names: ["coffee", "cup-soda", "utensils", "utensils-crossed", "cookie", "cake", "cake-slice", "pizza", "salad", "hamburger", "sandwich", "ice-cream-bowl", "ice-cream-cone", "candy", "popsicle"] },
    { title: "Wellness & Beauty", names: ["heart-pulse", "sparkles", "flower-2", "leaf", "dumbbell", "scissors", "bath", "brush-cleaning"] },
    { title: "Personal Classes", names: ["graduation-cap", "book-open", "presentation", "pencil", "music", "dumbbell", "trophy"] },
    { title: "Pet & Grooming", names: ["paw-print", "bone", "dog", "cat", "rabbit", "scissors"] },
    { title: "Laundry & Automotive", names: ["washing-machine", "shirt", "sofa", "car-front", "car", "wrench", "fuel"] },
  ];

  const groupedNames = new Set(groups.flatMap((group) => group.names));
  const visibleGroups = groups.map((group) => ({
    ...group,
    names: group.names.filter((name) => filteredIcons.includes(name)),
  })).filter((group) => group.names.length > 0);

  const otherNames = filteredIcons.filter((name) => !groupedNames.has(name));
  if (otherNames.length > 0) {
    visibleGroups.push({
      title: "Other",
      names: otherNames.slice(0, search.trim() ? 120 : 60),
    });
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-label="Choose stamp icon"
        onClick={() => setOpen((current) => !current)}
        className="mr-2 flex aspect-square h-12 items-center justify-center rounded-lg border border-foreground/10 text-center hover:border-foreground/50"
      >
        <DynamicIcon name={normalizedStampIcon} fallback={() => <BadgeCheckIcon />} size={20} />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 max-h-96 w-80 overflow-auto rounded-lg border border-gray-200 bg-background p-3 shadow-lg">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search icons"
            className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
          />

          {visibleGroups.map((group) => (
            <details key={group.title} open className="mb-3">
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-foreground/70">
                {group.title}
              </summary>
              <div className="mt-2 grid grid-cols-6 gap-2">
                {group.names.map((name) => (
                  <button
                    key={name}
                    type="button"
                    title={name}
                    aria-label={`Use ${name} stamp icon`}
                    className="flex aspect-square items-center justify-center rounded-md hover:bg-primary-lighter dark:hover:bg-primary"
                    onClick={() => {
                      setOpen(false);
                      setSearch("");
                      onChange?.(normalizeStampIcon(name));
                    }}
                  >
                    <DynamicIcon name={normalizeStampIcon(name)} fallback={() => <BadgeCheckIcon />} size={24} />
                  </button>
                ))}
              </div>
            </details>
          ))}

          {visibleGroups.length === 0 && (
            <p className="py-4 text-center text-sm text-foreground/60">No matching icons</p>
          )}
        </div>
      )}
    </div>
  );
}