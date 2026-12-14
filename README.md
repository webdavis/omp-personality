# omp-personality

omp-personality is an extension for [omp](https://github.com/can1357/oh-my-pi). With this extension, you can keep many
personalities for the agent. You can change the personality during a session.

omp gives instructions to the agent. One part of these instructions tells the agent how to write replies to you. This
part is the personality. This extension replaces that part with a personality that you select.

## Install

1. Do this command:

   ```bash
   omp plugin install npm:@webdavis/omp-personality
   ```

2. Start omp again.

## Personalities

A personality is a Markdown file. The name of the file is the name of the personality. For example, `terse.md` is the
personality `terse`. A name contains only lowercase letters, digits, and hyphens. The first character of a name is a
letter or a digit. A name cannot be `off`, `on`, `show`, `edit`, or `eval`, because these are the names of commands. The
extension does not use a file with one of these names, and tells you why.

The agent reads the text of the file as its personality. Before the agent reads the text, the extension removes the
HTML comments (`<!-- ... -->`). Thus, you can write notes in a personality, and these notes do not use tokens.

The top of the file can contain these fields:

| Field         | Function                                                                           |
| ------------- | ---------------------------------------------------------------------------------- |
| `reminder`    | One line that the agent gets with each message that you send. It must be one line. |
| `description` | A short text that the list of `/personality` shows.                                |
| `models`      | A list of the models that the personality is for. Refer to [Models](#models).      |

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

The extension puts the personality in the instructions of each request to the model. In a long session, the agent does
not always obey the personality. The reminder helps the agent obey it, but it cannot make sure that the agent obeys. The
extension sends the reminder only to the agent. The chat does not show the reminder.

Only the primary agent gets the personality and the reminder. The subagents use the omp personality.

### Folders

| Folder                                                                             | For                                                                    |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `<project>/.omp/personalities/`                                                    | All persons who work on the project. Commit this folder with the code. |
| `personalities/` in the agent folder of omp, usually `~/.omp/agent/personalities/` | You, in all projects.                                                  |
| In the extension                                                                   | `terse`, which gives short replies.                                    |

Two folders can contain a personality with the same name. Then the extension uses the personality in the project
folder before the personality in your folder. It uses the personality in your folder before the personality in the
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

The name of a model is its provider, a slash, and its ID. Examples are `anthropic/claude-opus-4-5` and `openai/gpt-5`. A
`*` agrees with all characters, also with the slash. Put quotation marks around a name that starts with `*`.

Only the personalities in the project folder and in your folder can give models. Two personalities in one folder can
agree with the model. Then the extension uses the personality with the name that is first in the alphabet.

## Commands

| Command                         | Result                                                                                       |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| `/personality`                  | Opens a list of the personalities. You select one for this session, or the omp personality.  |
| `/personality <name>`           | The agent uses that personality in this session.                                             |
| `/personality <name> --project` | Saves that personality for this project.                                                     |
| `/personality <name> --user`    | Saves that personality for you, in all projects.                                             |
| `/personality off`              | The agent uses the omp personality in this session.                                          |
| `/personality off --project`    | Removes the personality that you saved for this project.                                     |
| `/personality off --user`       | Removes the personality that you saved for you.                                              |
| `/personality on`               | The agent uses the personality that it used before `off`.                                    |
| `/personality show`             | Shows the name, the file, and the text of the personality that the agent uses.               |
| `/personality edit <name>`      | Opens the file of that personality in your editor.                                           |
| `/personality eval <name>`      | Gives a score to that personality. Refer to [Examine a personality](#examine-a-personality). |

A change starts with your next message. To complete a name, a command, or an option, push Tab after `/personality `.

If omp has no screen, `/personality` does not open the list. It shows the personality in use, the names, and the
commands.

`off --project` and `off --user` only remove the personality that you saved. Then a different personality can apply,
for example the personality that you saved for you. To use the omp personality in this session, use `/personality off`.

### Edit a personality

`/personality edit <name>` opens the editor that `$VISUAL` or `$EDITOR` gives. If the personality is in the extension,
the extension first copies the personality to your folder. Then the editor opens your copy. If your folder contains a
copy, the editor opens that copy.

When the editor closes, the extension examines the file. If the file has an error, the extension tells you the error.

### Examine a personality

`/personality eval <name>` sends the personality to the model that omp uses. Then the extension shows a report. The
report does not go to the agent. The extension does these steps, one model call at a time:

1. The model reads the instructions and the reminder. It finds rules that do not agree, rules that are not clear, and
   rules that are not in the reminder.
2. The model replies to 5 test prompts with the personality, as the agent does. The test prompts are in
   `evals/prompts.json`.
3. For each reply, the model gives a score from 1 to 5 and the cause of that score.

The report shows the problems that the model found, the number of words and the score of each reply, and the averages.
Below these items, the report has a section for each test prompt. Each section shows the prompt, the full reply, and
the cause of the score.

`--limit <n>` sets the number of test prompts, from 1 to 8. Before the first call, the extension tells you the number of
calls. To stop the calls, push Esc. The report then shows the steps that are completed.

### Make a new personality

1. Enter `/personality <name>`, with a name that is not the name of a personality. The extension shows a question.
2. To make the personality, select yes. The extension writes a template to your folder. The editor opens the template.
3. Write the personality in the template.
4. Close the editor.

With `--project`, the extension writes the template to the project folder. If a file with that name is already there,
the extension does not write over it. It tells you, and there are no other changes. When the editor closes, these
results are possible:

| File                                                | Result                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Empty, or the same as the template                  | The extension removes the file. There are no other changes.                                 |
| Correct, and the editor closed without an error     | The agent uses the new personality, for the session, the project, or for you.               |
| Changed, but the editor closed with an error        | The extension keeps the file. The agent does not use it. The extension tells you the error. |
| Has an error, or the extension cannot read the file | The extension keeps the file and tells you the error. There are no other changes.           |

If omp has no screen, the extension does not show the question. It tells you the names of the personalities.

### The `selected` file

`--project` and `--user` write the name of the personality to a file with the name `selected`. This file is in the
personalities folder of the project, or in your personalities folder. The file has one line: the name. You can also
write this file. `off --project` and `off --user` remove the file.

### Which personality the agent uses

The agent uses the first item in this list that gives a personality:

1. The personality that you selected in this session, or `off`.
2. A personality in the project folder that has `models` that agree with the model in use.
3. The personality that you saved for this project.
4. A personality in your folder that has `models` that agree with the model in use.
5. The personality that you saved for you.
6. The omp personality.

The session records your selection. When you continue a session, the agent uses the personality that you selected in
that session.

## Status chip

The status line of omp shows a chip with the personality in use. After the name, the chip shows the average length, in
words, of the last `replyLengthOver` replies of the agent. If there are fewer replies, the average is of the replies
that there are. If the status line does not have sufficient space, the chip becomes shorter:

| Chip                       | Condition                            |
| -------------------------- | ------------------------------------ |
| `personality: terse · 42w` | There is space for all the text.     |
| `personality: terse`       | There is space for the label.        |
| `p: terse`                 | There is space for the name.         |
| `p: t`                     | There is space for the first letter. |

When the agent uses the omp personality, the chip shows only the reply length, for example `42w`. The reply length
counts the words of the replies of the primary agent. It does not count fenced code blocks, thinking, subagents, or
replies that stopped because of an error or because you stopped them.

### Settings

| Setting           | Function                                                                                                | Default  |
| ----------------- | ------------------------------------------------------------------------------------------------------- | -------- |
| `showStatus`      | `true` shows the chip. `false` removes the chip.                                                        | `true`   |
| `statusColor`     | The color of the chip, from the omp theme, for example `accent` or `success`.                           | `accent` |
| `showReplyLength` | `true` shows the reply length on the chip. `false` removes the reply length from the chip.              | `true`   |
| `replyLengthOver` | The number of replies for the average reply length. An integer that is more than 0.                     | `5`      |
| `evalJudgeModel`  | The model, as `provider/id`, that examines the personality and gives the scores in `/personality eval`. | None     |

If you do not set `evalJudgeModel`, the model in use examines the personality and gives the scores. The replies to the
test prompts always come from the model in use. If omp does not know the `evalJudgeModel` model, the eval does not
start, and the extension tells you. The extension reads `evalJudgeModel` only from your settings. It ignores the
`evalJudgeModel` setting of a project.

To change a setting, use the omp plugin settings. For example:

```bash
omp plugin config set @webdavis/omp-personality statusColor success
```

If a value is not correct, the extension uses the default. If the theme does not have the color, the chip uses
`accent`, and the extension tells you.

## Warnings

If the extension cannot use a file or a folder, it tells you one time in each session. Then it continues without that
item. When a session starts, or when omp changes to a different session, you see the warnings again.

The extension finds the personality in the omp instructions from its `# Personality` heading. If the omp `personality`
setting is `none`, this heading is not there. Then the extension cannot replace the personality. It tells you how to
correct the setting.

The tests of the extension use omp 19.6.1 and the newest omp version.

## Changes from 0.1

- The extension does not read the `default` setting or `.omp/omp-personality.json`. To save your personality again, do
  `/personality <name> --user` or `/personality <name> --project` one time.
- There is no `--save` option. Use `--user`.
- The extension contains only `terse`. It does not contain `default`, `friendly`, or `pragmatic`.
- The extension always sends the reminder. There is no `reminders` setting.

## Work on the extension

### Before you start

After you clone the repository, do this command one time:

```bash
bun run setup
```

This command installs the dependencies. It uses Homebrew to install the linters for the workflows and the shell
scripts. If GitHub does not know you, the command also does `gh auth login`.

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

CI does `verify`, `test:omp`, `load:check`, and `scripts:check` on each pull request. Each week, CI also does
`typechecker`, `test:omp`, and `load:check` with the newest omp version.

## Versions

Each merge to `main` publishes a new version to npm. To see the changes in each version, refer to
[Releases](https://github.com/webdavis/omp-personality/releases).

Each `git` commit must obey the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) style. Write the
subject line in one of these formats:

- `type: summary`
- `type(scope): summary`

The type of the commit sets the next version number:

| Commit            | Type                                                                                    | Increases         | Example            |
| ----------------- | --------------------------------------------------------------------------------------- | ----------------- | ------------------ |
| A breaking change | A type with `!` after it, for example `feat!`, or a `BREAKING CHANGE:` line in the body | The first number  | `1.4.2` to `2.0.0` |
| A new feature     | `feat`                                                                                  | The second number | `1.4.2` to `1.5.0` |
| All other changes | `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`              | The third number  | `1.4.2` to `1.4.3` |
