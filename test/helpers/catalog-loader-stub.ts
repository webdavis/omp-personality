import type { CatalogLoader } from "../../src/catalog/catalog-loader.ts";
import type { Personality } from "../../src/catalog/personality.ts";
import type { LoadedCatalog } from "../../src/catalog/personality-catalog.ts";
import { aPersonality } from "./personalities.ts";

export class CatalogLoaderStub implements CatalogLoader {
  readonly messages: (string | { editablePathOf: [string, string] })[] = [];
  catalog: LoadedCatalog = { personalities: [aPersonality("friendly"), aPersonality("terse")], problems: [] };

  async load(cwd: string): Promise<LoadedCatalog> {
    this.messages.push(cwd);
    return this.catalog;
  }

  async editablePathOf(cwd: string, personality: Personality): Promise<string> {
    this.messages.push({ editablePathOf: [cwd, personality.name] });
    return `/user/${personality.name}.md`;
  }
}
