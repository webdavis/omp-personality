import { expect, test } from "bun:test";
import { CommandLine } from "../../src/command/command-line.ts";
import { PersonalityCommand } from "../../src/command/personality-command.ts";
import { CommandHints } from "../../src/presentation/command-hints.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";
import { CommandProblemOutputSpy } from "../helpers/command-problem-output-spy.ts";
import { SubcommandSpy } from "../helpers/subcommand-spy.ts";

const USAGE = [
  { word: "", flags: [] },
  { word: "show", flags: [] },
  { word: undefined, flags: [] },
];

test("runs the subcommand its first word names, with the words after it and the usage", async () => {
  const { sut, show } = makeSUT();

  await sut.run("show terse");

  expect(show.inputs).toEqual([{ words: ["terse"], scope: undefined, usage: USAGE }]);
});

test("runs the empty-line subcommand for an empty line", async () => {
  const { sut, summary } = makeSUT();

  await sut.run("  ");

  expect(summary.inputs).toEqual([{ words: [], scope: undefined, usage: USAGE }]);
});

test("hands any other first word to the fallback, with every word", async () => {
  const { sut, fallback } = makeSUT();

  await sut.run("nonsense words");

  expect(fallback.inputs).toEqual([{ words: ["nonsense", "words"], scope: undefined, usage: USAGE }]);
});

test("reports a scope flag on a subcommand that takes no scope, with the usage, and runs nothing", async () => {
  const { sut, summary, problems } = makeSUT();

  await sut.run("--project");

  expect(summary.inputs).toEqual([]);
  expect(problems.problems).toEqual([{ kind: "scope not taken", word: "", flag: "--project", usage: USAGE }]);
});

test("reports a scope flag after a first word the fallback takes, when the fallback takes no scope", async () => {
  const { sut, fallback, problems } = makeSUT();

  await sut.run("terse --project");

  expect(fallback.inputs).toEqual([]);
  expect(problems.problems).toEqual([{ kind: "scope not taken", word: "terse", flag: "--project", usage: USAGE }]);
});

test("reports both scope flags on one line, with the usage, and runs nothing", async () => {
  const { sut, fallback, problems } = makeSUT();

  await sut.run("terse --project --user");

  expect(fallback.inputs).toEqual([]);
  expect(problems.problems).toEqual([{ kind: "both scopes", flags: ["--project", "--user"], usage: USAGE }]);
});

