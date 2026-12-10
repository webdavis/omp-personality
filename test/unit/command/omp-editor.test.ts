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
