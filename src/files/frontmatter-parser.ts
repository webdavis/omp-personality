import type { ParsedMarkdown } from "./parsed-markdown.ts";

export interface FrontmatterParser {
  parse(markdown: string): ParsedMarkdown;
}
