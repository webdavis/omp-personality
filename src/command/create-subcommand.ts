import type { Scope } from "../personality/scope.ts";
import type { CreateOutput } from "../presentation/create-output.ts";
import type { Confirm } from "./confirm.ts";
import type { EditablePersonalities } from "./editable-personalities.ts";
import type { Editor } from "./editor.ts";
import type { PersonalityChooser } from "./personality-chooser.ts";

export class CreateSubcommand {
  constructor(
    private readonly files: EditablePersonalities,
    private readonly editor: Editor,
    private readonly confirm: Confirm,
    private readonly chooser: PersonalityChooser,
    private readonly output: CreateOutput,
  ) {}

  async create(name: string, scope: Scope | undefined): Promise<boolean> {
    const answer = await this.confirm.ask(this.output.question(name));
    if (answer === "no screen") return false;
    if (!answer) {
      this.output.declined(name);
      return true;
    }
    const template = this.output.template();
    const path = await this.files.create(name, scope, template);
    if (path === undefined) return true;
    const closed = await this.editor.open(path);
    const edited = this.files.review(path, template);
    if (edited === "untouched") {
      await this.files.remove(path);
      this.output.notCreated(name);
      return true;
    }
    if (!closed || edited === "invalid") return true;
    if (await this.chooser.choose(name, scope)) this.output.created(name, scope);
    return true;
  }
}
