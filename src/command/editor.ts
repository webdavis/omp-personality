export type Opened = { opened: true } | { problem: string };

export interface Editor {
  open(path: string): Promise<Opened>;
}
