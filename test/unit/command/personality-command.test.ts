import { expect, test } from "bun:test";
import { PersonalityCommand } from "../../../src/command/personality-command.ts";
import { EditorSpy } from "../../helpers/editor-spy.ts";
import { NoticesSpy } from "../../helpers/notices-spy.ts";
import { PersonalitiesSpy } from "../../helpers/personalities-spy.ts";
import { PickerSpy } from "../../helpers/picker-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("chooses the named personality for the session, and says when it applies", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("terse");

  expect(personalities.messages).toEqual([{ choose: "terse" }]);
  expect(notices.messages).toEqual([{ info: "omp-personality: terse applies from your next message." }]);
});

test("turns personalities off for the session, and says omp's own applies", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("off");

  expect(personalities.messages).toEqual([{ off: true }]);
  expect(notices.messages).toEqual([
    { info: "omp-personality: off. omp's own personality applies from your next message." },
  ]);
});

test("turns the last active personality back on, and says when it applies", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("on");

  expect(personalities.messages).toEqual([{ on: true }]);
  expect(notices.messages).toEqual([{ info: "omp-personality: terse applies from your next message." }]);
});

test("says nothing changes when no personality was on before", async () => {
  const { sut, personalities, notices } = makeSUT();
  personalities.previous = undefined;

  await sut.run("on");

  expect(notices.messages).toEqual([{ warn: "omp-personality: no personality was on before, so nothing changes." }]);
});

test("names the choices and changes nothing for a personality it does not know", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("pirate");

  expect(personalities.messages).toEqual([]);
  expect(notices.messages).toEqual([
    { warn: 'omp-personality: there is no personality named "pirate". Choose one of: friendly, terse, off, on.' },
  ]);
});

test.each([
  ["--save", "user", "omp-personality: terse applies from your next message, and is now your default."],
  ["--project", "project", "omp-personality: terse applies from your next message, and is now this project's default."],
])("chooses the personality and saves it as the default with %s", async (flag, scope, notice) => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run(`terse ${flag}`);

  expect(personalities.messages).toEqual([{ choose: "terse" }, { saveDefault: [scope, "terse"] }]);
  expect(notices.messages).toEqual([{ info: notice }]);
});

test.each([
  [
    "--save",
    "user",
    "omp-personality: off. omp's own personality applies from your next message, and your default is cleared.",
  ],
  [
    "--project",
    "project",
    "omp-personality: off. omp's own personality applies from your next message, and this project's default is cleared.",
  ],
])("turns personalities off and clears the default with %s", async (flag, scope, notice) => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run(`off ${flag}`);

  expect(personalities.messages).toEqual([{ off: true }, { saveDefault: [scope, undefined] }]);
  expect(notices.messages).toEqual([{ info: notice }]);
});

test("lists the personalities with their descriptions, plus off, in a picker, and chooses the one picked", async () => {
  const { sut, personalities, picker, notices } = makeSUT();

  await sut.run(" ");

  expect(picker.messages).toEqual([
    [
      "omp-personality: choose a personality for this session",
      [
        { label: "friendly", description: undefined },
        { label: "terse", description: "Pragmatic, with replies kept short" },
        { label: "off", description: "omp's own personality" },
      ],
    ],
  ]);
  expect(personalities.messages).toEqual([{ choose: "terse" }]);
  expect(notices.messages).toEqual([{ info: "omp-personality: terse applies from your next message." }]);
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
    { info: "omp-personality: terse is in use, from /bundled/terse.md:\n\nThe terse personality." },
  ]);
});

test("says omp's own personality is in use while personalities are off", async () => {
  const { sut, personalities, notices } = makeSUT();
  personalities.inUse = undefined;

  await sut.run("show");

  expect(notices.messages).toEqual([{ info: "omp-personality: off. omp's own personality is in use." }]);
});

test("opens the personality's file in the editor, and reloads the personalities once the editor closes", async () => {
  const { sut, personalities, notices } = makeSUT();

  await sut.run("edit terse");

  expect(personalities.messages).toEqual([{ editablePathOf: "terse" }, { open: "/user/terse.md" }, { reload: true }]);
  expect(notices.messages).toEqual([
    { info: "omp-personality: closed /user/terse.md. Changes to terse apply from your next message." },
  ]);
});

test("warns, in place of saying when the changes apply, when the edited file became malformed", async () => {
  const { sut, personalities, notices } = makeSUT();
  personalities.problems = [
    "omp-personality: /user/friendly.md is malformed, so it is skipped: description must be text",
    "omp-personality: /user/terse.md is malformed, so it is skipped: reminder must be one line",
  ];

  await sut.run("edit terse");

  expect(notices.messages).toEqual([
    { warn: "omp-personality: /user/terse.md is malformed, so it is skipped: reminder must be one line" },
  ]);
});

test("names the problem, and reloads nothing, when the editor could not open the file", async () => {
  const { sut, personalities, editor, notices } = makeSUT();
  editor.opened = { problem: "omp-personality: set $VISUAL or $EDITOR to the editor to open personalities in." };

  await sut.run("edit terse");

  expect(personalities.messages).toEqual([{ editablePathOf: "terse" }, { open: "/user/terse.md" }]);
  expect(notices.messages).toEqual([
    { warn: "omp-personality: set $VISUAL or $EDITOR to the editor to open personalities in." },
  ]);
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
