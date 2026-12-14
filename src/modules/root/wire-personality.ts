import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { CommandLine } from "../command/command-line.ts";
import { PersonalityCommand } from "../command/personality-command.ts";
import { ShowSubcommand } from "../command/show-subcommand.ts";
import { SummarySubcommand } from "../command/summary-subcommand.ts";
import { UsageFallback } from "../command/usage-fallback.ts";
import { FilePersonalityListing } from "../files/file-personality-listing.ts";
import { FilePersonalityStore } from "../files/file-personality-store.ts";
import { NodeSelectionFile } from "../files/node-selection-file.ts";
import { OmpContext } from "../omp-context/omp-context.ts";
import { OmpMessageView } from "../omp-ui/omp-message-view.ts";
import { OmpPersonalityCommand } from "../omp-ui/omp-personality-command.ts";
import { OmpPersonalityInjector } from "../omp-ui/omp-personality-injector.ts";
import { OmpSessionEvents } from "../omp-ui/omp-session-events.ts";
import { OncePerSessionMessageView } from "../omp-ui/once-per-session-message-view.ts";
import { CommandHints } from "../presentation/command-hints.ts";
import { CommandProblemPresenter } from "../presentation/command-problem-presenter.ts";
import { ProblemPresenter } from "../presentation/problem-presenter.ts";
import { ShowPresenter } from "../presentation/show-presenter.ts";
import { SummaryPresenter } from "../presentation/summary-presenter.ts";
import { SavedPersonalityScope } from "../saved-scope/saved-personality-scope.ts";
import { ScopedPersonalitySelector } from "../selection/scoped-personality-selector.ts";
import type { PersonalityPorts } from "./personality-ports.ts";

export function wirePersonality(
  omp: Pick<ExtensionAPI, "on" | "registerCommand">,
  { folders, parser, shippedFolder }: PersonalityPorts,
): void {
  const context = new OmpContext();
  new OmpSessionEvents(context).register(omp);
  const currentFolder = () => context.current().cwd;
  const messages = new OmpMessageView(context);
  const problems = new ProblemPresenter(new OncePerSessionMessageView(messages));
  const store = new FilePersonalityStore(currentFolder, folders, shippedFolder, parser, problems);
  const listing = new FilePersonalityListing(currentFolder, folders, shippedFolder, parser, problems);
  const userScope = new SavedPersonalityScope(new NodeSelectionFile(folders.user(), problems));
  const selector = new ScopedPersonalitySelector(userScope, store);
  new OmpPersonalityInjector(context, selector, problems).register(omp);
  const subcommands = [
    new SummarySubcommand(selector, listing, new SummaryPresenter(messages)),
    new ShowSubcommand(selector, new ShowPresenter(messages)),
  ];
  const fallback = new UsageFallback(listing, new CommandProblemPresenter(messages));
  const hints = new CommandHints();
  const command = new PersonalityCommand(
    subcommands,
    fallback,
    new CommandLine(),
    hints,
    new CommandProblemPresenter(messages),
  );
  new OmpPersonalityCommand(context, command, hints).register(omp);
}
