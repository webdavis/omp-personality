import type { Problem } from "../notices/notice.ts";

export type Opened = { opened: true } | { problem: Problem };

export interface Editor {
  open(path: string): Promise<Opened>;
}
