# Morning report

Written 2026-12-26T00:23:35.195Z after 59 ticks.

**Maintenance Report**

**Status:** The scanner engine failed repeatedly with exit code 1.
**Root Cause:** CI analysis and Automatic Analysis are both enabled simultaneously.
**Action Required:** Disable either CI analysis or Automatic Analysis to resolve the conflict.
**Quality Gate:** Quality gate status could not be determined due to engine failure.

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
