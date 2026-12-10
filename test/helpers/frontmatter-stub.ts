import type { Frontmatter } from "../../src/catalog/frontmatter.ts";

export const bodyOnly: Frontmatter = (markdown) => {
  if (markdown.startsWith("---")) throw new Error("unexpected end of the stream");
  return { fields: {}, body: markdown };
};
