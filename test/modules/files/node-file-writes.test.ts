import { afterEach, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeFileWrites } from "../../../src/modules/files/node-file-writes.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("makes a folder, writes a file in it and renames the file", async () => {
  const sut = new NodeFileWrites();
  const folder = join(scratch, "personalities");

  await sut.makeFolder(folder);
  await sut.write(join(folder, "selected.tmp"), "terse\n");
  await sut.rename(join(folder, "selected.tmp"), join(folder, "selected"));

  expect([readFileSync(join(folder, "selected"), "utf8"), existsSync(join(folder, "selected.tmp"))]).toEqual([
    "terse\n",
    false,
  ]);
});

test("removes a file, and fails with the disk's code for one that is not there", async () => {
  const sut = new NodeFileWrites();
  const folder = join(scratch, "personalities");
  await sut.makeFolder(folder);
  await sut.write(join(folder, "selected"), "terse\n");

  await sut.remove(join(folder, "selected"));

  expect(existsSync(join(folder, "selected"))).toBe(false);
  await expect(sut.remove(join(folder, "selected"))).rejects.toMatchObject({ code: "ENOENT" });
});

test("writes no file over a file or a symbolic link already there, failing with the disk's code", async () => {
  const sut = new NodeFileWrites();
  const folder = join(scratch, "personalities");
  await sut.makeFolder(folder);
  writeFileSync(join(folder, "taken"), "someone else's\n");
  symlinkSync(join(folder, "taken"), join(folder, "link"));

  const failures = await Promise.all(
    ["taken", "link"].map((name) => sut.write(join(folder, name), "terse\n").catch(({ code }) => code)),
  );

  expect([failures, readFileSync(join(folder, "taken"), "utf8")]).toEqual([["EEXIST", "EEXIST"], "someone else's\n"]);
});
