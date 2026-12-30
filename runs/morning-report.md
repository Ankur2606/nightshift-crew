# Morning report

Written 2026-12-30T01:27:04.131Z after 59 ticks.

**Status Report**

**What happened:** The ScannerEngine failed with code 1. This error recurred across five separate attempts.

**What needs attention:** You are running CI analysis while Automatic Analysis is enabled. Disable one of these configurations to resolve the bootstrapper failure.

**Quality Gate:** The analysis could not be completed; status is "model: false."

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
