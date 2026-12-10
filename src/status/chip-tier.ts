export type ChipTier = "whole label with reply length" | "whole label" | "short label" | "initial";

export const TIERS_RICHEST_FIRST: readonly ChipTier[] = [
  "whole label with reply length",
  "whole label",
  "short label",
  "initial",
];

const TEXT_OF_TIER: Record<ChipTier, (name: string, replyLength: number | undefined) => string> = {
  "whole label with reply length": (name, replyLength) =>
    replyLength === undefined ? `personality: ${name}` : `personality: ${name} · ${replyLength}w`,
  "whole label": (name) => `personality: ${name}`,
  "short label": (name) => `p: ${name}`,
  initial: (name) => `p: ${[...name][0]}`,
};

export function chipTextOf(name: string | undefined, tier: ChipTier, replyLength: number | undefined): string {
  return name === undefined ? `${replyLength}w` : TEXT_OF_TIER[tier](name, replyLength);
}

export function tierThatFits(fitsByTier: readonly boolean[]): ChipTier {
  return TIERS_RICHEST_FIRST[fitsByTier.indexOf(true)] ?? "initial";
}
