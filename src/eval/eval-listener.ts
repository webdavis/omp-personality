export interface EvalListener {
  starting(name: string, model: string, calls: number): void;
}
