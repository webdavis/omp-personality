export type Problem =
  { kind: "no personality part"; name: string } | { kind: "unreadable file"; path: string; reason: string };
