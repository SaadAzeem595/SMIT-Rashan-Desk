# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1–R10, C-a, C-b): Write `tests/01-families.test.ts` with one test for every acceptance criterion. | Files: tests/01-families.test.ts | Done when: `npm test` shows every new test failing with "Not built yet".
- [x] 2 (R9): Build `maskCnic`, the empty desk data, `getData` and `createRationDesk` (load saved data with a deep copy). | Files: lib/ration-desk.ts | Done when: R9-a and R9-b pass.
- [x] 3 (R1–R4, R10, C-a, C-b): Add `registerFamily` with the checks for name, CNIC, phone and area; refuse with a clear message and save nothing. | Files: lib/ration-desk.ts | Done when: R1, R2, R3, R4, R10, C-a and C-b tests pass.
- [x] 4 (R5, R6): Add the checks for members and income (whole numbers, limits). | Files: lib/ration-desk.ts | Done when: R5 and R6 tests pass.
- [x] 5 (R7, R8): Refuse a duplicate CNIC and calculate the status from income per person. | Files: lib/ration-desk.ts | Done when: R7 and R8 tests pass.
- [x] 6 (Feature 1 screen): Build the `/families` page with the form, status message, family list with masked CNICs, localStorage and the menu. | Files: app/families/page.tsx, app/layout.tsx, app/page.tsx, app/globals.css | Done when: the page works by hand and a refresh keeps the list.
- [x] 7 (All): Final checks. | Files: specs/01-families/* | Done when: `npm test` and `npm run build` pass, all tasks are ticked, and the spec status is Done.
