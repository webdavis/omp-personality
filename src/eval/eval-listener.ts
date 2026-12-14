export interface EvalListener {
  starting(name: string, model: string, judge: string, prompts: number): void;
}
