# Morning report

Written 2026-12-29T03:07:46.232Z after 59 ticks.

**Maintenance Morning Report**

**Incident Summary**
The scanner engine failed repeatedly with code 1. The failure was caused by a configuration conflict between CI analysis and Automatic Analysis.

**Required Action**
Disable either the CI analysis or the Automatic Analysis setting to resolve the conflict.

**Quality Gate**
The quality gate failed to evaluate due to the scanner engine error.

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
