import type { FileReads } from "../files/file-reads.ts";
import type { FileWrites } from "../files/file-writes.ts";
import type { FrontmatterParser } from "../files/frontmatter-parser.ts";
import type { PersonalityFolders } from "../files/personality-folders.ts";
import type { ExternalEditor } from "../omp-ui/external-editor.ts";
import type { ModelCompleter } from "../omp-ui/model-completer.ts";
import type { PainterRegistry } from "../omp-ui/painter-registry.ts";
import type { PluginSettingsLoader } from "../omp-ui/plugin-settings-loader.ts";

export interface PersonalityPorts {
  folders: PersonalityFolders;
  parser: FrontmatterParser;
  shippedFolder: string;
  reads: FileReads;
  writes: FileWrites;
  painters: PainterRegistry;
  pluginSettings: PluginSettingsLoader;
  externalEditor: ExternalEditor;
  ai: ModelCompleter;
  evalPrompts: string;
}
