export type ChipTier = "whole label" | "short label" | "initial";

export const TIERS_RICHEST_FIRST: readonly ChipTier[] = ["whole label", "short label", "initial"];

const TEXT_OF_TIER: Record<ChipTier, (name: string) => string> = {
  "whole label": (name) => `personality: ${name}`,
  "short label": (name) => `p: ${name}`,
  initial: (name) => `p: ${[...name][0]}`,
};

export function chipTextOf(name: string, tier: ChipTier): string {
  return TEXT_OF_TIER[tier](name);
}

export function tierThatFits(fitsByTier: readonly boolean[]): ChipTier {
  return TIERS_RICHEST_FIRST[fitsByTier.indexOf(true)] ?? "initial";
}
