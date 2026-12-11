import type { Personality } from "./personality.ts";
import type { LoadedCatalog } from "./personality-catalog.ts";

export interface CatalogLoader {
  load(cwd: string): Promise<LoadedCatalog>;
  editablePathOf(cwd: string, personality: Personality): Promise<string>;
}
