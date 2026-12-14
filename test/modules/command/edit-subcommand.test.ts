import { expect, test } from "bun:test";
import { EditSubcommand } from "../../../src/command/edit-subcommand.ts";
import { CommandHints } from "../../../src/presentation/command-hints.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { EditOutputSpy } from "../helpers/edit-output-spy.ts";
import { EditablePersonalitiesSpy } from "../helpers/editable-personalities-spy.ts";
import { EditorStub } from "../helpers/editor-stub.ts";
import { PersonalityListingStub } from "../helpers/personality-listing-stub.ts";

const TERSE = { name: "terse", description: undefined, place: "shipped" as const, path: "/package/terse.md" };

test("opens the personality's editable file in the editor, checks it once closed and tells it closed", async () => {
  const { sut, files, editor, output } = makeSUT();

  await sut.run({ words: ["terse"], scope: undefined, usage: [] });

  expect(files.messages).toEqual([{ editablePath: "terse" }, { check: "/home/terse.md" }]);
  expect(editor.opened).toEqual(["/home/terse.md"]);
  expect(output.messages).toEqual([{ closed: "terse", path: "/home/terse.md" }]);
});

test("warns that there is no personality of that name to edit, opening nothing", async () => {
  const { sut, files, editor, output } = makeSUT();

  await sut.run({ words: ["tersse"], scope: undefined, usage: [] });

  expect([files.messages, editor.opened]).toEqual([[], []]);
  expect(output.messages).toEqual([{ unknown: "tersse", names: ["terse"] }]);
});

test("opens no editor when the personality cannot be made editable", async () => {
  const { sut, files, editor, output } = makeSUT();
  files.editable = undefined;

  await sut.run({ words: ["terse"], scope: undefined, usage: [] });

  expect([editor.opened, output.messages]).toEqual([[], []]);
});

test("checks nothing and tells nothing more when the editor fails", async () => {
  const { sut, files, output } = makeSUT(new EditablePersonalitiesSpy(), new EditorStub(false));

  await sut.run({ words: ["terse"], scope: undefined, usage: [] });

  expect([files.messages, output.messages]).toEqual([[{ editablePath: "terse" }], []]);
});

test("tells nothing more when the closed file is malformed", async () => {
  const { sut, files, output } = makeSUT();
  files.wellFormed = false;

  await sut.run({ words: ["terse"], scope: undefined, usage: [] });

  expect(output.messages).toEqual([]);
});

test("completes the names of the personalities there are, hinted with where they live", () => {
  const { sut } = makeSUT();

  expect(sut.completions()).toEqual([{ label: "terse", hint: "(shipped)" }]);
});

function makeSUT(files = new EditablePersonalitiesSpy(), editor = new EditorStub()) {
  const output = new EditOutputSpy();
  const sut = new EditSubcommand(new PersonalityListingStub([TERSE]), files, editor, output, new CommandHints());
  trackForMemoryLeaks(sut, "EditSubcommand");
  return { sut, files, editor, output };
}
