# Run logs

- `night-shift.log` is the log the crew writes, one line per action, stamped with the moment it happened.
- `preflight.log` and `preflight-sandbox.log` are the first two attempts, kept because they are part of the record. Both stopped early: the machine they ran on pauses when it is idle, which kills the process. The reason is written in this repo's commit history rather than hidden.

A run counts as the six hour shift only when one file shows six continuous hours. Anything shorter is kept here as an attempt, not presented as the shift.
