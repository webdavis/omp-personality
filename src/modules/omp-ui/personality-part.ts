const PERSONALITY_PART = /(^|\n)# Personality\n[\s\S]*?(?=\n\n⁂ )/;

export function withPersonality(systemPrompt: readonly string[], instructions: string): string[] | undefined {
  if (!systemPrompt.some((part) => PERSONALITY_PART.test(part))) return undefined;
  return systemPrompt.map((part) =>
    part.replace(PERSONALITY_PART, (_, lineStart) => `${lineStart}# Personality\n${instructions}`),
  );
}
