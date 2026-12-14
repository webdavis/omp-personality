import type { parseFrontmatter } from "@oh-my-pi/pi-utils";

export interface OmpFrontmatter {
  readonly parseFrontmatter: typeof parseFrontmatter;
}
