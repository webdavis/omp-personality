import { join } from "node:path";
import type { ListedPersonality } from "../command/listed-personality.ts";
import type { PersonalityListing } from "../command/personality-listing.ts";
import type { Place } from "../command/place.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";
import { PERSONALITY_NAME } from "./personality-name.ts";

export class FilePersonalityListing implements PersonalityListing {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly shippedFolder: string,
    private readonly parser: FrontmatterParser,
    private readonly reads: FileReads,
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
    return this.namesIn(folder).flatMap((file) => {
      const name = file.slice(0, -".md".length);
      if (!PERSONALITY_NAME.test(name)) {
        this.reporter.report({ kind: "invalid name", name });
        return [];
      }
      const path = join(folder, file);
      const text = this.textOf(path);
      if (text === undefined) return [];
      try {
        const { fields } = this.parser.parse(text);
        return [{ name, description: descriptionOf(fields), place, path }];
      } catch (error) {
        this.reporter.report({ kind: "malformed file", path, reason: (error as Error).message });
        return [];
      }
    });
  }

  private textOf(path: string): string | undefined {
    try {
      return this.reads.read(path);
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      this.reporter.report({ kind: "unreadable file", path, reason: code ?? message });
      return undefined;
    }
  }

  private namesIn(folder: string): string[] {
    try {
      return this.reads.list(folder).filter((file) => file.endsWith(".md"));
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      if (code !== "ENOENT") this.reporter.report({ kind: "unreadable folder", path: folder, reason: code ?? message });
      return [];
    }
  }
}

function descriptionOf({ description }: Record<string, unknown>): string | undefined {
  if (description === undefined || typeof description === "string") return description;
  throw new Error("description must be text");
}
