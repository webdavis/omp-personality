import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { ChooseSubcommand } from "../command/choose-subcommand.ts";
import { CommandLine } from "../command/command-line.ts";
import { PersonalityCommand } from "../command/personality-command.ts";
import { ShowSubcommand } from "../command/show-subcommand.ts";
import { SummarySubcommand } from "../command/summary-subcommand.ts";
import { FilePersonalityListing } from "../files/file-personality-listing.ts";
import { FilePersonalityStore } from "../files/file-personality-store.ts";
import { NodeFileReads } from "../files/node-file-reads.ts";
import { NodeFileWrites } from "../files/node-file-writes.ts";
import { NodeSelectionFile } from "../files/node-selection-file.ts";
import { OmpContext } from "../omp-context/omp-context.ts";
import { OmpSessionHistory } from "../omp-session/omp-session-history.ts";
import { OmpMessageView } from "../omp-ui/omp-message-view.ts";
import { OmpPersonalityCommand } from "../omp-ui/omp-personality-command.ts";
import { OmpPersonalityInjector } from "../omp-ui/omp-personality-injector.ts";
import { OmpSessionEvents } from "../omp-ui/omp-session-events.ts";
import { OncePerSessionMessageView } from "../omp-ui/once-per-session-message-view.ts";
import { ChoosePresenter } from "../presentation/choose-presenter.ts";
import { CommandHints } from "../presentation/command-hints.ts";
import { CommandProblemPresenter } from "../presentation/command-problem-presenter.ts";
import { ProblemPresenter } from "../presentation/problem-presenter.ts";
import { ShowPresenter } from "../presentation/show-presenter.ts";
import { SummaryPresenter } from "../presentation/summary-presenter.ts";
import { SavedPersonalityScope } from "../saved-scope/saved-personality-scope.ts";
import { SessionPersonalityScope } from "../session-scope/session-personality-scope.ts";
import { CompositePersonalityScope } from "../selection/composite-personality-scope.ts";
import { FoundPersonalityScope } from "../selection/found-personality-scope.ts";
import { PersonalitySetter } from "../setting/personality-setter.ts";
import { ScopedPersonalitySelector } from "../selection/scoped-personality-selector.ts";
import type { PersonalityPorts } from "./personality-ports.ts";

export function wirePersonality(
  omp: Pick<ExtensionAPI, "on" | "registerCommand" | "appendEntry">,
  { folders, parser, shippedFolder }: PersonalityPorts,
): void {
  const context = new OmpContext();
  new OmpSessionEvents(context).register(omp);
  const currentFolder = () => context.current().cwd;
  const messages = new OmpMessageView(context);
  const problems = new ProblemPresenter(new OncePerSessionMessageView(messages));
  const reads = new NodeFileReads();
  const store = new FilePersonalityStore(currentFolder, folders, shippedFolder, parser, reads, problems);
  const listing = new FilePersonalityListing(currentFolder, folders, shippedFolder, parser, reads, problems);
  const writes = new NodeFileWrites();
  const projectScope = new SavedPersonalityScope(
    new NodeSelectionFile(currentFolder, folders, "project", reads, writes, problems),
  );
  const userScope = new SavedPersonalityScope(
    new NodeSelectionFile(currentFolder, folders, "user", reads, writes, problems),
  );
  const sessionScope = new SessionPersonalityScope(new OmpSessionHistory(context, omp));
  const scopes = [sessionScope, userScope].map((scope) => new FoundPersonalityScope(scope, store));
  const selector = new ScopedPersonalitySelector(new CompositePersonalityScope(scopes), store);
  new OmpPersonalityInjector(context, selector, problems).register(omp);
  const subcommands = [
    new SummarySubcommand(selector, listing, new SummaryPresenter(messages)),
    new ShowSubcommand(selector, new ShowPresenter(messages)),
  ];
  const commandProblems = new CommandProblemPresenter(messages);
  const fallback = new ChooseSubcommand(
    new PersonalitySetter(store, selector, sessionScope, projectScope, userScope),
    listing,
    new ChoosePresenter(messages),
  );
  const hints = new CommandHints();
  const command = new PersonalityCommand(subcommands, fallback, new CommandLine(), hints, commandProblems);
  new OmpPersonalityCommand(context, command, hints).register(omp);
}
