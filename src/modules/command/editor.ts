export interface Editor {
  open(path: string): Promise<boolean>;
}
