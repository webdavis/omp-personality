type Scope = "user" | "project";

export type Expected = "personality" | "colour" | "boolean" | "count";

export type Problem =
  | { kind: "unreadable file"; path: string; reason: string }
  | { kind: "unreadable folder"; path: string; reason: string }
  | { kind: "malformed file"; path: string; reason: string }
  | { kind: "unreadable settings"; from: string; reason: string }
  | { kind: "unsaved default"; scope: Scope; from: string; reason: string }
  | { kind: "invalid setting"; setting: string; from: string; expected: Expected }
  | { kind: "missing default"; name: string; scope: Scope }
  | { kind: "no personality block"; name: string }
  | { kind: "unknown colour"; colour: string }
  | { kind: "unknown option"; option: string }
  | { kind: "both scopes" }
  | { kind: "option after subcommand"; subcommand: string }
  | { kind: "no name"; choices: readonly string[]; editing: boolean }
  | { kind: "unknown name"; name: string; choices: readonly string[] }
  | { kind: "nothing to turn on" }
  | { kind: "no editor" }
  | { kind: "no screen" }
  | { kind: "editor failed"; path: string; exitCode: number };

export type News =
  | { kind: "applies"; name: string; savedAs?: Scope }
  | { kind: "off"; cleared?: Scope }
  | { kind: "off in use" }
  | { kind: "in use"; name: string; path: string; text: string }
  | { kind: "closed"; name: string; path: string };
