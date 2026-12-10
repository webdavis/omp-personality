const PERSONALITY_BLOCK = /(^|\n)# Personality\n[\s\S]*?(?=\n\n⁂ )/;

export function withPersonality(systemPrompt: readonly string[], text: string): string[] {
  return systemPrompt.map((block) =>
    block.replace(PERSONALITY_BLOCK, (_, lineStart) => `${lineStart}# Personality\n${text}`),
  );
}
