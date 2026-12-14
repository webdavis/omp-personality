export interface UsageEntry {
  word: string | undefined;
  flags: readonly string[];
  takesName?: boolean;
}
