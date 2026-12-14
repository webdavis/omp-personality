export interface SelectionFile {
  read(): Promise<string | undefined>;
  write(name: string): Promise<boolean>;
}
