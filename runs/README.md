# Run logs

- `night-shift.log` is the log the crew writes, one line per action, stamped with the moment it happened.
- `run-1-six-hours.log` is the first full shift, 22 December 20:26 UTC to 23 December 02:11 UTC. The crew kept working until 02:29 UTC, but the last two ticks and the morning report were committed on the runner and its pushes were rejected at the handover, so the file in git stops a few minutes early. The runner's own output for that stretch is in run 51210204782.
- `preflight.log` and `preflight-sandbox.log` are earlier attempts on a machine that pauses when idle. They stopped early and are kept rather than hidden.

A run counts as the six hour shift only when one file shows six continuous hours. Anything shorter stays here as an attempt.
