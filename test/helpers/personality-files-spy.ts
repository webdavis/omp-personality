import type { PersonalityFile } from "../../src/catalog/personality.ts";
import type { PersonalityFiles, PersonalityFolder } from "../../src/catalog/personality-files.ts";
import type { Problem } from "../../src/notices/notice.ts";

export class PersonalityFilesSpy implements PersonalityFiles {
  readonly messages: (readonly PersonalityFolder[] | { copy: [string, string] })[] = [];
  files: PersonalityFile[] = [];
  problems: Problem[] = [];

  async read(folders: readonly PersonalityFolder[]): Promise<{ files: PersonalityFile[]; problems: Problem[] }> {
    this.messages.push(folders);
    return { files: this.files, problems: this.problems };
  }

  async copy(path: string, folder: string): Promise<string> {
    this.messages.push({ copy: [path, folder] });
    return `${folder}/${path.slice(path.lastIndexOf("/") + 1)}`;
  }
}
