import type { ReadLine } from "./read-line.ts";
import type { ScopeFlag } from "./scope-flag.ts";

export class CommandLine {
  readonly flags: readonly ScopeFlag[] = [
    { flag: "--project", scope: "project" },
    { flag: "--user", scope: "user" },
  ];

  read(args: string): ReadLine {
    const tokens = args.split(/\s+/).filter((token) => token !== "");
    return {
      words: tokens.filter((token) => !this.flagOf(token)),
      flags: tokens.flatMap((token) => this.flagOf(token) ?? []),
    };
  }

  private flagOf(token: string): ScopeFlag | undefined {
    return this.flags.find(({ flag }) => flag === token);
  }
}
