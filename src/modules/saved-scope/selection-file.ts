export interface SelectionFile {
  read(): Promise<string | undefined>;
}
