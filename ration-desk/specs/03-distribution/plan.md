# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build `distribute` inside the desk. It checks the date, finds the family, checks the status, checks the month and then checks every item before taking anything. The slip counter lives in the saved data, one count per month. The `/distribution` page calls the desk, shows the slip or the refusal, and saves after every accepted ration.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `distribute`, date check, slip number, stock deduction |
| tests/03-distribution.test.ts | new | one test for every acceptance criterion |
| app/distribution/page.tsx | new | CNIC and date form, slip card, stock and low warning |
| app/layout.tsx | changed | add Distribution to the menu |
| app/page.tsx | changed | link to the Distribution page |
| app/globals.css | changed | slip styles |

## 3. Data
A ration is added to the saved desk data, and the month counter goes up:
```json
{
  "rations": [
    {
      "cnic": "42101-1234567-1",
      "date": "2026-12-14",
      "slip": "RD-2026-12-0001",
      "packageSize": "small",
      "items": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
    }
  ],
  "slips": { "2026-12": 1 }
}
```
- The month is the first 7 characters of the date, like "2026-12".
- The number is the month count plus one, padded to 4 digits.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute | cnic: string, date: string | `{ ok: true, slip, package }` or `{ ok: false, error }` | R16–R21 |
| isValidDate (private) | date: string | true when it is a real YYYY-MM-DD date | E-a |
| formatSlip (private) | month, number | "RD-2026-12-0001" | R21 |
| getPackage | members | package size and amounts | R13, R19 |

## 5. Screens
`/distribution` has:
- A form: CNIC box, a date box (today by default) and a **Give ration** button.
- On success: a slip card with the slip number, family name, masked CNIC, area, date, package size and the 5 amounts.
- On refusal: a clear reason (not registered, not eligible, under review, already got ration this month, not enough stock).
- The current stock table and the low-stock warning, updated after every ration.
- A menu with Home, Families, Stock and Distribution.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: a review family is refused | R16-a | tests/03-distribution.test.ts |
| R16-b: a not-eligible family is refused | R16-b | tests/03-distribution.test.ts |
| R17-a: an unregistered CNIC is refused | R17-a | tests/03-distribution.test.ts |
| R18-a: a second ration in the same month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b: a new month is allowed | R18-b | tests/03-distribution.test.ts |
| R19-a: 4 members get the Small package | R19-a | tests/03-distribution.test.ts |
| R19-b: 5 members get the Large package | R19-b | tests/03-distribution.test.ts |
| R19-c: one item short refuses everything | R19-c | tests/03-distribution.test.ts |
| R19-d: exactly enough stock is accepted | R19-d | tests/03-distribution.test.ts |
| R20-a: a ration reduces the stock | R20-a | tests/03-distribution.test.ts |
| R21-a: the first slip of the month is 0001 | R21-a | tests/03-distribution.test.ts |
| R21-b: the second slip of the month is 0002 | R21-b | tests/03-distribution.test.ts |
| R21-c: a refused try does not use a slip | R21-c | tests/03-distribution.test.ts |
| R21-d: a new month starts again at 0001 | R21-d | tests/03-distribution.test.ts |
| E-a: a badly written date is refused | E-a | tests/03-distribution.test.ts |
| C3-a: saved data remembers the month | C3-a | tests/03-distribution.test.ts |
| C3-b: two desks do not share rations | C3-b | tests/03-distribution.test.ts |

## 7. Risks
- The stock could be taken before the check finishes. The code checks all items first, then takes.
- A refused try could increase the slip counter. The counter only changes after the stock is taken.
- The month could be read from the wrong place. Tests use 31 Dec then 1 Jan and two different months.
- The slip number could lose leading zeros. It is always padded to 4 digits.
