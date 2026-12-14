import { expect, test } from "bun:test";
import { join } from "node:path";
import { FilePersonalityListing } from "../../../src/files/file-personality-listing.ts";
import { FilePersonalityStore } from "../../../src/files/file-personality-store.ts";
import { NodeFileReads } from "../../../src/files/node-file-reads.ts";
import { OmpFrontmatterParser } from "../../../src/omp-files/omp-frontmatter-parser.ts";
import { PersonalityFoldersStub } from "../../helpers/personality-folders-stub.ts";
import { ProblemReporterSpy } from "../../helpers/problem-reporter-spy.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;
const SHIPPED = join(import.meta.dir, "..", "..", "..", "personalities");

test(
  "ships terse alone, well formed for omp's frontmatter parser",
  async () => {
    const parser = new OmpFrontmatterParser(await import("@oh-my-pi/pi-utils"));
    const problems = new ProblemReporterSpy();
    const folders = new PersonalityFoldersStub("/nowhere");
    const listing = new FilePersonalityListing(
      () => "/nowhere",
      folders,
      SHIPPED,
      parser,
      new NodeFileReads(),
      problems,
    );
    const store = new FilePersonalityStore(() => "/nowhere", folders, SHIPPED, parser, new NodeFileReads(), problems);

    const names = listing.list().map(({ name }) => name);
    const terse = await store.retrieve("terse");

    expect([names, terse?.reminder, problems.problems]).toEqual([
      ["terse"],
      "Under 50 words unless asked for detail, then under 250. Lead with the answer. Only changed code lines. No flattery; never act beyond what was asked.",
      [],
    ]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
