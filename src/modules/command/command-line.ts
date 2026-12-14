import type { ReadLine } from "./read-line.ts";
import type { ScopeFlag } from "./scope-flag.ts";

export class CommandLine {
  readonly flags: readonly ScopeFlag[] = [
    { flag: "--project", scope: "project", hint: "This project's personality" },
    { flag: "--user", scope: "user", hint: "Your personality in every project" },
  ];

  read(args: string): ReadLine {
    const tokens = args.split(/\s+/).filter((token) => token !== "");
    return {
      words: tokens.filter((token) => !this.flagOf(token)),
      flag: tokens.map((token) => this.flagOf(token)).find((flag) => flag !== undefined),
    };
  }

  private flagOf(token: string): ScopeFlag | undefined {
    return this.flags.find(({ flag }) => flag === token);
  }
}
