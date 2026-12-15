# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11–R15, C2): Write `tests/02-stock.test.ts` with one test for every acceptance criterion. | Files: tests/02-stock.test.ts | Done when: `npm test` shows every new test failing with "Not built yet".
- [x] 2 (R11, R12, R13, R15): Build `getStock`, `addStock` and `getPackage`, with the checks for item and quantity. | Files: lib/ration-desk.ts | Done when: R11, R12, R13 and R15 tests pass.
- [x] 3 (R14, C2): Build `getLowStockItems` and make sure saved stock loads again. | Files: lib/ration-desk.ts | Done when: R14 and C2 tests pass.
- [x] 4 (Feature 2 screen): Build the `/stock` page with the form, stock table, low warning, packages and shared browser storage. | Files: app/stock/page.tsx, app/storage.ts, app/families/page.tsx, app/layout.tsx, app/page.tsx, app/globals.css | Done when: the page works by hand, the warning shows and hides, and a refresh keeps the stock.
- [x] 5 (All): Final checks. | Files: specs/02-stock/* | Done when: `npm test` and `npm run build` pass, all tasks are ticked, and the spec status is Done.
