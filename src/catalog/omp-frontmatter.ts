import type { parseFrontmatter } from "@oh-my-pi/pi-utils";
import type { Frontmatter } from "./frontmatter.ts";

export function ompFrontmatterWith(parse: typeof parseFrontmatter): Frontmatter {
  return (markdown) => {
    const { frontmatter, body } = parse(markdown, { level: "fatal" });
    return { fields: frontmatter, body };
  };
}
