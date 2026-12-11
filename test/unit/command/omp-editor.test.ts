import { expect, test } from "bun:test";
import { OmpEditor } from "../../../src/command/omp-editor.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("opens the file in the user's editor while omp hands it the terminal", async () => {
  const { sut, ui } = makeSUT();

  const opened = await sut.open("/agent/personalities/terse.md");

  expect(opened).toEqual({ opened: true });
  expect(ui.messages).toEqual(["custom", "suspend", { openEditorOnPath: ["nvim", "/agent/personalities/terse.md"] }]);
});

test("names the problem and opens nothing when no editor is set", async () => {
  const { sut, ui, editor } = makeSUT();
  editor.command = undefined;

  const opened = await sut.open("/agent/personalities/terse.md");

  expect(opened).toEqual({ problem: { kind: "no editor" } });
  expect(ui.messages).toEqual([]);
});

test("names the problem when the editor exits with an error", async () => {
  const { sut, editor } = makeSUT();
  editor.exitCode = 1;

  const opened = await sut.open("/agent/personalities/terse.md");

  expect(opened).toEqual({ problem: { kind: "editor failed", path: "/agent/personalities/terse.md", exitCode: 1 } });
});

test("names the problem when omp has no screen to open an editor on", async () => {
  const { sut, ui } = makeSUT();
  ui.hasScreen = false;

  const opened = await sut.open("/agent/personalities/terse.md");

  expect(opened).toEqual({ problem: { kind: "no screen" } });
});

function makeSUT() {
  const ui = new UISpy();
  const editor = { command: "nvim" as string | undefined, exitCode: 0 };
  const sut = new OmpEditor(
    () => ui,
    () => editor.command,
    async (command, path) => {
      ui.messages.push({ openEditorOnPath: [command, path] });
      return editor.exitCode;
    },
  );
  trackForMemoryLeaks(sut, "OmpEditor");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui, editor };
}
