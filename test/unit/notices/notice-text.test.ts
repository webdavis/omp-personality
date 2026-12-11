import { expect, test } from "bun:test";
import type { News, Problem } from "../../../src/notices/notice.ts";
import { textOf } from "../../../src/notices/notice-text.ts";

test.each<[Problem | News, string]>([
  [
    { kind: "unreadable file", path: "/user/terse.md", reason: "EACCES" },
    "omp-personality: /user/terse.md cannot be read, so it is skipped: EACCES",
  ],
  [
    { kind: "unreadable folder", path: "/repo/.omp/personalities", reason: "ENOTDIR" },
    "omp-personality: /repo/.omp/personalities cannot be read, so its personalities are skipped: ENOTDIR",
  ],
  [
    { kind: "malformed file", path: "/user/terse.md", reason: "reminder must be one line" },
    "omp-personality: /user/terse.md is malformed, so it is skipped: reminder must be one line",
  ],
  [
    { kind: "unreadable settings", from: "/repo/.omp/omp-personality.json", reason: "Unexpected EOF" },
    "omp-personality: /repo/.omp/omp-personality.json cannot be read, so its settings are skipped: Unexpected EOF",
  ],
  [
    { kind: "unsaved default", scope: "user", from: "omp's plugin settings", reason: "EACCES" },
    "omp-personality: your default cannot be saved in omp's plugin settings, so nothing changes: EACCES",
  ],
  [
    { kind: "invalid setting", setting: "default", from: "omp's plugin settings", expected: "personality" },
    "omp-personality: default in omp's plugin settings must be a personality's name, so it is skipped.",
  ],
  [
    { kind: "invalid setting", setting: "statusColor", from: "omp's plugin settings", expected: "colour" },
    "omp-personality: statusColor in omp's plugin settings must be the name of a colour in omp's theme, so it is skipped.",
  ],
  [
    { kind: "invalid setting", setting: "reminders", from: "omp's plugin settings", expected: "boolean" },
    "omp-personality: reminders in omp's plugin settings must be true or false, so it is skipped.",
  ],
  [
    { kind: "invalid setting", setting: "replyLengthOver", from: "omp's plugin settings", expected: "count" },
    "omp-personality: replyLengthOver in omp's plugin settings must be a whole number above 0, so it is skipped.",
  ],
  [
    { kind: "missing default", name: "pirate", scope: "user" },
    'omp-personality: there is no personality named "pirate", so your default is skipped.',
  ],
  [
    { kind: "missing default", name: "ghost", scope: "project" },
    'omp-personality: there is no personality named "ghost", so this project\'s default is skipped.',
  ],
  [
    { kind: "no personality block", name: "terse" },
    "omp-personality: omp's prompt has no personality to swap, so terse cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default",
  ],
  [
    { kind: "unknown colour", colour: "teal" },
    "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.",
  ],
  [
    { kind: "unknown option", option: "--everywhere" },
    'omp-personality: /personality has no option "--everywhere". Use --save or --project.',
  ],
  [{ kind: "both scopes" }, "omp-personality: use one of --save or --project, not both."],
  [{ kind: "option after subcommand", subcommand: "show" }, "omp-personality: show takes no option."],
  [
    { kind: "no name", choices: ["terse", "off", "on"], editing: false },
    "omp-personality: name a personality. Choose one of: terse, off, on.",
  ],
  [
    { kind: "no name", choices: ["terse"], editing: true },
    "omp-personality: name a personality to edit. Choose one of: terse.",
  ],
  [
    { kind: "unknown name", name: "pirate", choices: ["terse", "off", "on"] },
    'omp-personality: there is no personality named "pirate". Choose one of: terse, off, on.',
  ],
  [{ kind: "nothing to turn on" }, "omp-personality: no personality was on before, so nothing changes."],
  [{ kind: "no editor" }, "omp-personality: set $VISUAL or $EDITOR to the editor to open personalities in."],
  [{ kind: "no screen" }, "omp-personality: omp has no screen here to open an editor on."],
  [
    { kind: "editor failed", path: "/user/terse.md", exitCode: 1 },
    "omp-personality: the editor exited with code 1, and /user/terse.md keeps whatever it saved.",
  ],
  [{ kind: "applies", name: "terse" }, "omp-personality: terse applies from your next message."],
  [
    { kind: "applies", name: "terse", savedAs: "user" },
    "omp-personality: terse applies from your next message, and is now your default.",
  ],
  [
    { kind: "applies", name: "terse", savedAs: "project" },
    "omp-personality: terse applies from your next message, and is now this project's default.",
  ],
  [{ kind: "off" }, "omp-personality: off. omp's own personality applies from your next message."],
  [
    { kind: "off", cleared: "user" },
    "omp-personality: off. omp's own personality applies from your next message, and your default is cleared.",
  ],
  [{ kind: "off in use" }, "omp-personality: off. omp's own personality is in use."],
  [
    { kind: "in use", name: "terse", path: "/bundled/terse.md", text: "The terse personality." },
    "omp-personality: terse is in use, from /bundled/terse.md:\n\nThe terse personality.",
  ],
  [
    { kind: "closed", name: "terse", path: "/user/terse.md" },
    "omp-personality: closed /user/terse.md. Changes to terse apply from your next message.",
  ],
])("words %o for the user", (notice, text) => {
  expect(textOf(notice)).toBe(text);
});
