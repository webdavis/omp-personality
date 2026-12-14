import type { ListedPersonality } from "../command/listed-personality.ts";
import type { PersonalityListing } from "../command/personality-listing.ts";
import type { Place } from "../command/place.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";
import { PersonalityFiles } from "./personality-files.ts";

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
    const files = new PersonalityFiles(this.reads, this.parser);
    return this.namesIn(folder).flatMap((file) => {
      const read = files.read(folder, file.slice(0, -".md".length));
      if ("problem" in read) this.reporter.report(read.problem);
      if (!("file" in read)) return [];
      const { name, description, path } = read.file;
      return [{ name, description, place, path }];
    });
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
