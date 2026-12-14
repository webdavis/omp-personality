import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { join } from "node:path";
import { NodeFileReads } from "../files/node-file-reads.ts";
import { NodeFileWrites } from "../files/node-file-writes.ts";
import { OmpFrontmatterParser } from "../omp-files/omp-frontmatter-parser.ts";
import { OmpPersonalityFolders } from "../omp-files/omp-personality-folders.ts";
import { wirePersonality } from "./wire-personality.ts";

export default async function personality(omp: ExtensionAPI): Promise<void> {
  const ompUtils = await import("@oh-my-pi/pi-utils");
  wirePersonality(omp, {
    folders: new OmpPersonalityFolders(ompUtils),
    parser: new OmpFrontmatterParser(ompUtils),
    shippedFolder: join(import.meta.dir, "..", "..", "..", "personalities"),
    reads: new NodeFileReads(),
    writes: new NodeFileWrites(),
  });
}
