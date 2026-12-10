import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import type { getEditorCommand, openEditorOnPath } from "@oh-my-pi/pi-coding-agent/utils/external-editor";
import { join } from "node:path";
import type { CatalogLoader } from "./catalog/catalog-loader.ts";
import { NodePersonalityFiles } from "./catalog/node-personality-files.ts";
import { ompFrontmatterWith } from "./catalog/omp-frontmatter.ts";
import { personalityFoldersWith } from "./catalog/omp-personality-folders.ts";
import { PersonalityCatalog } from "./catalog/personality-catalog.ts";
import { CHOICE_ENTRY } from "./choice/session-entries.ts";
import { argumentCompletionsOf } from "./command/argument-completions.ts";
import { OmpEditor } from "./command/omp-editor.ts";
import { OmpPicker } from "./command/omp-picker.ts";
import { PersonalityCommand } from "./command/personality-command.ts";
import { OmpNotices } from "./notices/omp-notices.ts";
import { OncePerSessionNotices } from "./notices/once-per-session-notices.ts";
import { finalReplyOf } from "./reply-length/omp-final-reply.ts";
import { PersonalitySession } from "./session/personality-session.ts";
import type { SessionSettings } from "./session/session-settings.ts";
import { NodeProjectSettings } from "./settings/node-project-settings.ts";
import { OmpPluginSettings } from "./settings/omp-plugin-settings.ts";
import { Settings } from "./settings/settings.ts";
import { OmpStatusLineRoom } from "./status/omp-status-line-room.ts";
import { OmpStatusSurface } from "./status/omp-status-surface.ts";
import type { Room } from "./status/room.ts";
import { StatusChip } from "./status/status-chip.ts";

type Omp = Pick<ExtensionAPI, "on" | "registerCommand" | "appendEntry">;
type ExternalEditor = { getEditorCommand: typeof getEditorCommand; openEditorOnPath: typeof openEditorOnPath };

export interface Ports {
  catalog: CatalogLoader;
  settings: SessionSettings;
  statusLineRoom: Room;
  externalEditor: ExternalEditor;
}

export function personalityWith(omp: Omp, { catalog, settings, statusLineRoom, externalEditor }: Ports): void {
  let current: Pick<ExtensionContext, "ui"> | undefined;
  const notices = new OmpNotices(() => current!.ui);
  const log = { record: (choice: unknown) => omp.appendEntry(CHOICE_ENTRY, choice) };
  const warnings = new OncePerSessionNotices(notices);
  const status = new StatusChip(new OmpStatusSurface(() => current!.ui), statusLineRoom, warnings);
  const session = new PersonalitySession(catalog, log, settings, warnings, status);
  const start = async (_event: unknown, ctx: ExtensionContext) => {
    if (!isMain(ctx)) return;
    current = ctx;
    warnings.startSession(ctx.sessionManager.getSessionId());
    await session.start(ctx.cwd, ctx.sessionManager.getBranch(), modelIdOf(ctx));
  };
  omp.on("session_start", start);
  omp.on("session_switch", start);
  omp.on("session_branch", start);
  omp.on("session_tree", start);
  omp.on("before_agent_start", ({ systemPrompt }, ctx) => {
    if (!isMain(ctx)) return;
    session.useModel(modelIdOf(ctx));
    const replaced = session.systemPromptFor(systemPrompt);
    const reminder = session.reminder();
    if (!replaced && !reminder) return;
    return {
      systemPrompt: replaced,
      message: reminder ? { customType: "omp-personality-reminder", content: reminder, display: false } : undefined,
    };
  });
  omp.on("agent_end", ({ messages, willContinue }, ctx) => {
    const reply = finalReplyOf(messages);
    if (!isMain(ctx) || willContinue || reply === undefined) return;
    session.replied(reply);
  });
  omp.registerCommand("personality", {
    description: "Swap omp's personality for this session: /personality <name>, off, on, show or edit <name>",
    getArgumentCompletions: (prefix) => argumentCompletionsOf(prefix, session.all()),
    handler: (args, ctx) => {
      current = ctx;
      session.useModel(modelIdOf(ctx));
      const editor = new OmpEditor(() => ctx.ui, externalEditor.getEditorCommand, externalEditor.openEditorOnPath);
      return new PersonalityCommand(session, notices, new OmpPicker(() => ctx.ui), editor).run(args);
    },
  });
}

function modelIdOf({ model }: Pick<ExtensionContext, "model">): string | undefined {
  return model && `${model.provider}/${model.id}`;
}

function isMain(ctx: Pick<ExtensionContext, "agent">): boolean {
  return ctx.agent.kind === "main";
}

export default async function personality(omp: ExtensionAPI): Promise<void> {
  const { parseFrontmatter } = await import("@oh-my-pi/pi-utils");
  const { getConfigDirs } = await import("@oh-my-pi/pi-coding-agent/config");
  const { getPluginSettings } = await import("@oh-my-pi/pi-coding-agent/extensibility/plugins/loader");
  const { PluginManager } = await import("@oh-my-pi/pi-coding-agent/extensibility/plugins/manager");
  const painters = await import("@oh-my-pi/pi-tui/term/paint");
  const externalEditor = await import("@oh-my-pi/pi-coding-agent/utils/external-editor");
  personalityWith(omp, {
    catalog: new PersonalityCatalog(
      new NodePersonalityFiles(),
      ompFrontmatterWith(parseFrontmatter),
      personalityFoldersWith(getConfigDirs, join(import.meta.dir, "..", "personalities")),
    ),
    settings: new Settings(
      new OmpPluginSettings(getPluginSettings, (cwd) => new PluginManager(cwd)),
      new NodeProjectSettings(),
    ),
    statusLineRoom: new OmpStatusLineRoom(painters),
    externalEditor,
  });
}
