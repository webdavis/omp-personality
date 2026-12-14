import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { OmpContext } from "../../../../src/modules/omp-context/omp-context.ts";
import { OmpEditor } from "../../../../src/modules/omp-ui/omp-editor.ts";
import { OmpFake } from "../../../modules/helpers/omp-fake.ts";
import { ProblemReporterSpy } from "../../../modules/helpers/problem-reporter-spy.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;
const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));
const visual = process.env.VISUAL;

afterEach(() => {
  rmSync(scratch, { recursive: true, force: true });
  if (visual === undefined) delete process.env.VISUAL;
  else process.env.VISUAL = visual;
});

test(
  "opens the file in the editor $VISUAL names with omp's external editor",
  async () => {
    const externalEditor = await import("@oh-my-pi/pi-coding-agent/utils/external-editor");
    const file = join(scratch, "terse.md");
    writeFileSync(file, "Short replies.");
    process.env.VISUAL = "printf edited >";
    const context = new OmpContext();
    context.update(new OmpFake().context() as never);
    const problems = new ProblemReporterSpy();
    const sut = new OmpEditor(context, externalEditor, problems);

    const closed = await sut.open(file);

    expect([closed, problems.problems]).toEqual([true, []]);
    expect(readFileSync(file, "utf8")).toBe("edited");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
