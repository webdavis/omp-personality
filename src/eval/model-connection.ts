import type { Personality } from "../personality/personality.ts";

export interface ModelConnection {
  readonly model: string;
  readonly judge: string;
  ask(systemPrompt: string, message: string): Promise<string>;
  askAs(personality: Personality, message: string): Promise<string>;
  cancelled(): boolean;
  close(): void;
}
