import { expect, test } from "bun:test";
import { resolvedSettingsOf } from "../../../src/settings/resolved-settings.ts";

const USER = "omp's plugin settings";
const PROJECT = "/repo/.omp/omp-personality.json";

test("resolves no defaults with nothing stored", () => {
  const settings = resolvedSettingsOf({ stored: {}, from: USER }, { stored: {}, from: PROJECT });

  expect(settings).toEqual({
    defaults: {},
    status: { showStatus: true, statusColor: "accent" },
    reminders: true,
    replyLength: { show: true, over: 5 },
    notices: [],
  });
});

test("keeps the user's default and the project's default apart", () => {
  const settings = resolvedSettingsOf(
    { stored: { default: "friendly" }, from: USER },
    { stored: { default: "terse" }, from: PROJECT },
  );

  expect(settings.defaults).toEqual({ user: "friendly", project: "terse" });
});

test.each([
  [7, USER, "omp-personality: default in omp's plugin settings must be a personality's name, so it is skipped."],
  [
    "",
    PROJECT,
    "omp-personality: default in /repo/.omp/omp-personality.json must be a personality's name, so it is skipped.",
  ],
])("skips a default of %p in %s, with a notice naming where it is", (value, from, notice) => {
  const stored = { stored: { default: value }, from };
  const empty = { stored: {}, from: from === USER ? PROJECT : USER };

  const settings = from === USER ? resolvedSettingsOf(stored, empty) : resolvedSettingsOf(empty, stored);

  expect([settings.defaults, settings.notices]).toEqual([{}, [notice]]);
});

test.each([
  [{}, {}, true],
  [{ showStatus: false }, {}, false],
  [{ showStatus: false }, { showStatus: true }, true],
])(
  "shows the status chip as the project's showStatus says, else the user's, else does: %p %p",
  (user, project, shown) => {
    const settings = resolvedSettingsOf({ stored: user, from: USER }, { stored: project, from: PROJECT });

    expect(settings.status.showStatus).toBe(shown);
  },
);

test("skips a showStatus that is not true or false, falling back to the next one, with a notice naming where it is", () => {
  const settings = resolvedSettingsOf(
    { stored: { showStatus: false }, from: USER },
    { stored: { showStatus: "no" }, from: PROJECT },
  );

  expect([settings.status.showStatus, settings.notices]).toEqual([
    false,
    ["omp-personality: showStatus in /repo/.omp/omp-personality.json must be true or false, so it is skipped."],
  ]);
});

test.each([
  [{}, {}, "accent"],
  [{ statusColor: "success" }, {}, "success"],
  [{ statusColor: "success" }, { statusColor: "warning" }, "warning"],
])(
  "colours the status chip as the project's statusColor says, else the user's, else accent: %p %p",
  (user, project, color) => {
    const settings = resolvedSettingsOf({ stored: user, from: USER }, { stored: project, from: PROJECT });

    expect(settings.status.statusColor).toBe(color);
  },
);

test("skips a statusColor that is no colour's name, with a notice naming where it is", () => {
  const settings = resolvedSettingsOf({ stored: { statusColor: 3 }, from: USER }, { stored: {}, from: PROJECT });

  expect([settings.status.statusColor, settings.notices]).toEqual([
    "accent",
    [
      "omp-personality: statusColor in omp's plugin settings must be the name of a colour in omp's theme, so it is skipped.",
    ],
  ]);
});

test.each([
  [{}, {}, true],
  [{ reminders: false }, {}, false],
  [{ reminders: false }, { reminders: true }, true],
])("sends reminders as the project's reminders says, else the user's, else does: %p %p", (user, project, sent) => {
  const settings = resolvedSettingsOf({ stored: user, from: USER }, { stored: project, from: PROJECT });

  expect(settings.reminders).toBe(sent);
});

test("skips a reminders that is not true or false, falling back to the next one, with a notice naming where it is", () => {
  const settings = resolvedSettingsOf(
    { stored: { reminders: false }, from: USER },
    { stored: { reminders: "off" }, from: PROJECT },
  );

  expect([settings.reminders, settings.notices]).toEqual([
    false,
    ["omp-personality: reminders in /repo/.omp/omp-personality.json must be true or false, so it is skipped."],
  ]);
});

test.each([
  [{}, {}, true],
  [{ showReplyLength: false }, {}, false],
  [{ showReplyLength: false }, { showReplyLength: true }, true],
])(
  "shows the reply length as the project's showReplyLength says, else the user's, else does: %p %p",
  (user, project, shown) => {
    const settings = resolvedSettingsOf({ stored: user, from: USER }, { stored: project, from: PROJECT });

    expect(settings.replyLength.show).toBe(shown);
  },
);

test("skips a showReplyLength that is not true or false, falling back to the next one, with a notice naming where it is", () => {
  const settings = resolvedSettingsOf(
    { stored: { showReplyLength: false }, from: USER },
    { stored: { showReplyLength: 1 }, from: PROJECT },
  );

  expect([settings.replyLength.show, settings.notices]).toEqual([
    false,
    ["omp-personality: showReplyLength in /repo/.omp/omp-personality.json must be true or false, so it is skipped."],
  ]);
});

test.each([
  [{}, {}, 5],
  [{ replyLengthOver: 3 }, {}, 3],
  [{ replyLengthOver: 3 }, { replyLengthOver: 10 }, 10],
])(
  "averages the reply length over as many replies as the project's replyLengthOver says, else the user's, else 5: %p %p",
  (user, project, over) => {
    const settings = resolvedSettingsOf({ stored: user, from: USER }, { stored: project, from: PROJECT });

    expect(settings.replyLength.over).toBe(over);
  },
);

test.each([0, -2, 2.5, "5"])(
  "skips a replyLengthOver of %p, falling back to the next one, with a notice naming where it is",
  (value) => {
    const settings = resolvedSettingsOf(
      { stored: { replyLengthOver: 3 }, from: USER },
      { stored: { replyLengthOver: value }, from: PROJECT },
    );

    expect([settings.replyLength.over, settings.notices]).toEqual([
      3,
      [
        "omp-personality: replyLengthOver in /repo/.omp/omp-personality.json must be a whole number above 0, so it is skipped.",
      ],
    ]);
  },
);
