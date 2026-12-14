import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpEditor } from "../../../src/modules/omp-ui/omp-editor.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

test("opens the file in the user's editor, omp's screen suspended, and tells it closed fine", async () => {
  const { sut, editor } = makeSUT();

  const closed = await sut.open("/home/terse.md");

  expect([closed, editor.opened]).toEqual([true, [["vim", "/home/terse.md"]]]);
});

test("reports an editor that exits with a failure", async () => {
  const { sut, editor, problems } = makeSUT();
  editor.exit = 2;

  const closed = await sut.open("/home/terse.md");

  expect([closed, problems.problems]).toEqual([
    false,
    [{ kind: "editor failed", path: "/home/terse.md", exitCode: 2 }],
  ]);
});

test("reports an editor that cannot start, ending without failing", async () => {
  const { sut, editor, problems } = makeSUT();
  editor.exit = Object.assign(new Error("spawn vim ENOENT"), { code: "ENOENT" });

  const closed = await sut.open("/home/terse.md");

  expect([closed, problems.problems]).toEqual([
    false,
    [{ kind: "editor not started", path: "/home/terse.md", reason: "ENOENT" }],
  ]);
});

test("reports that no editor is set, opening nothing", async () => {
  const { sut, editor, problems } = makeSUT();
  editor.command = undefined;

  const closed = await sut.open("/home/terse.md");

  expect([closed, editor.opened, problems.problems]).toEqual([false, [], [{ kind: "no editor" }]]);
});

test("reports that omp has no screen to open the editor on, opening nothing", async () => {
  const omp = new OmpFake();
  omp.hasUI = false;
  const { sut, editor, problems } = makeSUT(omp);

  const closed = await sut.open("/home/terse.md");

  expect([closed, editor.opened, problems.problems]).toEqual([false, [], [{ kind: "no screen" }]]);
});

function makeSUT(omp = new OmpFake()) {
  const context = new OmpContext();
  context.update(omp.context() as never);
  const editor = new ExternalEditorStub();
  const problems = new ProblemReporterSpy();
  const sut = new OmpEditor(context, editor, problems);
  trackForMemoryLeaks(sut, "OmpEditor");
  return { sut, editor, problems };
}
