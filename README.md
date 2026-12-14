# omp-personality

omp-personality is an [omp](https://github.com/can1357/oh-my-pi) extension. With this extension, you can keep many
personalities for the agent, and you can change from one personality to a different personality during a session.

omp gives instructions to the agent. One part of these instructions tells the agent how to speak to you, and this part
is the personality. omp has three personalities, and you can select one in the omp settings. With this extension, you
can write your personalities as Markdown files. You can also use a command to replace the personality that the agent
uses.

## Features

| Feature                        | Description                                                                                                                            |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Change the personality         | `/personality terse` changes how the agent speaks to you. The change starts with your next message                                     |
| Select from a list             | `/personality` without a name shows a list of the personalities and their descriptions. You select one from this list                  |
| Show and edit                  | `/personality show` shows the personality that the agent uses. `/personality edit terse` opens that personality in your editor         |
| Tab completion                 | Tab completes the names, commands and options that you type after `/personality`                                                       |
| Off and on                     | `/personality off` makes the agent use the omp personality again. `/personality on` cancels the `off`                                  |
| A personality for each session | When you continue a session, the agent uses the personality that you selected in that session                                          |
| Defaults that you save         | `--save` keeps a personality for all your sessions. `--project` keeps a personality for all persons who work on a project              |
| Your personalities             | Write a Markdown file for each personality that you want                                                                               |
| Personalities for a project    | Put personalities in the `.omp/personalities` folder of a project, and commit them with the code                                       |
| Four included personalities    | `default`, `friendly` and `pragmatic` are the omp personalities. `terse` gives short replies                                           |
| Status line                    | The status line at the bottom of the screen shows the personality that the agent uses. If the space is small, the name becomes shorter |
| Reminders                      | A personality can send one short line to the agent with each message. This line helps the agent to obey the personality                |
| Personality for a model        | A personality can give the names of the models that it is for. The agent uses that personality when omp uses one of these models       |
| Reply length                   | The status line shows the average number of words in the last replies of the agent                                                     |

## Install

```bash
omp plugin install npm:@webdavis/omp-personality
```

> [!NOTE]
> After you install the extension, start omp again.

## Operation

| Command                         | Result                                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `/personality`                  | You select a personality from a list. The list shows the personalities, their descriptions and the omp personality |
| `/personality <name>`           | The agent uses that personality until the end of this session                                                      |
| `/personality off`              | The agent uses the omp personality until the end of this session                                                   |
| `/personality on`               | The agent uses the personality that it used before `off`                                                           |
| `/personality <name> --save`    | The agent uses that personality immediately. That personality also becomes your default in all projects            |
| `/personality <name> --project` | The agent uses that personality immediately. That personality also becomes the default of this project             |
| `/personality off --save`       | The agent uses the omp personality. The command also removes your default                                          |
| `/personality off --project`    | The agent uses the omp personality. The command also removes the default of this project                           |
| `/personality show`             | The command shows the name, the file and the text of the personality that the agent uses                           |
| `/personality edit <name>`      | The command opens the file of that personality in your editor                                                      |

A change starts with your next message. If you type a name that the extension does not know, the extension shows the
names that it knows. Then it does not change the personality. To complete a name, a command such as `show`, or the
`--save` and `--project` options, press Tab after `/personality `.

A personality can have the same name as one of the commands `off`, `on`, `show` or `edit`. To use this personality, put
its name in quotation marks. For example, `/personality "show"` uses the personality with the name `show`.
`/personality "show" --save` uses this personality and also saves it as your default. Tab completion adds the quotation
marks for you. In the list that `/personality` opens, quotation marks are not necessary.

`/personality edit` opens the editor that `$VISUAL` or `$EDITOR` gives. If the personality is in a project folder or in
your folder, the editor opens that file. If the personality is one of the included personalities, the extension first
copies it to your folder. Then you change your copy, and the agent uses your copy from that time. If your folder has a
copy before you edit, the editor opens that copy.

Your changes start with your next message. If the file has errors after your changes, the extension tells you about the
errors when the editor closes.

Only the main agent gets the personality. Subagents continue to use the omp personality.

The session records your selection. You can continue the session, make a branch of it, or move to a different point in
its tree. Then the agent uses the personality that you selected at that point.

### Write a personality

A personality is a Markdown file. The name of the personality is the name of the file. For example, `terse.md` is the
personality `terse`. The agent reads all the text in the file as its personality:

```markdown
Pragmatic, direct senior engineer.

# Tone

- Lead with the answer.
- Keep replies short.
```

To use a name that is not the file name, add a `name` to the top of the file. To show a short description in the list
that `/personality` opens, add a `description`:

```markdown
---
name: terse
description: Pragmatic, with replies kept short
---

Pragmatic, direct senior engineer.
```

### Reminders

The agent reads its personality one time, at the top of its instructions. In a long session, the personality is far from
the newest messages. Thus, the agent does not always obey the personality. For example, the replies slowly become longer
when the personality tells the agent to keep them short.

A reminder prevents this problem. A reminder is one line that the agent gets with each message that you send. Thus, the
most important instruction of the personality is always near your words. Add the reminder to the top of the file of the
personality:

```markdown
---
reminder: Keep replies short, 1-3 sentences or at most 3 bullets, unless the owner asks for detail.
---

Pragmatic, direct senior engineer.
```

The extension sends the reminder only to the agent. You do not see the reminder in the chat. As with the personality,
only the main agent gets the reminder.

A reminder must be on one line. If it is not on one line, the extension ignores the file. The included `terse`
personality has a reminder. To stop the reminders, set `reminders` to `false`.

### Personalities for specified models

A personality can give the names of the models that it is for. When omp uses one of these models, the agent uses that
personality. It is not necessary to select it. Write the models below `models` at the top of the file:

```markdown
---
description: Short replies for Claude and GPT-5
models:
  - anthropic/claude-*
  - "*gpt-5*"
---

Pragmatic, direct senior engineer.
```

The name of a model is its provider, a slash and its ID, as omp gives it. Examples are `anthropic/claude-opus-4-5` and
`openai/gpt-5`. A `*` agrees with all sequences of characters, and these characters can include the slash. Thus,
`*gpt-5*` agrees with `openai/gpt-5` and with `openai/gpt-5-mini`. Put quotation marks around a name that starts with
`*`. If `models` is not a list of names, the extension ignores the file.

When you use `/model` to change the model, the personality for the new model starts with your next message. Two
personalities in the same folder can agree with the model. Then the extension sorts the names of the two personalities
and uses the first one. The included personalities do not give the names of models. Thus, this function occurs only with
the personalities that you write.

### Personality folders

| Folder                          | Who it is for                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------- |
| `<project>/.omp/personalities/` | All persons who work on the project. Commit this folder with the code           |
| `~/.omp/agent/personalities/`   | You, in all projects                                                            |
| In the extension                | The four included personalities: `default`, `friendly`, `pragmatic` and `terse` |

Two folders can have a personality with the same name. Then the agent uses the personality from the project folder
before the personality from your folder. It uses the personality from your folder before the included personality. If
you use an omp profile, your folder is the agent folder of that profile, not `~/.omp/agent`.

### Which personality is used

The agent uses the first item in this list that gives a personality:

1. The personality that you selected in this session with `/personality <name>`, or `off`
2. A personality in the project folder with `models` that agree with the model that omp uses
3. The default of this project, which you save with `--project`
4. A personality in your folder with `models` that agree with the model that omp uses
5. Your default, which you save with `--save`
6. The omp personality.

The status line and `/personality show` always show the personality that this list gives.

### Status line

When the agent uses a personality, the omp status line at the bottom of the screen shows its name. After the name, it
shows the average length of the last replies of the agent, in words. If the status line does not have sufficient space,
it first removes the reply length. Then the name becomes shorter:

| Text on the status line    | Condition                                |
| -------------------------- | ---------------------------------------- |
| `personality: terse · 42w` | There is space for all the text          |
| `personality: terse`       | There is space for the full label only   |
| `p: terse`                 | There is space for the name only         |
| `p: t`                     | There is space for the first letter only |

When the agent does not use a personality, the status line shows only the reply length, for example `42w`. Thus, you can
compare the length of replies with a personality and without a personality. If the agent did not give a reply, or if
`showReplyLength` is `false`, the status line does not show text. If there is not sufficient space for `p: t`, omp does
not show the text.

The reply length counts the words in the text of the reply that the main agent gives at the end of its work. It does not
count the code in fenced code blocks, the thinking of the agent, or the replies of subagents. The reply length is the
average of the last 5 replies, as a whole number of words. `replyLengthOver` changes the number of replies.

## Settings

| Setting           | Function                                                                                                      | Default  |
| ----------------- | ------------------------------------------------------------------------------------------------------------- | -------- |
| `default`         | The personality that the agent uses when you did not select a personality in the session                      | none     |
| `showStatus`      | `true` shows the personality on the status line. `false` does not show it                                     | `true`   |
| `statusColor`     | The color of the status line, from the omp theme. Examples are `accent`, `success` and `warning`              | `accent` |
| `reminders`       | `true` sends the reminder of the personality to the agent with each message. `false` stops it                 | `true`   |
| `showReplyLength` | `true` shows the average length of the last replies of the agent on the status line. `false` does not show it | `true`   |
| `replyLengthOver` | The number of the last replies of the agent that the reply length uses. It must be a whole number more than 0 | `5`      |

You can save a setting in two locations:

| Location                              | Who it is for                                         | How to set it                                                   |
| ------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------- |
| The omp plugin settings               | You, in all projects                                  | `omp plugin config set @webdavis/omp-personality default terse` |
| `<project>/.omp/omp-personality.json` | All persons who work on the project. Commit this file | Edit the file, or use `--project`                               |

This is an example of the project file:

```json
{
  "default": "terse",
  "showStatus": false
}
```

A value in the project file is more important than the same setting in the omp plugin settings. If a setting is not in
one of these two locations, the extension uses its default. If a value is not correct, the extension does not use it.
When the session starts, the extension tells you which file has the value. If `statusColor` gives a color that the omp
theme does not have, the status line uses `accent`. The extension also tells you about this color.

## Limits

- The extension operates only with omp 19.4 or a newer version.
- The extension finds the personality in the omp instructions from its `# Personality` heading. If the omp `personality`
  setting is `none`, the instructions do not have this part. Then the extension cannot replace the personality. Each
  week, a CI test uses the newest omp version to find a change in omp that moves this heading.

If the extension cannot use an item, it gives you a warning one time in each session. Then the extension continues
without that item:

| Problem                                                                                                                             | Result                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The extension cannot read a folder of personalities                                                                                 | The extension ignores the personalities in that folder, but it reads the other folders. The warning gives the name of the folder                                    |
| The extension cannot read the file of a personality                                                                                 | The extension ignores the file. If a different folder has a personality with the same name, the extension uses that personality                                     |
| The file of a personality has a top part that is not correct, or a `description`, `reminder` or `models` that is not correct        | The extension ignores the file, and it can use a personality with the same name from a different folder. The warning gives the name of the file and the error in it |
| Your default or the default of the project gives a personality that the extension cannot find                                       | The extension ignores that default. It uses the next item in [Which personality is used](#which-personality-is-used)                                                |
| A setting has a value that is not correct                                                                                           | The default of that setting                                                                                                                                         |
| `statusColor` gives a color that the omp theme does not have                                                                        | `accent`                                                                                                                                                            |
| The omp instructions do not have a personality that the extension can replace. For example, the omp `personality` setting is `none` | The omp instructions, with no change. The warning tells you how to correct the omp `personality` setting                                                            |

The extension starts a new session when you continue a session, make a branch of a session, or change to a different
session. Thus, you see its warnings again. When you move to a different point in the tree of the same session, you do
not see the warnings again.

## Work on the extension

### Before you start

After you clone the repository, do this command one time:

```bash
bun run setup
```

This command installs the dependencies. It also uses Homebrew to install the linters for the GitHub Actions workflows
and for the shell scripts. If it is necessary, it also does the authentication with GitHub. Thus, zizmor can use the
GitHub API, as CI does.

### Commands

```bash
bun run test               # runs the unit and integration tests, which load nothing from omp
bun run test:omp           # runs the contract tests, which load omp, with the settings saved in test/fixtures
bun run load:check         # loads the extension, packed as npm publishes it, in the compiled omp program on your PATH
bun run typechecker        # runs the TypeScript type-checker on src/ and test/
bun run format             # formats the files with Prettier
bun run format:check       # checks the format and changes no file
bun run verify             # runs the CI checks: the tests, the type-checker and the format check
bun run workflows:check    # runs actionlint and zizmor on the GitHub Actions workflows
bun run scripts:check      # runs shellcheck and shfmt on the shell scripts
```

## Versions

Each merge to `main` publishes a new version to npm. To see the changes in each version, refer to
[Releases](https://github.com/webdavis/omp-personality/releases).

For automatic version numbers, each `git` commit must obey the
[Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/) style. Thus, write the subject line of each `git`
commit in one of these formats:

- `type: summary`
- `type(scope): summary`

The type of the commit sets the next version number. This table shows each commit type and the version number that it
increases:

| Commit            | Type                                                                                                  | Increases        | Example            |
| ----------------- | ----------------------------------------------------------------------------------------------------- | ---------------- | ------------------ |
| A breaking change | A type with `!` after it, for example `feat!`, or a `BREAKING CHANGE:` line in the body of the commit | The major number | `1.4.2` to `2.0.0` |
| A new feature     | `feat`                                                                                                | The minor number | `1.4.2` to `1.5.0` |
| All other changes | `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`                            | The patch number | `1.4.2` to `1.4.3` |
