import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ListedPersonality } from "../command/listed-personality.ts";
import type { PersonalityListing } from "../command/personality-listing.ts";
import type { Place } from "../command/place.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

const PERSONALITY_NAME = /^[a-z0-9][a-z0-9-]*$/;

export class FilePersonalityListing implements PersonalityListing {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly shippedFolder: string,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  list(): ListedPersonality[] {
    const places: [Place, string][] = [
      ["project", this.folders.project(this.currentFolder())],
      ["user", this.folders.user()],
      ["shipped", this.shippedFolder],
    ];
    const listed = places.flatMap(([place, folder]) => this.listIn(place, folder));
    return listed
      .filter((each, index) => listed.findIndex(({ name }) => name === each.name) === index)
      .sort((one, other) => one.name.localeCompare(other.name));
  }

  private listIn(place: Place, folder: string): ListedPersonality[] {
    return namesIn(folder).flatMap((file) => {
      const name = file.slice(0, -".md".length);
      if (!PERSONALITY_NAME.test(name)) {
        this.reporter.report({ kind: "invalid name", name });
        return [];
      }
      const path = join(folder, file);
      try {
        const { fields } = this.parser.parse(readFileSync(path, "utf8"));
        return [{ name, description: fields.description as string, place, path }];
      } catch (error) {
        this.reporter.report({ kind: "malformed file", path, reason: (error as Error).message });
        return [];
      }
    });
  }
}

function namesIn(folder: string): string[] {
  try {
    return readdirSync(folder).filter((file) => file.endsWith(".md"));
  } catch {
    return [];
  }
}
