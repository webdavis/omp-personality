import { expect, test } from "bun:test";
import { ompFrontmatterWith } from "../../src/catalog/omp-frontmatter.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "reads a personality's frontmatter fields and body with omp's parser",
  async () => {
    const sut = await makeSUT();

    const read = sut("---\nname: terse\n---\nShort replies.\n");

    expect(read).toEqual({ fields: { name: "terse" }, body: "Short replies." });
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "rejects frontmatter omp's parser cannot read",
  async () => {
    const sut = await makeSUT();

    expect(() => sut("---\nname: terse\n  description: a misplaced line\n---\nShort replies.\n")).toThrow();
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function makeSUT() {
  const { parseFrontmatter } = await import("@oh-my-pi/pi-utils");
  return ompFrontmatterWith(parseFrontmatter);
}
