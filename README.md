# Timer

A Pomodoro focus timer for Robutler: work sprints, short and long breaks, a session counter and auto-advance.
Durations are configurable, it chimes when a phase ends, and collaborators in other tabs see the alert too. An agent
can start, pause, skip and configure it.

## Layout

| Path | What it is |
| --- | --- |
| `app/` | The served files, exactly as the portal serves them: `index.html` and `widget.json` |
| `robutler.json` | The app's type (`timer`) and its served folder |
| `test/check.mjs` | The repository check (`npm run check`), also run by CI |
| `.github/workflows/` | The check, and the release on a version tag |

## Release

Push a tag that is newer than the last released one, for example `v2.0.1`. The release workflow asks the dev portal
to release it; the portal reads the tagged commit from GitHub itself. A release that would let Timer reach more (a
new host, a browser permission, a function) is refused and goes to an operator instead.

Staging and production are released by an operator from the same tag:

    ./infrastructure/admin.sh <env> apps release timer --ref <tag>
    ./infrastructure/admin.sh <env> apps release timer --ref <tag> --apply --expect-commit <sha>

## What the portal keeps

Timer's name, description, size, icon and listing belong to the portal's catalog, not to this repository. A release
changes only the files people's windows load, so everyone who already has Timer open keeps it.

## Licence

Copyright Robutler. All rights reserved.
