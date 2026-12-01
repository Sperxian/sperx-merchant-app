"use client";

import { BadgeCheckIcon } from "lucide-react";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";

export type IconName = (typeof iconNames)[number];

export const LUCIDE_ICON_NAMES = Object.freeze([...iconNames].sort((a, b) =>
  a.localeCompare(b)
));

export function normalizeStampIcon(icon?: string): IconName {
  if (!icon) return "badge-check";
  return iconNames.includes(icon as IconName) ? (icon as IconName) : "badge-check";
}


interface Props {
  filled: boolean;
  icon?: string;
  size?: number;
}

export function LoyaltyStamp({ filled = false, size = 20, icon }: Props) {
  const normalizedIcon = normalizeStampIcon(icon);
  const color = filled ? "var(--secondary)" : "var(--primary-lighter)";

  return (
    <DynamicIcon
      name={normalizedIcon}
      fallback={() => <BadgeCheckIcon />}
      color={color}
      size={size}
    />
  );
}
