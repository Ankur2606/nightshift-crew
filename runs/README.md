# Run logs

`night-shift.log` is the log the crew writes: one line per action, stamped with the moment it happened. It covers 22 December 20:26:47 UTC to 23 December 02:29:12 UTC, six hours and two minutes, 59 ticks.

The shift ran in two GitHub Actions jobs because a job is capped at six hours:

- run 51161454986 ran 20:26 to 02:16 and pushed every tick until 02:11.
- run 51210204782 started at the handover, resumed from the checkpoint at 02:17 and wrote the morning report at 02:29. Its pushes were rejected because the branch had moved on, so the last four lines of this file come from that run's own output, with the timestamps the crew wrote at the time. Nothing here was retyped or invented.

Other files, kept because they are part of the record:

- `run-1-six-hours.log` is the pushed part of the same shift, as it stood in git.
- `run-2-six-hours.log`, `run-3.log` are later shifts, kept rather than deleted.
- `preflight.log`, `preflight-sandbox.log`, `preflight-sandbox-2.log` are early attempts on a machine that pauses when idle. They stopped early and are shown rather than hidden.
