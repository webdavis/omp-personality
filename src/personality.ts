import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import { join } from "node:path";
import type { CatalogLoader } from "./catalog/catalog-loader.ts";
import { NodePersonalityFiles } from "./catalog/node-personality-files.ts";
import { ompFrontmatterWith } from "./catalog/omp-frontmatter.ts";
import { personalityFoldersWith } from "./catalog/omp-personality-folders.ts";
import { PersonalityCatalog } from "./catalog/personality-catalog.ts";
import { PersonalityCommand } from "./command/personality-command.ts";
import { OmpNotices } from "./notices/omp-notices.ts";
import { PersonalitySession } from "./session/personality-session.ts";
import { CHOICE_ENTRY } from "./choice/session-entries.ts";

type Omp = Pick<ExtensionAPI, "on" | "registerCommand" | "appendEntry">;

export function personalityWith(omp: Omp, catalog: CatalogLoader): void {
  const session = new PersonalitySession(catalog, { record: (choice) => omp.appendEntry(CHOICE_ENTRY, choice) });
  omp.on("session_start", async (_event, ctx) => {
    if (isMain(ctx)) await session.start(ctx.cwd);
  });
  omp.on("before_agent_start", ({ systemPrompt }, ctx) => {
    const replaced = isMain(ctx) ? session.systemPromptFor(systemPrompt) : undefined;
    return replaced && { systemPrompt: replaced };
  });
  omp.registerCommand("personality", {
    description: "Swap omp's personality for this session: /personality <name>, off or on",
    handler: (args, ctx) => new PersonalityCommand(session, new OmpNotices(() => ctx.ui)).run(args),
  });
}

function isMain(ctx: Pick<ExtensionContext, "agent">): boolean {
  return ctx.agent.kind === "main";
}

export default async function personality(omp: ExtensionAPI): Promise<void> {
  const { parseFrontmatter } = await import("@oh-my-pi/pi-utils");
  const { getConfigDirs } = await import("@oh-my-pi/pi-coding-agent/config");
  personalityWith(
    omp,
    new PersonalityCatalog(
      new NodePersonalityFiles(),
      ompFrontmatterWith(parseFrontmatter),
      personalityFoldersWith(getConfigDirs, join(import.meta.dir, "..", "personalities")),
    ),
  );
}
