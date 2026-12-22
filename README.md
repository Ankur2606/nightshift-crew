# Night Shift crew

A team of AI agents that takes the boring maintenance work off a repo overnight and leaves a report in the morning.

The crew runs on [Omega](https://github.com/future-agi/omega), the open source framework for agent teams that run for hours. It was built with [Tirion](https://www.tirioncode.com/), Sonar's coding agent, and every change it makes is checked by SonarQube Cloud before the crew moves on.

## The job it does

Every night, on the repo it lives in:

1. **Triage** reads new issues, gives each one an area label and a severity label, and leaves a comment saying what it thinks the issue is and what the next step is.
2. **Maintainer** looks at the outdated dependencies of the sample service in `apps/notes-api`, takes one patch or minor bump, runs the tests, and keeps the change only if they pass. Major bumps are left for a human.
3. **Fixer** runs the suite several times. If a test does not pass every time, it hands Tirion a precise instruction to make that test deterministic, then re-runs the suite and keeps the change only if it is green.
4. **Auditor** runs the SonarQube analysis, reads the quality gate, and when the gate is red it hands the most severe issue to Tirion, then re-runs the analysis.
5. **Reporter** writes `runs/morning-report.md` from the log, including what failed.

Each specialist hands its work to the next one, and the handoff is recorded.

## Why it survives the night

The crew writes its progress to `.nightshift/state.json` after every tick: which stage it reached, which issues it has triaged, which dependencies it has already bumped, whether the flaky test is fixed, and what the last analysis said. On start it reads that file and continues from the stage it had reached, so a process killed at 3am does not repeat finished work.

Every step is appended to `runs/night-shift.log` with an ISO timestamp, the specialist that did it and the outcome. That log is the record of the shift, and it is committed as it goes.

## Run it

```bash
npm install
cp .env.example .env      # add your keys
npm run shift             # the whole night
npm run once              # a single tick, for testing
npm run status            # what the crew has done so far
npm run report            # write the morning report now
```

The pull the plug test:

```bash
npm run shift            # let it work
# kill it in the middle of a tick, then
npm run shift            # it resumes from the saved stage
```

## What it needs

- Node 22.18 or newer.
- `GEMINI_API_KEY`, a free Google AI Studio key. The crew runs on `google:gemini-3.1-flash-lite` and writes the report on `google:gemini-3.5-flash`.
- `GITHUB_TOKEN` with `repo` scope, used to read and label issues and to push.
- `SONAR_TOKEN` from SonarQube Cloud, free for public projects.
- Tirion, installed with `curl -fsSL https://raw.githubusercontent.com/tirioncode/tirion/main/install.sh | sh -s -- --no-app`.

## Layout

```
src/crew.mjs      the shift loop, the stages and the handoffs
src/agents.mjs    the Omega agents and the tools they are given
src/github.mjs    issues, labels and comments
src/deps.mjs      outdated packages and test runs
src/flaky.mjs     the repeated test runs
src/sonar.mjs     analysis, quality gate and issues
src/tirion.mjs    the headless Tirion call
src/report.mjs    the morning report
apps/notes-api    the sample service the crew maintains
runs/             the run log and the morning report
.nightshift/      the checkpoint the crew resumes from
```

## Tools used to build it

- **Tirion**, Sonar's coding agent, wrote and changed the code in this repo. Its sessions are the record of the build.
- **Omega**, Future AGI's open source agent framework, runs the crew.
- **SonarQube Cloud** checks the code and gates the analysis.
- Everything else is Node's standard library. No other coding assistant was used.
