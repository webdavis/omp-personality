import type { LoadedCatalog } from "./personality-catalog.ts";

export interface CatalogLoader {
  load(cwd: string): Promise<LoadedCatalog>;
}
