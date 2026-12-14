import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { ChooseSubcommand } from "../command/choose-subcommand.ts";
import { CommandLine } from "../command/command-line.ts";
import { CreateSubcommand } from "../command/create-subcommand.ts";
import { EvalSubcommand } from "../command/eval-subcommand.ts";
import { EditSubcommand } from "../command/edit-subcommand.ts";
import { OffSubcommand } from "../command/off-subcommand.ts";
import { OnSubcommand } from "../command/on-subcommand.ts";
import { PersonalityCommand } from "../command/personality-command.ts";
import { ShowSubcommand } from "../command/show-subcommand.ts";
import { PickSubcommand } from "../command/pick-subcommand.ts";
import { SummarySubcommand } from "../command/summary-subcommand.ts";
import { PersonalityEval } from "../eval/personality-eval.ts";
import { FileTestPrompts } from "../files/file-test-prompts.ts";
import { FilePersonalityListing } from "../files/file-personality-listing.ts";
import { FilePersonalityStore } from "../files/file-personality-store.ts";
import { FileEditablePersonalities } from "../files/file-editable-personalities.ts";
import { FileModelLists } from "../files/file-model-lists.ts";
import { NodeSelectionFile } from "../files/node-selection-file.ts";
import { ModelPersonalityScope } from "../model-scope/model-personality-scope.ts";
import { OmpContext } from "../omp-context/omp-context.ts";
import { OmpCurrentModel } from "../omp-session/omp-current-model.ts";
import { OmpSessionHistory } from "../omp-session/omp-session-history.ts";
import { OmpConfirm } from "../omp-ui/omp-confirm.ts";
import { OmpDocumentView } from "../omp-ui/omp-document-view.ts";
import { OmpEditor } from "../omp-ui/omp-editor.ts";
import { OmpModelCall } from "../omp-ui/omp-model-call.ts";
import { OmpListPicker } from "../omp-ui/omp-list-picker.ts";
import { OmpMessageView } from "../omp-ui/omp-message-view.ts";
import { OmpPersonalityCommand } from "../omp-ui/omp-personality-command.ts";
import { OmpPersonalityInjector } from "../omp-ui/omp-personality-injector.ts";
import { MicrotaskAfterPaint } from "../omp-ui/microtask-after-paint.ts";
import { OmpDisplaySettings } from "../omp-ui/omp-display-settings.ts";
import { OmpReplyCounter } from "../omp-ui/omp-reply-counter.ts";
import { OmpStatusLineRoom } from "../omp-ui/omp-status-line-room.ts";
import { OmpStatusRefresher } from "../omp-ui/omp-status-refresher.ts";
import { OmpStatusView } from "../omp-ui/omp-status-view.ts";
import { OmpSessionEvents } from "../omp-ui/omp-session-events.ts";
import { OncePerSessionMessageView } from "../omp-ui/once-per-session-message-view.ts";
import type { Scope } from "../personality/scope.ts";
import { ChoosePresenter } from "../presentation/choose-presenter.ts";
import { CommandHints } from "../presentation/command-hints.ts";
import { CommandProblemPresenter } from "../presentation/command-problem-presenter.ts";
import { CreatePresenter } from "../presentation/create-presenter.ts";
import { EvalPresenter } from "../presentation/eval-presenter.ts";
import { EditPresenter } from "../presentation/edit-presenter.ts";
import { OffPresenter } from "../presentation/off-presenter.ts";
import { OnPresenter } from "../presentation/on-presenter.ts";
import { PickerRowsPresenter } from "../presentation/picker-rows-presenter.ts";
import { ProblemPresenter } from "../presentation/problem-presenter.ts";
import { StatusPresenter } from "../presentation/status-presenter.ts";
import { ReplyLengthMeter } from "../reply-length/reply-length-meter.ts";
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
  omp: Pick<ExtensionAPI, "on" | "registerCommand" | "appendEntry" | "sendMessage">,
  {
    folders,
    parser,
    shippedFolder,
    reads,
    writes,
    painters,
    pluginSettings,
    userPluginSettings,
    externalEditor,
    ai,
    evalPrompts,
  }: PersonalityPorts,
): void {
  const context = new OmpContext();
  const currentFolder = () => context.current().cwd;
  const messages = new OmpMessageView(context);
  const warnings = new OncePerSessionMessageView(messages);
  const problems = new ProblemPresenter(warnings);
  const store = new FilePersonalityStore(currentFolder, folders, shippedFolder, parser, reads, problems);
  const listing = new FilePersonalityListing(currentFolder, folders, shippedFolder, parser, reads, problems);
  const projectScope = new SavedPersonalityScope(
    new NodeSelectionFile(currentFolder, folders, "project", reads, writes, problems),
  );
  const userScope = new SavedPersonalityScope(
    new NodeSelectionFile(currentFolder, folders, "user", reads, writes, problems),
  );
  const sessionScope = new SessionPersonalityScope(new OmpSessionHistory(context, omp));
  const model = new OmpCurrentModel(context);
  const modelScope = (scope: Scope) =>
    new ModelPersonalityScope(new FileModelLists(currentFolder, folders, scope, reads, parser, problems), model);
  const scopes = [sessionScope, modelScope("project"), projectScope, modelScope("user"), userScope].map(
    (scope) => new FoundPersonalityScope(scope, store),
  );
  const selector = new ScopedPersonalitySelector(new CompositePersonalityScope(scopes), store);
  new OmpPersonalityInjector(context, selector, problems).register(omp);
  const meter = new ReplyLengthMeter();
  const statusView = new OmpStatusView(context, new OmpStatusLineRoom(painters, new MicrotaskAfterPaint()), problems);
  statusView.register(omp);
  const displaySettings = new OmpDisplaySettings(context, pluginSettings);
  const status = new OmpStatusRefresher(selector, meter, displaySettings, new StatusPresenter(statusView));
  new OmpSessionEvents(context, [warnings, meter], status).register(omp);
  new OmpReplyCounter(context, meter, status).register(omp);
  const setter = new PersonalitySetter(store, selector, sessionScope, projectScope, userScope);
  const editable = new FileEditablePersonalities(currentFolder, folders, reads, writes, parser, problems);
  const editor = new OmpEditor(context, externalEditor, problems);
  const creator = new CreateSubcommand(
    editable,
    editor,
    new OmpConfirm(context),
    setter,
    new CreatePresenter(messages),
  );
  const hints = new CommandHints();
  const fallback = new ChooseSubcommand(setter, listing, new ChoosePresenter(messages), creator, hints);
  const commandProblems = new CommandProblemPresenter(messages);
  const off = new OffSubcommand(setter, new OffPresenter(messages), commandProblems);
  const summary = new SummarySubcommand(selector, listing, new SummaryPresenter(messages));
  const picker = new OmpListPicker(context);
  const subcommands = [
    new PickSubcommand(selector, listing, new PickerRowsPresenter(), picker, fallback, off, summary),
    new ShowSubcommand(selector, new ShowPresenter(messages, new OmpDocumentView(omp))),
    off,
    new OnSubcommand(setter, new OnPresenter(messages), commandProblems),
    new EditSubcommand(listing, editable, editor, new EditPresenter(messages), hints),
    new EvalSubcommand(
      listing,
      new PersonalityEval(
        store,
        new OmpModelCall(context, ai, userPluginSettings),
        new FileTestPrompts(evalPrompts, reads, problems),
      ),
      new EvalPresenter(messages, new OmpDocumentView(omp)),
      hints,
    ),
  ];
  const command = new PersonalityCommand(subcommands, fallback, new CommandLine(), hints, commandProblems);
  new OmpPersonalityCommand(context, command, hints, status).register(omp);
}
