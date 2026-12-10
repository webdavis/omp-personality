import { catalogOf } from "./catalog.ts";
import type { Frontmatter } from "./frontmatter.ts";
import { parsedPersonalityOf } from "./parsed-personality.ts";
import type { Personality } from "./personality.ts";
import type { PersonalityFiles, PersonalityFolder } from "./personality-files.ts";

export interface LoadedCatalog {
  personalities: Personality[];
  problems: string[];
}

export class PersonalityCatalog {
  constructor(
    private readonly files: PersonalityFiles,
    private readonly frontmatter: Frontmatter,
    private readonly foldersOf: (cwd: string) => PersonalityFolder[],
  ) {}

  async load(cwd: string): Promise<LoadedCatalog> {
    const { files, problems } = await this.files.read(this.foldersOf(cwd));
    const personalities: Personality[] = [];
    for (const file of files) {
      const parsed = parsedPersonalityOf(file, this.frontmatter);
      if ("personality" in parsed) personalities.push(parsed.personality);
      else problems.push(parsed.problem);
    }
    return { personalities: catalogOf(personalities), problems };
  }
}
