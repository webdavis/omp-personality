import { afterEach, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeFileReads } from "../../../src/modules/files/node-file-reads.ts";
import { RejectedFile } from "../../../src/modules/files/rejected-file.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("reads a file's text and lists a folder's names", () => {
  mkdirSync(scratch, { recursive: true });
  writeFileSync(join(scratch, "terse.md"), "Short replies.");
  const sut = new NodeFileReads();

  expect([sut.read(join(scratch, "terse.md")), sut.list(scratch)]).toEqual(["Short replies.", ["terse.md"]]);
});

test("fails with the disk's code for a file that is not there", () => {
  const sut = new NodeFileReads();

  expect(() => sut.read(join(scratch, "gone.md"))).toThrow(expect.objectContaining({ code: "ENOENT" }));
});

test("refuses a symbolic link whose file lies outside the folder", () => {
  const folder = join(scratch, "personalities");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(scratch, "secret"), "Not a personality.");
  symlinkSync(join(scratch, "secret"), join(folder, "terse.md"));
  const sut = new NodeFileReads();

  expect(() => sut.read(join(folder, "terse.md"))).toThrow(RejectedFile);
});

test("reads a symbolic link whose file lies inside the folder", () => {
  mkdirSync(scratch, { recursive: true });
  writeFileSync(join(scratch, "terse.md"), "Short replies.");
  symlinkSync(join(scratch, "terse.md"), join(scratch, "short.md"));
  const sut = new NodeFileReads();

  expect(sut.read(join(scratch, "short.md"))).toBe("Short replies.");
});

test("refuses a file that is not a regular file, such as a FIFO, without waiting on it", () => {
  mkdirSync(scratch, { recursive: true });
  execFileSync("mkfifo", [join(scratch, "terse.md")]);
  const sut = new NodeFileReads();

  expect(() => sut.read(join(scratch, "terse.md"))).toThrow(RejectedFile);
});
