# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16–R21, E-a, C3): Write `tests/03-distribution.test.ts` with one test for every acceptance criterion. | Files: tests/03-distribution.test.ts | Done when: `npm test` shows every new test failing with "Not built yet".
- [x] 2 (R16–R18, E-a): Build the date check, the family lookup, the status check and the once-a-month check. | Files: lib/ration-desk.ts | Done when: R16, R17, R18 and E-a tests pass.
- [x] 3 (R19–R21, C3): Check the whole package before taking stock, take the stock, and give the slip number. | Files: lib/ration-desk.ts | Done when: R19, R20, R21 and C3 tests pass.
- [x] 4 (Feature 3 screen): Build the `/distribution` page with the form, slip card, stock table and low warning. | Files: app/distribution/page.tsx, app/items.ts, app/stock/page.tsx, app/layout.tsx, app/page.tsx, app/globals.css | Done when: a full ration works by hand from CNIC to slip, and a refresh keeps the data.
- [x] 5 (All): Final checks. | Files: specs/03-distribution/* | Done when: `npm test` and `npm run build` pass, all tasks are ticked, and the spec status is Done.
