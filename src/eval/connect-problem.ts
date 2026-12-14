export type ConnectProblem =
  { problem: "no model" } | { problem: "no auth"; model: string; reason: string } | { problem: "no personality part" };
