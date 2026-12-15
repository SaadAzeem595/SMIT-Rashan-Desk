# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build the family rules inside the existing desk in `lib/ration-desk.ts`, keeping all checks in small private helpers. The `/families` page is a client component: on mount it makes a desk from the data saved in the browser, and after every action it saves `desk.getData()` back. The page only shows what the desk returns.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `maskCnic`, desk state, `registerFamily`, `getFamily`, `getData` |
| tests/01-families.test.ts | new | one test for every acceptance criterion |
| app/families/page.tsx | new | registration form, status or error message, family list |
| app/layout.tsx | changed | small menu with links to the pages |
| app/page.tsx | changed | home page links to Families |
| app/globals.css | changed | simple form and table styles |

## 3. Data
The desk keeps all of its data in one plain object, so it is easy to save and load:
```json
{
  "families": [
    {
      "name": "Rashid Ali",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 20000,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 0, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 },
  "rations": [],
  "slips": {}
}
```
- `slips` counts slip numbers per month. It is unused in this feature but saved now so later features can rely on the shape.
- The full CNIC is stored; it is only ever shown through `maskCnic`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic | cnic: string | masked string | R9 |
| createRationDesk | saved?: DeskData | a desk (fresh or loaded) | C-a, C-b |
| registerFamily | input: FamilyInput | `{ ok: true, status }` or `{ ok: false, error }` | R1–R8, R10 |
| getFamily | cnic: string | Family or undefined | R7, C-a |
| getData | — | all desk data, ready to save | C-a |
| validateFamily (private) | input: FamilyInput | error text or null | R1–R6 |
| calculateStatus (private) | members, income | Status | R8 |
| emptyState (private) | — | fresh desk data | C-b |

## 5. Screens
`/families` has:
- A form: head of family name, CNIC, phone, area (list of the 5 areas), members, monthly income, and a **Register** button.
- After registering: a green message with the status (eligible, review, not eligible) or a red message with the error.
- A table of families: name, masked CNIC, area, members, status.
- A small menu at the top: Home, Families.
- Data is saved in the browser, so a refresh keeps the list.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: a name with only spaces is refused | R1-a | tests/01-families.test.ts |
| R1-b: a valid family is accepted and saved | R1-b | tests/01-families.test.ts |
| R2-a: a CNIC in the right shape is accepted | R2-a | tests/01-families.test.ts |
| R2-b: a CNIC without dashes is refused | R2-b | tests/01-families.test.ts |
| R2-c: a CNIC with 4 digits first is refused | R2-c | tests/01-families.test.ts |
| R3-a: a phone with 10 digits is refused | R3-a | tests/01-families.test.ts |
| R3-b: a phone not starting with 03 is refused | R3-b | tests/01-families.test.ts |
| R3-c: a valid 11-digit phone is accepted | R3-c | tests/01-families.test.ts |
| R4-a: an area outside the list is refused | R4-a | tests/01-families.test.ts |
| R4-b: Naya Nazimabad is accepted | R4-b | tests/01-families.test.ts |
| R5-a: 1 member is accepted | R5-a | tests/01-families.test.ts |
| R5-b: 20 members is accepted | R5-b | tests/01-families.test.ts |
| R5-c: 0 members is refused | R5-c | tests/01-families.test.ts |
| R5-d: 21 members is refused | R5-d | tests/01-families.test.ts |
| R5-e: 2.5 members is refused | R5-e | tests/01-families.test.ts |
| R6-a: income 0 is accepted | R6-a | tests/01-families.test.ts |
| R6-b: a negative income is refused | R6-b | tests/01-families.test.ts |
| R6-c: an income of 2.5 is refused | R6-c | tests/01-families.test.ts |
| R7-a: the same CNIC cannot be registered twice | R7-a | tests/01-families.test.ts |
| R8-a: Rs 8,000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b: exactly Rs 8,000 per person is eligible | R8-b | tests/01-families.test.ts |
| R8-c: Rs 8,001 per person is review | R8-c | tests/01-families.test.ts |
| R8-d: exactly Rs 12,000 per person is review | R8-d | tests/01-families.test.ts |
| R8-e: Rs 12,001 per person is not eligible | R8-e | tests/01-families.test.ts |
| R8-f: income 0 is eligible | R8-f | tests/01-families.test.ts |
| R9-a: a CNIC is masked in the middle | R9-a | tests/01-families.test.ts |
| R9-b: another CNIC is masked the same way | R9-b | tests/01-families.test.ts |
| R10-a: a bad registration saves nothing | R10-a | tests/01-families.test.ts |
| R10-b: a later bad registration adds nothing | R10-b | tests/01-families.test.ts |
| C-a: saved data can be loaded again | C-a | tests/01-families.test.ts |
| C-b: two desks do not share data | C-b | tests/01-families.test.ts |

## 7. Risks
- Hidden tests may check exact messages. We keep messages clear and simple, and tests only check `ok`, `status` and saved data.
- Reading the browser storage before the page is ready can cause a hydration error. The page reads it inside `useEffect`.
- Two desks could share the same arrays. `createRationDesk` always makes a deep copy of saved data.
- The full CNIC could leak into the list. Every place that shows a CNIC calls `maskCnic`.
