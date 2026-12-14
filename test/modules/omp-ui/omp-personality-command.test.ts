import { expect, test } from "bun:test";
import { CommandLine } from "../../../src/modules/command/command-line.ts";
import { PersonalityCommand } from "../../../src/modules/command/personality-command.ts";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpPersonalityCommand } from "../../../src/modules/omp-ui/omp-personality-command.ts";
import { CommandHints } from "../../../src/modules/presentation/command-hints.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { CommandProblemOutputSpy } from "../helpers/command-problem-output-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { StatusRefreshSpy } from "../helpers/status-refresh-spy.ts";
import { SubcommandSpy } from "../helpers/subcommand-spy.ts";

test("runs /personality with the words typed after it", async () => {
  const { omp, show } = makeSUT();

  await omp.runCommand("personality", "show terse");

  expect(show.inputs.map(({ words }) => words)).toEqual([["terse"]]);
});

test("hands over omp's context of the /personality run", async () => {
  const { omp, context } = makeSUT();
  omp.cwd = "/elsewhere";

  await omp.runCommand("personality", "show");

  expect(context.current().cwd).toBe("/elsewhere");
});

test("completes /personality with each completion's hint as omp's description", () => {
  const { omp } = makeSUT();

  const completions = omp.completionsFor("personality", "sh");

  expect(completions).toEqual([{ value: "show ", label: "show", description: "Show the personality in use" }]);
});

test("keeps the text before the completed word in what omp puts on the line", () => {
  const { omp } = makeSUT();

  const completions = omp.completionsFor("personality", "save --p");

  expect(completions).toEqual([
    { value: "save --project ", label: "--project", description: "This project's personality" },
  ]);
});

test("refreshes the status chip after /personality runs", async () => {
  const { omp, status } = makeSUT();

  await omp.runCommand("personality", "show");

  expect(status.refreshes).toBe(1);
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  const show = new SubcommandSpy("show");
  const command = new PersonalityCommand(
    [show, new SubcommandSpy("save", true)],
    new SubcommandSpy(""),
    new CommandLine(),
    new CommandHints(),
    new CommandProblemOutputSpy(),
  );
  const status = new StatusRefreshSpy();
  const sut = new OmpPersonalityCommand(context, command, new CommandHints(), status);
  sut.register(omp as never);
  trackForMemoryLeaks(sut, "OmpPersonalityCommand");
  return { omp, context, show, status };
}
