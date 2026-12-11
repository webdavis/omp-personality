import { expect, test } from "bun:test";
import { catalogOf } from "../../../src/catalog/catalog.ts";
import type { Personality, Source } from "../../../src/catalog/personality.ts";

test("keeps the project's personality over a user or bundled one of the same name", () => {
  const catalog = catalogOf([a("terse", "bundled"), a("terse", "project"), a("terse", "user")]);

  expect(catalog).toEqual([a("terse", "project")]);
});

test("keeps the user's personality over a bundled one of the same name", () => {
  const catalog = catalogOf([a("friendly", "bundled"), a("friendly", "user")]);

  expect(catalog).toEqual([a("friendly", "user")]);
});

test("lists the personalities by name", () => {
  const catalog = catalogOf([a("terse", "bundled"), a("default", "user"), a("pragmatic", "project")]);

  expect(catalog.map(({ name }) => name)).toEqual(["default", "pragmatic", "terse"]);
});

function a(name: string, source: Source): Personality {
  return { name, text: `${name} from ${source}`, path: `/${source}/${name}.md`, source };
}
