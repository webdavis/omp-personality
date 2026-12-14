export interface AfterPaint {
  run(task: () => void): void;
}
