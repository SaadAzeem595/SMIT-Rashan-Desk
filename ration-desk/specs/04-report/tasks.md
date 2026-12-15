# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22–R26, E4, C4): Write `tests/04-report.test.ts` with one test for every acceptance criterion. | Files: tests/04-report.test.ts | Done when: `npm test` shows every new test failing with "Not built yet".
- [x] 2 (R22–R25, E4): Build `getMonthlyReport` with the month filter, area counts, item sums and not-served list. | Files: lib/ration-desk.ts | Done when: R22, R23, R24, R25 and E4 tests pass.
- [x] 3 (R26): Build the CSV helper with the four labelled sections and safe quoting. | Files: app/report-csv.ts | Done when: R26 tests pass.
- [x] 4 (Feature 4 screen): Build the `/report` page with the month picker, the four parts and the download button. | Files: app/report/page.tsx, app/layout.tsx, app/page.tsx, app/globals.css | Done when: the page matches the tests, the CSV opens in Excel, and a refresh keeps the data.
- [x] 5 (All): Final checks. | Files: specs/04-report/* | Done when: `npm test` and `npm run build` pass, all tasks are ticked, and the spec status is Done.
