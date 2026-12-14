export interface FileReads {
  read(path: string): string;
  list(folder: string): string[];
}
