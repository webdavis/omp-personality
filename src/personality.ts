import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { join } from "node:path";
import { NodePersonalityFiles } from "./catalog/node-personality-files.ts";
import { ompFrontmatterWith } from "./catalog/omp-frontmatter.ts";
import { personalityFoldersWith } from "./catalog/omp-personality-folders.ts";
import { PersonalityCatalog } from "./catalog/personality-catalog.ts";
import { personalityWith } from "./hooks/omp-hooks.ts";
import { NodeProjectSettings } from "./settings/node-project-settings.ts";
import { OmpPluginSettings } from "./settings/omp-plugin-settings.ts";
import { Settings } from "./settings/settings.ts";
import { OmpStatusLineRoom } from "./status/omp-status-line-room.ts";

export default async function personality(omp: ExtensionAPI): Promise<void> {
  const { parseFrontmatter } = await import("@oh-my-pi/pi-utils");
  const { getConfigDirs } = await import("@oh-my-pi/pi-coding-agent/config");
  const { getPluginSettings } = await import("@oh-my-pi/pi-coding-agent/extensibility/plugins/loader");
  const { PluginManager } = await import("@oh-my-pi/pi-coding-agent/extensibility/plugins/manager");
  const { createNoOpUIContext } = await import("@oh-my-pi/pi-coding-agent/extensibility/extensions/noop-ui-context");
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
    noScreen: createNoOpUIContext(() => false),
  });
}
