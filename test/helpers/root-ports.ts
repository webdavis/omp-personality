import type { FileReads } from "../../src/files/file-reads.ts";
import type { FileWrites } from "../../src/files/file-writes.ts";
import type { PersonalityPorts } from "../../src/root/personality-ports.ts";
import { ExternalEditorStub } from "./external-editor-stub.ts";
import { FrontmatterParserStub } from "./frontmatter-parser-stub.ts";
import { ModelCompleterSpy } from "./model-completer-spy.ts";
import { PersonalityFoldersStub } from "./personality-folders-stub.ts";
import { PluginSettingsLoaderStub } from "./plugin-settings-loader-stub.ts";
import { UserPluginSettingsStub } from "./user-plugin-settings-stub.ts";
import { StatusLinePaintersFake } from "./status-line-painters-fake.ts";

export function rootPorts({
  user,
  shipped,
  files,
  ...ports
}: { user: string; shipped: string; files: FileReads & FileWrites } & Partial<PersonalityPorts>): PersonalityPorts {
  return {
    folders: new PersonalityFoldersStub(user),
    parser: new FrontmatterParserStub(),
    shippedFolder: shipped,
    reads: files,
    writes: files,
    painters: new StatusLinePaintersFake(),
    pluginSettings: new PluginSettingsLoaderStub(),
    userPluginSettings: new UserPluginSettingsStub(),
    externalEditor: new ExternalEditorStub(),
    ai: new ModelCompleterSpy(),
    evalPrompts: "/package/evals/prompts.json",
    ...ports,
  };
}
