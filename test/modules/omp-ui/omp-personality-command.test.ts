import { expect, test } from "bun:test";
import { CommandLine } from "../../../src/modules/command/command-line.ts";
import { PersonalityCommand } from "../../../src/modules/command/personality-command.ts";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpPersonalityCommand } from "../../../src/modules/omp-ui/omp-personality-command.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { CommandProblemOutputSpy } from "../helpers/command-problem-output-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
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

test("describes /personality in omp's list of commands", () => {
  const { omp } = makeSUT();

  const description = omp.descriptionOf("personality");

  expect(description).toBe("Show the personality in use, or sum up every personality");
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  const show = new SubcommandSpy("show", "Show the personality in use");
  const command = new PersonalityCommand(
    [show],
    new SubcommandSpy(""),
    new CommandLine(),
    new CommandProblemOutputSpy(),
  );
  const sut = new OmpPersonalityCommand(context, command);
  sut.register(omp as never);
  trackForMemoryLeaks(sut, "OmpPersonalityCommand");
  return { omp, context, show };
}
