export const REVIEW_INSTRUCTIONS = [
  "You review a personality: instructions that tell an AI coding agent how to speak to its user, and a one-line reminder sent beside each user message.",
  "List, as short Markdown bullets: lines that contradict each other, lines too vague to follow, and important rules the reminder does not cover.",
  "Write nothing else. If you find nothing, write: No findings.",
].join("\n");

export const SCORE_INSTRUCTIONS = [
  "You score how well an AI coding agent's reply follows its personality's instructions.",
  "Answer on one line: a score from 1 (ignores them) to 5 (follows them fully), a space, a dash, a space, and a one-line reason.",
  "Example: 4 - Short and direct, but opens with a pleasantry.",
].join("\n");
