import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { FilePersonalityStore } from "../files/file-personality-store.ts";
import { NodeSelectionFile } from "../files/node-selection-file.ts";
import { OmpContext } from "../omp-context/omp-context.ts";
import { OmpMessageView } from "../omp-ui/omp-message-view.ts";
import { OmpPersonalityInjector } from "../omp-ui/omp-personality-injector.ts";
import { OncePerSessionMessageView } from "../omp-ui/once-per-session-message-view.ts";
import { ProblemPresenter } from "../presentation/problem-presenter.ts";
import { SavedPersonalityScope } from "../saved-scope/saved-personality-scope.ts";
import { ScopedPersonalitySelector } from "../selection/scoped-personality-selector.ts";
import type { PersonalityPorts } from "./personality-ports.ts";

export function wirePersonality(
  omp: Pick<ExtensionAPI, "on">,
  { folders, parser, shippedFolder }: PersonalityPorts,
): void {
  const context = new OmpContext();
  const problems = new ProblemPresenter(new OncePerSessionMessageView(new OmpMessageView(context)));
  const store = new FilePersonalityStore(() => context.current().cwd, folders, shippedFolder, parser, problems);
  const userScope = new SavedPersonalityScope(new NodeSelectionFile(folders.user(), problems));
  new OmpPersonalityInjector(context, new ScopedPersonalitySelector(userScope, store), problems).register(omp);
}
