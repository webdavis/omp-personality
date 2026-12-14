import type { Change } from "../personality/change.ts";

export interface SelectionFile {
  read(): Promise<string | undefined>;
  write(name: string): Promise<boolean>;
  remove(): Promise<Change>;
}
