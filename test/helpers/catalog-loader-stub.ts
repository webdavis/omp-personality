import type { CatalogLoader } from "../../src/catalog/catalog-loader.ts";
import type { LoadedCatalog } from "../../src/catalog/personality-catalog.ts";
import { aPersonality } from "./personalities.ts";

export class CatalogLoaderStub implements CatalogLoader {
  readonly messages: string[] = [];
  catalog: LoadedCatalog = { personalities: [aPersonality("friendly"), aPersonality("terse")], problems: [] };

  async load(cwd: string): Promise<LoadedCatalog> {
    this.messages.push(cwd);
    return this.catalog;
  }
}
