import { expect, test } from "bun:test";
import { CreateSubcommand } from "../../src/command/create-subcommand.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";
import { ConfirmStub } from "../helpers/confirm-stub.ts";
import { CreateOutputSpy } from "../helpers/create-output-spy.ts";
import { EditablePersonalitiesSpy } from "../helpers/editable-personalities-spy.ts";
import { EditorStub } from "../helpers/editor-stub.ts";
import { PersonalityChooserSpy } from "../helpers/personality-chooser-spy.ts";

test("asks, writes the template, opens it, and chooses the new personality for the scope typed once it is well formed", async () => {
  const { sut, files, editor, confirm, chooser, output } = makeSUT();

  const asked = await sut.create("pirate", "project");

  expect(asked).toBe(true);
  expect(confirm.questions).toEqual([{ title: "create pirate?", message: "Create it?" }]);
  expect(files.messages).toEqual([
    { create: "pirate", scope: "project", text: "TEMPLATE" },
    { review: "/home/pirate.md", template: "TEMPLATE" },
  ]);
  expect(editor.opened).toEqual(["/home/pirate.md"]);
  expect([chooser.names, chooser.scopes]).toEqual([["pirate"], ["project"]]);
  expect(output.messages).toEqual([{ created: "pirate", scope: "project" }]);
});

test("asks nothing and writes nothing when omp has no screen, so the caller can warn", async () => {
  const { sut, files, editor } = makeSUT(new ConfirmStub("no screen"));

  const asked = await sut.create("pirate", undefined);

  expect([asked, files.messages, editor.opened]).toEqual([false, [], []]);
});

test("writes nothing and says it was not created when the answer is no", async () => {
  const { sut, files, output } = makeSUT(new ConfirmStub(false));

  const asked = await sut.create("pirate", undefined);

  expect([asked, files.messages, output.messages]).toEqual([true, [], [{ declined: "pirate" }]]);
});

test("opens no editor when the new personality cannot be written", async () => {
  const { sut, files, editor, chooser } = makeSUT();
  files.created = undefined;

  await sut.create("pirate", undefined);

  expect([editor.opened, chooser.names]).toEqual([[], []]);
});

test("removes the new personality and says it is not created when the editor fails with the template left as it is", async () => {
  const { sut, files, chooser, output } = makeSUT(new ConfirmStub(), new EditorStub(false));
  files.reviewed = "untouched";

  await sut.create("pirate", undefined);

  expect(files.messages).toEqual([
    { create: "pirate", scope: undefined, text: "TEMPLATE" },
    { review: "/home/pirate.md", template: "TEMPLATE" },
    { remove: "/home/pirate.md" },
  ]);
  expect([chooser.names, output.messages]).toEqual([[], [{ notCreated: "pirate" }]]);
});

test("keeps a changed new personality, choosing nothing, when the editor fails", async () => {
  const { sut, files, chooser, output } = makeSUT(new ConfirmStub(), new EditorStub(false));

  await sut.create("pirate", undefined);

  expect(files.messages.at(-1)).toEqual({ review: "/home/pirate.md", template: "TEMPLATE" });
  expect([chooser.names, output.messages]).toEqual([[], []]);
});

test("removes the new personality and says it is not created when it is left as the template or empty", async () => {
  const { sut, files, chooser, output } = makeSUT();
  files.reviewed = "untouched";

  await sut.create("pirate", undefined);

  expect(files.messages.at(-1)).toEqual({ remove: "/home/pirate.md" });
  expect([chooser.names, output.messages]).toEqual([[], [{ notCreated: "pirate" }]]);
});

test("keeps a malformed new personality and chooses nothing", async () => {
  const { sut, files, chooser, output } = makeSUT();
  files.reviewed = "invalid";

  await sut.create("pirate", undefined);

  expect(files.messages.at(-1)).toEqual({ review: "/home/pirate.md", template: "TEMPLATE" });
  expect([chooser.names, output.messages]).toEqual([[], []]);
});

test("tells nothing more when the new personality cannot be chosen", async () => {
  const { sut, output } = makeSUT(new ConfirmStub(), new EditorStub(), new PersonalityChooserSpy(false));

  await sut.create("pirate", undefined);

  expect(output.messages).toEqual([]);
});

function makeSUT(confirm = new ConfirmStub(), editor = new EditorStub(), chooser = new PersonalityChooserSpy()) {
  const files = new EditablePersonalitiesSpy();
  const output = new CreateOutputSpy();
  const sut = new CreateSubcommand(files, editor, confirm, chooser, output);
  trackForMemoryLeaks(sut, "CreateSubcommand");
  return { sut, files, editor, confirm, chooser, output };
}
