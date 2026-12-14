export interface FileWrites {
  makeFolder(path: string): Promise<void>;
  write(path: string, text: string): Promise<void>;
}
