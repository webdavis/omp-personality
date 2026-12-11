import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { OmpEditor } from "../../src/command/omp-editor.ts";
import { UISpy } from "../helpers/ui-spy.ts";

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
    const sut = new OmpEditor(() => new UISpy(), externalEditor.getEditorCommand, externalEditor.openEditorOnPath);

    const opened = await sut.open(file);

    expect(opened).toEqual({ opened: true });
    expect(readFileSync(file, "utf8")).toBe("edited");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
