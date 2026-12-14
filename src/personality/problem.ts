export type Problem =
  | { kind: "no personality part"; name: string }
  | { kind: "unreadable file"; path: string; reason: string }
  | { kind: "unreadable folder"; path: string; reason: string }
  | { kind: "malformed file"; path: string; reason: string }
  | { kind: "invalid name"; name: string }
  | { kind: "missing name"; name: string }
  | { kind: "unwritable file"; path: string; reason: string }
  | { kind: "unknown colour"; colour: string }
  | { kind: "editor failed"; path: string; exitCode: number }
  | { kind: "editor not started"; path: string; reason: string }
  | { kind: "no screen" }
  | { kind: "no editor" }
  | { kind: "uncopied personality"; path: string; reason: string };
