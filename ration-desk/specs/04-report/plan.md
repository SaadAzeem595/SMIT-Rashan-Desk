# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build `getMonthlyReport` inside the desk. It reads the saved rations, counts them by month and area, adds up the items, and walks the families in registration order for the not-served list. A small pure helper turns a report into CSV text. The `/report` page loads the saved data, asks for a month, shows the four parts, and downloads the CSV.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `getMonthlyReport` |
| tests/04-report.test.ts | new | one test for every acceptance criterion |
| app/report-csv.ts | new | turns a report into CSV text |
| app/report/page.tsx | new | month picker, four report parts, download button |
| app/layout.tsx | changed | add Report to the menu |
| app/page.tsx | changed | link to the Report page |
| app/globals.css | changed | styles for the report summary and download button |

## 3. Data
The report is calculated from the saved rations. Nothing extra is saved:
```json
{
  "familiesServed": 2,
  "byArea": { "Naya Nazimabad": 0, "Orangi": 1, "Korangi": 0, "Lyari": 1, "Malir": 0 },
  "stockUsed": { "flour": 20, "rice": 10, "sugar": 4, "oil": 4, "daal": 4 },
  "notServed": ["42101-2222222-2"]
}
```
- The month is written like "2026-12" and compared with the first 7 characters of each ration date.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport | month: string | familiesServed, byArea, stockUsed, notServed | R22–R25 |
| buildReportCsv | report, not-served families | CSV text | R26 |
| csvCell (private) | value | safe CSV cell with quotes | R26-b |
| monthOf (private) | date | first 7 characters | R22 |

## 5. Screens
`/report` has:
- A month picker, starting with the current month.
- A large line with the number of families served.
- A table of families served by area (all 5 areas).
- A table of stock used (all 5 items, with units).
- A list of eligible families not served, with name, masked CNIC and area.
- A **Download CSV** button.
- A menu with Home, Families, Stock, Distribution and Report.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: only the chosen month is counted | R22-a | tests/04-report.test.ts |
| R22-b: a month with no rations has 0 served | R22-b | tests/04-report.test.ts |
| R23-a: every area appears in the report | R23-a | tests/04-report.test.ts |
| R23-b: the area counts are correct | R23-b | tests/04-report.test.ts |
| R24-a: the stock used is added up | R24-a | tests/04-report.test.ts |
| R24-b: every item appears in the report | R24-b | tests/04-report.test.ts |
| R25-a: eligible families not served are listed in order | R25-a | tests/04-report.test.ts |
| R25-b: review and not-eligible families are not listed | R25-b | tests/04-report.test.ts |
| R25-c: last month's ration does not count for this month | R25-c | tests/04-report.test.ts |
| R26-a: the CSV has the four labelled sections | R26-a | tests/04-report.test.ts |
| R26-b: a name with a comma is quoted in the CSV | R26-b | tests/04-report.test.ts |
| E4-a: a badly written month gives an empty report | E4-a | tests/04-report.test.ts |
| C4-a: saved data gives the same report | C4-a | tests/04-report.test.ts |

## 7. Risks
- Counting a ration in the wrong month. The month is compared as text "YYYY-MM" on the date.
- Forgetting an area or an item with 0. Every table starts empty with all five keys.
- Listing a review family as not served. The filter checks `status === "eligible"` only.
- A CSV breaking on a comma. Every cell goes through the same quoting helper.
