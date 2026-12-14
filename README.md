# omp-personality

omp-personality is an extension for [omp](https://github.com/can1357/oh-my-pi). It lets you keep many personalities
for the agent. You can change the personality during a session.

omp gives instructions to the agent. One part of these instructions tells the agent how to speak to you. This part is
the personality. This extension replaces that part with a personality that you select.

## Install

Do this command:

```bash
omp plugin install npm:@webdavis/omp-personality
```

Then start omp again.

## Personalities

A personality is a Markdown file. The name of the file is the name of the personality. For example, `terse.md` is the
personality `terse`. A name has lowercase letters, digits and hyphens. It starts with a letter or a digit.

The agent reads the text of the file as its personality. The extension removes HTML comments (`<!-- ... -->`) before
the agent reads the text. Thus, you can write notes in a personality, and these notes do not use tokens.

The top of the file can have these fields:

| Field         | Function                                                                              |
| ------------- | ------------------------------------------------------------------------------------- |
| `reminder`    | One line that the agent gets with each message that you send. It must be on one line. |
| `description` | A short text that the list of `/personality` shows.                                   |
| `models`      | A list of the models that the personality is for. Refer to [Models](#models).         |

This is an example:

```markdown
---
reminder: Keep replies short, 1-3 sentences or at most 3 bullets, unless the user asks for detail.
description: Pragmatic, with replies kept short
---

Pragmatic, direct senior engineer.

## Length

<!-- How long replies are, and when to go longer. -->

Keep replies short.
```

The agent reads its personality one time, at the top of its instructions. In a long session, the agent can forget it.
The reminder prevents this problem. The extension sends the reminder only to the agent. The chat does not show it.

Only the main agent gets the personality and the reminder. Subagents use the omp personality.

### Folders

| Folder                                                                        | For                                                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `<project>/.omp/personalities/`                                               | All persons who work on the project. Commit this folder with code. |
| `personalities/` in omp's agent folder, usually `~/.omp/agent/personalities/` | You, in all projects.                                              |
| In the extension                                                              | `terse`, which gives short replies.                                |

Two folders can have a personality with the same name. Then the project folder wins. Your folder wins over the
extension.

### Models

A personality can give the models that it is for. When omp uses one of these models, the agent uses that personality.
You do not select it. Write the models below `models`:

```markdown
---
models:
  - anthropic/claude-*
  - "*gpt-5*"
---
```

The name of a model is its provider, a slash and its ID. Examples are `anthropic/claude-opus-4-5` and `openai/gpt-5`. A
`*` agrees with all characters, also the slash. Put quotation marks around a name that starts with `*`.

Only the personalities in the project folder and in your folder can give models. Two personalities in one folder can
agree with the model. Then the extension uses the first name in alphabetical order.

## Commands

| Command                         | Result                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| `/personality`                  | Opens a list of the personalities. You select one for this session, or the omp personality. |
| `/personality <name>`           | The agent uses that personality in this session.                                            |
| `/personality <name> --project` | Saves that personality for this project.                                                    |
| `/personality <name> --user`    | Saves that personality for you, in all projects.                                            |
| `/personality off`              | The agent uses the omp personality in this session.                                         |
| `/personality off --project`    | Removes the personality that you saved for this project.                                    |
| `/personality off --user`       | Removes the personality that you saved for you.                                             |
| `/personality on`               | The agent uses the personality that it used before `off`.                                   |
| `/personality show`             | Shows the name, the file and the text of the personality that the agent uses.               |
| `/personality edit <name>`      | Opens the file of that personality in your editor.                                          |
| `/personality eval <name>`      | Scores that personality with the model that omp uses.                                       |

A change starts with your next message. Press Tab after `/personality ` to complete a name, a command or an option.

If omp has no screen, `/personality` shows the personality in use, the names and the commands. It does not open the
list.

`off --project` cannot make the agent use the omp personality when you saved a personality for you. To do that, use
`off` or `off --user`.

### Edit a personality

`/personality edit <name>` opens the editor that `$VISUAL` or `$EDITOR` gives. If the personality is in the extension,
the extension first copies it to your folder. Then the editor opens your copy. If your folder has a copy, the editor
opens that copy.

When the editor closes, the extension examines the file. If the file has an error, the extension tells you the error.

### Evaluate a personality

`/personality eval <name>` sends the personality to the model that omp uses, and shows a report. The report does not
go to the agent. The extension does these steps, one call at a time:

1. The model reads the instructions and the reminder. It finds rules that contradict, rules that are not clear and
   rules that the reminder does not include.
2. The model replies to 5 test prompts with the personality, as the agent does. The test prompts are in
   `evals/prompts.json`.
3. For each reply, the model gives a score from 1 to 5 and a reason.

The report shows the review, the number of words and the score of each reply, and the averages. Below them, a section
for each test prompt shows the prompt, the full reply and the reason for the score. `--limit <n>` sets the
number of test prompts, from 1 to 8. Before the first call, the extension tells you the number of calls. Press Esc to
stop the calls. The report then shows the steps that are complete.

### Make a new personality

Type `/personality <name>` with a name that does not exist. The extension asks you to make the personality. If you
answer yes, the extension writes a template to your folder, and opens the template in your editor. With `--project`,
the extension writes the template to the project folder.

When the editor closes, these results are possible:

| File                               | Result                                                                       |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| Empty, or the same as the template | The extension removes the file. Nothing changes.                             |
| Correct                            | The agent uses the new personality, for the session, the project or for you. |
| Has an error                       | The extension keeps the file and tells you the error. Nothing else changes.  |

The name of a new personality cannot be `off`, `on`, `show`, `edit` or `eval`. If omp has no screen, the extension
does not ask. It tells you the names that exist.

### The `selected` file

`--project` and `--user` write the name of the personality to a file with the name `selected`. This file is in the
personalities folder of the project, or in your personalities folder. The file has one line: the name. You can also
write this file yourself. `off --project` and `off --user` remove the file.

### Which personality the agent uses

The agent uses the first item in this list that gives a personality:

1. The personality that you selected in this session, or `off`.
2. A personality in the project folder whose `models` agree with the model in use.
3. The personality saved for this project.
4. A personality in your folder whose `models` agree with the model in use.
5. The personality saved for you.
6. The omp personality.

The session records your selection. When you continue a session, the agent uses the personality that you selected in
that session.

## Status chip

The omp status line shows a chip with the personality in use. After the name, the chip shows the average length of the
last replies of the agent, in words. If the status line does not have sufficient space, the chip becomes shorter:

| Chip                       | Condition                            |
| -------------------------- | ------------------------------------ |
| `personality: terse · 42w` | There is space for all the text.     |
| `personality: terse`       | There is space for the label.        |
| `p: terse`                 | There is space for the name.         |
| `p: t`                     | There is space for the first letter. |

When the agent uses the omp personality, the chip shows only the reply length, for example `42w`. The reply length
counts the words of the last reply of the main agent. It does not count fenced code blocks, thinking or subagents.

### Settings

| Setting           | Function                                                                       | Default  |
| ----------------- | ------------------------------------------------------------------------------ | -------- |
| `showStatus`      | `true` shows the chip. `false` hides it.                                       | `true`   |
| `statusColor`     | The colour of the chip, from the omp theme, for example `accent` or `success`. | `accent` |
| `showReplyLength` | `true` shows the reply length on the chip. `false` hides it.                   | `true`   |
| `replyLengthOver` | The number of replies that the reply length averages. A whole number above 0.  | `5`      |
| `evalJudgeModel`  | The model, as `provider/id`, that reviews and scores in `/personality eval`.   | None     |

If you do not set `evalJudgeModel`, the model in use reviews and scores. The replies to the test prompts always come
from the model in use. If omp does not know the model, the eval does not start, and the extension tells you.

To change a setting, use the omp plugin settings. For example:

```bash
omp plugin config set @webdavis/omp-personality statusColor success
```

If a value is not correct, the extension uses the default. If the theme does not have the colour, the chip uses
`accent`, and the extension tells you.

## Warnings

If the extension cannot use a file or a folder, it tells you one time in each session. Then it continues without that
item. When a session starts, or when omp changes to a different session, you see the warnings again.

The extension finds the personality in the omp instructions from its `# Personality` heading. If the omp `personality`
setting is `none`, this heading does not exist. Then the extension cannot replace the personality, and it tells you how
to correct the setting.

The extension operates with omp 19.4 or a newer version.

## Upgrade from 0.1

- The extension does not read the `default` setting or `.omp/omp-personality.json`. Do `/personality <name> --user` or
  `/personality <name> --project` one time to save your personality again.
- The `--save` option does not exist. Use `--user`.
- The extension includes only `terse`. It does not include `default`, `friendly` or `pragmatic`.
- The extension always sends the reminder. The `reminders` setting does not exist.

## Work on the extension

### Before you start

After you clone the repository, do this command one time:

```bash
bun run setup
```

This command installs the dependencies. It uses Homebrew to install the linters for the workflows and the shell
scripts. If necessary, it also logs in to GitHub.

### Commands

```bash
bun run test               # runs the tests in test, except test/omp, in memory
bun run test:omp           # runs the contract tests in test/omp, which load omp
bun run load:check         # loads the packed extension in the compiled omp on your PATH
bun run typechecker        # runs the TypeScript type-checker on each module project
bun run format             # formats the files with Prettier
bun run format:check       # checks the format and changes no file
bun run verify             # runs the tests, the type-checker and the format check
bun run workflows:check    # runs actionlint and zizmor on the GitHub Actions workflows
bun run scripts:check      # runs shellcheck and shfmt on the shell scripts
```

CI does `verify`, `test:omp`, `load:check` and `scripts:check` on each pull request. Each week, CI also does
`typechecker`, `test:omp` and `load:check` with the newest omp version.

## Versions

Each merge to `main` publishes a new version to npm. To see the changes in each version, refer to
[Releases](https://github.com/webdavis/omp-personality/releases).

Each `git` commit must obey the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) style. Write the
subject line in one of these formats:

- `type: summary`
- `type(scope): summary`

The type of the commit sets the next version number:

| Commit            | Type                                                                                    | Increases        | Example            |
| ----------------- | --------------------------------------------------------------------------------------- | ---------------- | ------------------ |
| A breaking change | A type with `!` after it, for example `feat!`, or a `BREAKING CHANGE:` line in the body | The major number | `1.4.2` to `2.0.0` |
| A new feature     | `feat`                                                                                  | The minor number | `1.4.2` to `1.5.0` |
| All other changes | `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`              | The patch number | `1.4.2` to `1.4.3` |
