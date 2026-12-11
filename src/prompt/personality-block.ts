const PERSONALITY_BLOCK = /(^|\n)# Personality\n[\s\S]*?(?=\n\n⁂ )/;

export function withPersonality(systemPrompt: readonly string[], text: string): string[] | undefined {
  if (!systemPrompt.some((block) => PERSONALITY_BLOCK.test(block))) return undefined;
  return systemPrompt.map((block) =>
    block.replace(PERSONALITY_BLOCK, (_, lineStart) => `${lineStart}# Personality\n${text}`),
  );
}
