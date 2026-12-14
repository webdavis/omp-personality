import { expect, test } from "bun:test";
import { OmpFrontmatterParser } from "../../../../src/modules/omp-files/omp-frontmatter-parser.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "reads a personality file's frontmatter fields and body with omp's parser",
  async () => {
    const sut = await makeSUT();

    const parsed = sut.parse("---\nreminder: Keep it short.\n---\nShort replies.\n");

    expect(parsed).toEqual({ fields: { reminder: "Keep it short." }, body: "Short replies." });
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "rejects frontmatter omp's parser cannot read",
  async () => {
    const sut = await makeSUT();

    expect(() => sut.parse("---\nreminder: Keep it short.\n  description: a misplaced line\n---\nShort.\n")).toThrow();
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function makeSUT() {
  return new OmpFrontmatterParser(await import("@oh-my-pi/pi-utils"));
}
