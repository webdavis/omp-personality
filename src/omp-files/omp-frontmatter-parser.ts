import type { FrontmatterParser } from "../files/frontmatter-parser.ts";
import type { ParsedMarkdown } from "../files/parsed-markdown.ts";
import type { OmpFrontmatter } from "./omp-frontmatter.ts";

export class OmpFrontmatterParser implements FrontmatterParser {
  constructor(private readonly omp: OmpFrontmatter) {}

  parse(markdown: string): ParsedMarkdown {
    const { frontmatter, body } = this.omp.parseFrontmatter(markdown, { level: "fatal" });
    return { fields: frontmatter, body };
  }
}
