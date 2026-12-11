import type { ExtensionAPI, ExtensionContext, ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { getEditorCommand, openEditorOnPath } from "@oh-my-pi/pi-coding-agent/utils/external-editor";
import type { CatalogLoader } from "../catalog/catalog-loader.ts";
import { CHOICE_ENTRY } from "../choice/choice.ts";
import { argumentCompletionsOf } from "../command/argument-completions.ts";
import { OmpEditor } from "../command/omp-editor.ts";
import { OmpPicker } from "../command/omp-picker.ts";
import { PersonalityCommand } from "../command/personality-command.ts";
import { OmpNotices } from "../notices/omp-notices.ts";
import { OncePerSessionNotices } from "../notices/once-per-session-notices.ts";
import { finalReplyOf } from "../reply-length/omp-final-reply.ts";
import { PersonalitySession } from "../session/personality-session.ts";
import type { SessionSettings } from "../session/session-settings.ts";
import { OmpStatusSurface } from "../status/omp-status-surface.ts";
import type { Room } from "../status/room.ts";
import { StatusLine } from "../status/status-line.ts";
import { agentStartOf, forMainAgent } from "../turn/turn.ts";

type Omp = Pick<ExtensionAPI, "on" | "registerCommand" | "appendEntry">;
type ExternalEditor = { getEditorCommand: typeof getEditorCommand; openEditorOnPath: typeof openEditorOnPath };
type Screen = Pick<ExtensionUIContext, "notify" | "setStatus" | "select" | "custom"> & {
  theme: Pick<ExtensionTheme, "fg" | "fgSgr">;
};

export interface Ports {
  catalog: CatalogLoader;
  settings: SessionSettings;
  statusLineRoom: Room;
  externalEditor: ExternalEditor;
  noScreen: Screen;
}

export function personalityWith(
  omp: Omp,
  { catalog, settings, statusLineRoom, externalEditor, noScreen }: Ports,
): void {
  let screen = noScreen;
  const currentScreen = () => screen;
  const notices = new OmpNotices(currentScreen);
  const warnings = new OncePerSessionNotices(notices);
  const status = new StatusLine(new OmpStatusSurface(currentScreen), statusLineRoom, warnings);
  const log = { record: (choice: unknown) => omp.appendEntry(CHOICE_ENTRY, choice) };
  const session = new PersonalitySession(catalog, log, settings, warnings, status);
  const editor = new OmpEditor(currentScreen, externalEditor.getEditorCommand, externalEditor.openEditorOnPath);
  const command = new PersonalityCommand(session, notices, new OmpPicker(currentScreen), editor);
  const start = forMainAgent(async (_event: unknown, ctx: ExtensionContext) => {
    screen = ctx.ui;
    warnings.startSession(ctx.sessionManager.getSessionId());
    await session.start(ctx.cwd, ctx.sessionManager.getBranch(), modelIdOf(ctx));
  });
  omp.on("session_start", start);
  omp.on("session_switch", start);
  omp.on("session_branch", start);
  omp.on("session_tree", start);
  omp.on(
    "before_agent_start",
    forMainAgent(({ systemPrompt }, ctx) => {
      session.useModel(modelIdOf(ctx));
      return agentStartOf(session.systemPromptFor(systemPrompt), session.reminder());
    }),
  );
  omp.on(
    "agent_end",
    forMainAgent(({ messages, willContinue }) => {
      const reply = finalReplyOf(messages);
      if (!willContinue && reply !== undefined) session.replied(reply);
    }),
  );
  omp.registerCommand("personality", {
    description: "Swap omp's personality for this session: /personality <name>, off, on, show or edit <name>",
    getArgumentCompletions: (prefix) => argumentCompletionsOf(prefix, session.all()),
    handler: (args, ctx) => {
      screen = ctx.ui;
      session.useModel(modelIdOf(ctx));
      return command.run(args);
    },
  });
}

function modelIdOf({ model }: Pick<ExtensionContext, "model">): string | undefined {
  return model && `${model.provider}/${model.id}`;
}
