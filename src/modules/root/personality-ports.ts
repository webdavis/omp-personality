import type { FileReads } from "../files/file-reads.ts";
import type { FileWrites } from "../files/file-writes.ts";
import type { FrontmatterParser } from "../files/frontmatter-parser.ts";
import type { PersonalityFolders } from "../files/personality-folders.ts";

export interface PersonalityPorts {
  folders: PersonalityFolders;
  parser: FrontmatterParser;
  shippedFolder: string;
  reads: FileReads;
  writes: FileWrites;
}
