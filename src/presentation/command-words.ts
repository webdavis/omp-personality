export function commandOf(word: string): string {
  return ["/personality", word].filter(Boolean).join(" ");
}