test("hands the scope to a subcommand that takes one, and lists the scope flags in its usage", async () => {
  const save = new SubcommandSpy("save", true);
  const sut = new PersonalityCommand(
    [save],
    new SubcommandSpy(""),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  await sut.run("save terse --user");

  expect(save.inputs).toEqual([
    {
      words: ["terse"],
      scope: "user",
      usage: [
        { word: "save", flags: ["--project", "--user"] },
        { word: undefined, flags: [] },
      ],
    },
  ]);
});

test("completes the subcommand words that start with what is typed", () => {
  const { sut } = makeSUT();

  const completions = sut.completions("sh");

  expect(completions).toEqual([{ label: "show", hint: "Show the personality in use, with its file and full text" }]);
});

test("completes the scope flags that start with what is typed", () => {
  const { sut } = makeSUT();

  const completions = sut.completions("--");

  expect(completions).toEqual([
    { label: "--project", hint: "Save it for this project" },
    { label: "--user", hint: "Save it for you, in every project" },
  ]);
});

test("completes what the fallback offers before the subcommand words and the scope flags", () => {
  const fallback = new SubcommandSpy("", false, [{ label: "terse", hint: "Pragmatic, with replies kept short" }]);
  const show = new SubcommandSpy("show");
  const sut = new PersonalityCommand(
    [show],
    fallback,
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = sut.completions("");

  expect(completions.map(({ label }) => label)).toEqual(["terse", "show", "--project", "--user"]);
});

test("completes what the fallback offers after a scope flag typed first, with no second scope flag", () => {
  const fallback = new SubcommandSpy("", true, [{ label: "terse", hint: "Pragmatic, with replies kept short" }]);
  const sut = new PersonalityCommand(
    [new SubcommandSpy("show")],
    fallback,
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = [sut.completions("--project te"), sut.completions("--project --")];

  expect(completions.map((each) => each.map(({ label }) => label))).toEqual([["terse"], []]);
});

test("completes the scope flags after a subcommand that takes a scope", () => {
  const save = new SubcommandSpy("save", true);
  const sut = new PersonalityCommand(
    [save],
    new SubcommandSpy(""),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = sut.completions("save --p");

  expect(completions).toEqual([{ label: "--project", hint: "Save it for this project" }]);
});

test("completes the scope flags after a first word the fallback takes, when the fallback takes a scope", () => {
  const sut = new PersonalityCommand(
    [new SubcommandSpy("show")],
    new SubcommandSpy("", true),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = sut.completions("terse --");

  expect(completions.map(({ label }) => label)).toEqual(["--project", "--user"]);
});

test("completes no second scope flag", () => {
  const sut = new PersonalityCommand(
    [new SubcommandSpy("save", true)],
    new SubcommandSpy(""),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = sut.completions("save --project --");

  expect(completions).toEqual([]);
});

test("lists the fallback's choice by name last in the usage, with the scope flags when it takes a scope", async () => {
  const fallback = new SubcommandSpy("", true);
  const sut = new PersonalityCommand(
    [new SubcommandSpy("show")],
    fallback,
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  await sut.run("terse");

  expect(fallback.inputs.map(({ usage }) => usage)).toEqual([
    [
      { word: "show", flags: [] },
      { word: undefined, flags: ["--project", "--user"] },
    ],
  ]);
});

test("marks a subcommand that takes a name in the usage", async () => {
  const fallback = new SubcommandSpy("");
  const edit = new SubcommandSpy("edit");
  edit.takesName = true;
  const sut = new PersonalityCommand(
    [edit],
    fallback,
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  await sut.run("terse");

  expect(fallback.inputs.map(({ usage }) => usage[0])).toEqual([{ word: "edit", flags: [], takesName: true }]);
});

test("lists a subcommand's own options in the usage", async () => {
  const fallback = new SubcommandSpy("");
  const evaluate = new SubcommandSpy("eval");
  evaluate.options = ["--limit <n>"];
  const sut = new PersonalityCommand(
    [evaluate],
    fallback,
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  await sut.run("terse");

  expect(fallback.inputs.map(({ usage }) => usage[0])).toEqual([{ word: "eval", flags: ["--limit <n>"] }]);
});

test("completes what the subcommand offers after its word, once", () => {
  const edit = new SubcommandSpy("edit", false, [
    { label: "friendly", hint: "Warm" },
    { label: "terse", hint: "Pragmatic" },
  ]);
  const sut = new PersonalityCommand(
    [edit],
    new SubcommandSpy(""),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = [sut.completions("edit te"), sut.completions("edit terse ")];

  expect(completions).toEqual([[{ label: "terse", hint: "Pragmatic" }], []]);
});

test("completes a subcommand's own options once its name is typed, and not again after them", () => {
  const evaluate = new SubcommandSpy("eval");
  evaluate.takesName = true;
  evaluate.options = ["--limit <n>"];
  const sut = new PersonalityCommand(
    [evaluate],
    new SubcommandSpy(""),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = [sut.completions("eval terse --l"), sut.completions("eval terse --limit 3 ")];

  expect(completions.map((each) => each.map(({ label }) => label))).toEqual([["--limit"], []]);
});

test("hints that a scope flag saves after a name and removes after off", () => {
  const sut = new PersonalityCommand(
    [new SubcommandSpy("off", true)],
    new SubcommandSpy("", true),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );

  const completions = [sut.completions("terse --"), sut.completions("off --")];

  expect(completions).toEqual([
    [
      { label: "--project", hint: "Save it for this project" },
      { label: "--user", hint: "Save it for you, in every project" },
    ],
    [
      { label: "--project", hint: "Remove the personality saved for this project" },
      { label: "--user", hint: "Remove the personality saved for you" },
    ],
  ]);
});

function makeSUT() {
  const summary = new SubcommandSpy("");
  const show = new SubcommandSpy("show");
  const fallback = new SubcommandSpy("<name>");
  const problems = new CommandProblemOutputSpy();
  const sut = new PersonalityCommand([summary, show], fallback, new CommandLine(), new CommandHints(), problems);
  trackForMemoryLeaks(sut, "PersonalityCommand");
  return { sut, summary, show, fallback, problems };
}
