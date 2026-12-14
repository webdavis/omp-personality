const PERSONALITY_PART = /(^|\n)# Personality\n[\s\S]*?(?=\n\n⁂ |$)/;

export function withPersonality(systemPrompt: readonly string[], instructions: string): string[] | undefined {
  const first = systemPrompt.findIndex((part) => PERSONALITY_PART.test(part));
  if (first === -1) return undefined;
  return systemPrompt.map((part, index) =>
    index === first
      ? part.replace(PERSONALITY_PART, (_, lineStart) => `${lineStart}# Personality\n${instructions}`)
      : part,
  );
}
