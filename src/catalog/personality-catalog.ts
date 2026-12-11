import type { Problem } from "../notices/notice.ts";
import type { CatalogLoader } from "./catalog-loader.ts";
import { catalogOf } from "./catalog.ts";
import type { Frontmatter } from "./frontmatter.ts";
import { parsedPersonalityOf } from "./parsed-personality.ts";
import type { Personality } from "./personality.ts";
import type { PersonalityFiles, PersonalityFolder } from "./personality-files.ts";

export interface LoadedCatalog {
  personalities: Personality[];
  problems: Problem[];
}

export class PersonalityCatalog implements CatalogLoader {
  constructor(
    private readonly files: PersonalityFiles,
    private readonly frontmatter: Frontmatter,
    private readonly foldersOf: (cwd: string) => PersonalityFolder[],
  ) {}

  async load(cwd: string): Promise<LoadedCatalog> {
    const read = await this.files.read(this.foldersOf(cwd));
    const parsed = read.files.map((file) => parsedPersonalityOf(file, this.frontmatter));
    return {
      personalities: catalogOf(parsed.flatMap((each) => ("personality" in each ? [each.personality] : []))),
      problems: [...read.problems, ...parsed.flatMap((each) => ("problem" in each ? [each.problem] : []))],
    };
  }

  async editablePathOf(cwd: string, personality: Personality): Promise<string> {
    if (personality.source !== "bundled") return personality.path;
    const user = this.foldersOf(cwd).find(({ source }) => source === "user")!;
    return this.files.copy(personality.path, user.path);
  }
}
