# Morning report

Written 2026-12-24T00:38:00.194Z after 59 ticks.

**Morning Maintenance Report**

**Status**
The scanner engine failed with code 1 due to a conflict between CI analysis and Automatic Analysis.

**Action Required**
Disable either the CI analysis or the Automatic Analysis configuration to resolve the recurring engine error.

**Quality Gate**
Quality gate status is failed (model: false).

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
