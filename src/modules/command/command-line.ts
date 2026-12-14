import type { ReadLine } from "./read-line.ts";

export class CommandLine {
  read(args: string): ReadLine {
    return { words: args.split(/\s+/).filter((word) => word !== ""), flag: undefined };
  }
}
