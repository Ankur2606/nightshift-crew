# Morning report

Written 2027-01-02T01:26:07.351Z after 59 ticks.

**Morning Report**

**Status:** The Scanner engine failed repeatedly with exit code 1.
**Cause:** CI analysis and Automatic Analysis are both currently enabled.
**Action Required:** Disable either CI analysis or Automatic Analysis to resolve the conflict.
**Quality Gate:** Failed.

## Counts

```json
{
  "ticks": 59,
  "issuesTriaged": 22,
  "depsBumped": 1,
  "flakyFixed": false,
  "sonarScans": 8,
  "gate": "OK"
}
```

## Failures the crew logged

- [ERROR] Bootstrapper: An error occurred: Error: Scanner engine failed with code 1
-  {"ok":false,"model":false}
- [ERROR] Bootstrapper: An error occurred: Error: Scanner engine failed with code 1
-  {"ok":false,"model":false}
- [ERROR] Bootstrapper: An error occurred: Error: Scanner engine failed with code 1
-  {"ok":false,"model":false}
- [ERROR] Bootstrapper: An error occurred: Error: Scanner engine failed with code 1
-  {"ok":false,"model":false}
- [ERROR] Bootstrapper: An error occurred: Error: Scanner engine failed with code 1
-  {"ok":false,"model":false}

## Full log

See [runs/night-shift.log](night-shift.log).
