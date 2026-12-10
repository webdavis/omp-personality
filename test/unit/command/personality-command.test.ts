import { expect, test } from "bun:test";
import { PersonalityCommand } from "../../../src/command/personality-command.ts";
import { EditorSpy } from "../../helpers/editor-spy.ts";
import { NoticesSpy } from "../../helpers/notices-spy.ts";
import { aPersonality } from "../../helpers/personalities.ts";
import { PersonalitiesSpy } from "../../helpers/personalities-spy.ts";
import { PickerSpy } from "../../helpers/picker-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("chooses the named personality for the session, and says when it applies", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("terse");

  expect(personalities.messages).toEqual([{ choose: "terse" }]);
  expect(notices.messages).toEqual([{ info: { kind: "applies", name: "terse" } }]);
});

test("turns personalities off for the session, and says omp's own applies", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("off");

  expect(personalities.messages).toEqual([{ off: true }]);
  expect(notices.messages).toEqual([{ info: { kind: "off" } }]);
});

test("turns the last active personality back on, and says when it applies", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("on");

  expect(personalities.messages).toEqual([{ on: true }]);
  expect(notices.messages).toEqual([{ info: { kind: "applies", name: "terse" } }]);
});

test("says nothing changes when no personality was on before", async () => {
  const { sut, personalities, notices } = makeSUT();
  personalities.previous = undefined;

  await sut.run("on");

  expect(notices.messages).toEqual([{ warn: { kind: "nothing to turn on" } }]);
});

test("names the choices and changes nothing for a personality it does not know", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("pirate");

  expect(personalities.messages).toEqual([]);
  expect(notices.messages).toEqual([
    { warn: { kind: "unknown name", name: "pirate", choices: ["friendly", "terse", "off", "on"] } },
  ]);
});

test.each([
  ["--save", "user", { kind: "applies", name: "terse", savedAs: "user" }] as const,
  ["--project", "project", { kind: "applies", name: "terse", savedAs: "project" }] as const,
])("chooses the personality and saves it as the default with %s", async (flag, scope, notice) => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run(`terse ${flag}`);

  expect(personalities.messages).toEqual([{ choose: "terse" }, { saveDefault: [scope, "terse"] }]);
  expect(notices.messages).toEqual([{ info: notice }]);
});

test.each([
  ["--save", "user", { kind: "off", cleared: "user" }] as const,
  ["--project", "project", { kind: "off", cleared: "project" }] as const,
])("turns personalities off and clears the default with %s", async (flag, scope, notice) => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run(`off ${flag}`);

  expect(personalities.messages).toEqual([{ off: true }, { saveDefault: [scope, undefined] }]);
  expect(notices.messages).toEqual([{ info: notice }]);
});

test("lists the personalities with their descriptions, plus omp's own, in a picker, and chooses the one picked", async () => {
  const { sut, personalities, picker, notices } = makeSUT();

  await sut.run(" ");

  expect(picker.messages).toEqual([
    [
      "omp-personality: choose a personality for this session",
      [
        { label: "friendly", description: undefined, value: { name: "friendly" } },
        { label: "terse", description: "Pragmatic, with replies kept short", value: { name: "terse" } },
        { label: "omp's own personality", value: { off: true } },
      ],
    ],
  ]);
  expect(personalities.messages).toEqual([{ choose: "terse" }]);
  expect(notices.messages).toEqual([{ info: { kind: "applies", name: "terse" } }]);
});

test.each(["on", "show", "edit", "off"])("chooses a personality named %s from the picker", async (name) => {
  const { sut, personalities, picker } = makeSUT();
  personalities.known = [aPersonality(name)];
  picker.picked = name;

  await sut.run("");

  expect(personalities.messages).toEqual([{ choose: name }]);
});

test("turns personalities off when omp's own personality is picked", async () => {
  const { sut, personalities, picker, notices } = makeSUT();
  picker.picked = "omp's own personality";

  await sut.run("");

  expect([personalities.messages, notices.messages]).toEqual([[{ off: true }], [{ info: { kind: "off" } }]]);
});

test("changes nothing when the picker is closed without a pick", async () => {
  const { sut, personalities, picker, notices } = makeSUT();
  picker.picked = undefined;

  await sut.run("");

  expect([personalities.messages, notices.messages]).toEqual([[], []]);
});

test("shows the name, the file and the text of the personality in use", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("show");

  expect(personalities.messages).toEqual([]);
  expect(notices.messages).toEqual([
    { info: { kind: "in use", name: "terse", path: "/bundled/terse.md", text: "The terse personality." } },
  ]);
});

test("says omp's own personality is in use while personalities are off", async () => {
  const { sut, personalities, notices } = makeSUT();
  personalities.inUse = undefined;

  await sut.run("show");

  expect(notices.messages).toEqual([{ info: { kind: "off in use" } }]);
});

test("opens the personality's file in the editor, and reloads the personalities once the editor closes", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("edit terse");

  expect(personalities.messages).toEqual([{ editablePathOf: "terse" }, { open: "/user/terse.md" }, { reload: true }]);
  expect(notices.messages).toEqual([{ info: { kind: "closed", name: "terse", path: "/user/terse.md" } }]);
});

test("warns, in place of saying when the changes apply, when the edited file became malformed", async () => {
  const { sut, personalities, notices } = makeSUT();
  personalities.problems = [
    { kind: "malformed file", path: "/user/friendly.md", reason: "description must be text" },
    { kind: "malformed file", path: "/user/terse.md", reason: "reminder must be one line" },
  ];

  await sut.run("edit terse");

  expect(notices.messages).toEqual([
    { warn: { kind: "malformed file", path: "/user/terse.md", reason: "reminder must be one line" } },
  ]);
});

test("names the problem, and reloads nothing, when the editor could not open the file", async () => {
  const { sut, personalities, editor, notices } = makeSUT();
  editor.opened = { problem: { kind: "no editor" } };

  await sut.run("edit terse");

  expect(personalities.messages).toEqual([{ editablePathOf: "terse" }, { open: "/user/terse.md" }]);
  expect(notices.messages).toEqual([{ warn: { kind: "no editor" } }]);
});

function makeSUT() {
  const personalities = new PersonalitiesSpy();
  const notices = new NoticesSpy();
  const picker = new PickerSpy();
  const editor = new EditorSpy(personalities.messages);
  const sut = new PersonalityCommand(personalities, notices, picker, editor);
  trackForMemoryLeaks(sut, "PersonalityCommand");
  trackForMemoryLeaks(personalities, "PersonalitiesSpy");
  trackForMemoryLeaks(notices, "NoticesSpy");
  trackForMemoryLeaks(picker, "PickerSpy");
  trackForMemoryLeaks(editor, "EditorSpy");
  return { sut, personalities, notices, picker, editor };
}
