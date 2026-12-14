import type { FrontmatterParser } from "../../../src/modules/files/frontmatter-parser.ts";
import type { ParsedMarkdown } from "../../../src/modules/files/parsed-markdown.ts";

export class FrontmatterParserStub implements FrontmatterParser {
  parse(markdown: string): ParsedMarkdown {
    const [, header, body] = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [undefined, "", markdown];
    const fields: Record<string, unknown> = {};
    for (const line of header!.split("\n").filter(Boolean)) {
      const [key, value] = line.split(": ");
      if (value === undefined) throw new Error(`unexpected line: ${line}`);
      fields[key!] = value.startsWith("[") ? JSON.parse(value) : value.replaceAll("\\n", "\n");
    }
    return { fields, body: body! };
  }
}
