import { expect, test } from "bun:test";
import { ProblemPresenter } from "../../../src/modules/presentation/problem-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("warns that the personality cannot apply when omp's instructions have no personality part", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "no personality part", name: "terse" });

  expect(view.messages).toEqual([
    {
      warn: "omp-personality: omp's prompt has no personality to swap, so terse cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default",
    },
  ]);
});

test("warns that a personality file is skipped when it cannot be read", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "unreadable file", path: "/user/terse.md", reason: "EACCES" });

  expect(view.messages).toEqual([{ warn: "omp-personality: /user/terse.md cannot be read, so it is skipped: EACCES" }]);
});

test("warns that a personality file is skipped when it is malformed", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "malformed file", path: "/user/terse.md", reason: "reminder must be one line" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: /user/terse.md is malformed, so it is skipped: reminder must be one line" },
  ]);
});

test("warns that a personality name is skipped when it breaks the name rule", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "invalid name", name: "../../x" });

  expect(view.messages).toEqual([
    {
      warn: 'omp-personality: "../../x" is no valid personality name, so it is skipped. A name is lowercase letters, digits and dashes, and starts with a letter or digit.',
    },
  ]);
});

test("warns that a selected name is skipped when no personality has it", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "missing name", name: "gone" });

  expect(view.messages).toEqual([{ warn: 'omp-personality: there is no personality named "gone", so it is skipped.' }]);
});

test("warns that a file cannot be written, so nothing changes", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "unwritable file", path: "/user/selected", reason: "ENOSPC" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: /user/selected cannot be written, so nothing changes: ENOSPC" },
  ]);
});

test("warns that a personalities folder cannot be read, so its personalities are skipped", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "unreadable folder", path: "/user", reason: "EACCES" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: /user cannot be read, so its personalities are skipped: EACCES" },
  ]);
});

test("warns that the status colour is no colour in omp's theme, so the chip is drawn in accent", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "unknown colour", colour: "mauve" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: statusColor mauve is no colour in omp's theme, so the chip is drawn in accent." },
  ]);
});

test("warns that a shipped personality cannot be copied to the user's folder", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "uncopied personality", path: "/package/terse.md", reason: "EACCES" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: /package/terse.md cannot be copied to your folder, so the editor does not open: EACCES" },
  ]);
});

test("warns that no editor is set", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "no editor" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: set $VISUAL or $EDITOR to the editor to open personalities in." },
  ]);
});

test("warns that omp has no screen to open an editor on", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "no screen" });

  expect(view.messages).toEqual([{ warn: "omp-personality: omp has no screen here to open an editor on." }]);
});

test("warns that the editor cannot start", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "editor not started", path: "/home/terse.md", reason: "ENOENT" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: the editor cannot start, so /home/terse.md does not open: ENOENT" },
  ]);
});

test("warns that the editor failed", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "editor failed", path: "/home/terse.md", exitCode: 2 });

  expect(view.messages).toEqual([
    { warn: "omp-personality: the editor exited with code 2, and /home/terse.md keeps whatever it saved." },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new ProblemPresenter(view);
  trackForMemoryLeaks(sut, "ProblemPresenter");
  return { sut, view };
}
