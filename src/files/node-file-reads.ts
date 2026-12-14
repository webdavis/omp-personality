import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, sep } from "node:path";
import type { FileReads } from "./file-reads.ts";
import { RejectedFile } from "./rejected-file.ts";

export class NodeFileReads implements FileReads {
  read(path: string): string {
    const real = realpathSync(path);
    const inside = relative(realpathSync(dirname(path)), real);
    const kind = statSync(real);
    if (inside.startsWith(`..${sep}`) || isAbsolute(inside) || !(kind.isFile() || kind.isDirectory()))
      throw new RejectedFile(`${path} is not a regular file inside its folder`);
    return readFileSync(real, "utf8");
  }

  list(folder: string): string[] {
    return readdirSync(folder);
  }
}
