# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Put the stock rules in the desk beside the family rules, with the low levels and the two packages as private constants. Add one small shared helper for reading and saving the desk in the browser, so the Families and Stock pages use the same saved data. The `/stock` page is a client component that saves after every change.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `addStock`, `getStock`, `getLowStockItems`, `getPackage` and the low levels |
| tests/02-stock.test.ts | new | one test for every acceptance criterion |
| app/storage.ts | new | reads and saves the desk data in the browser |
| app/stock/page.tsx | new | add-stock form, stock table, low warning, package table |
| app/families/page.tsx | changed | use the shared storage helper |
| app/layout.tsx | changed | add Stock to the menu |
| app/page.tsx | changed | link to the Stock page |
| app/globals.css | changed | styles for the warning and the package tables |

## 3. Data
The stock is part of the same saved desk data:
```json
{
  "stock": { "flour": 40, "rice": 20, "sugar": 8, "oil": 8, "daal": 8 },
  "families": [],
  "rations": [],
  "slips": {}
}
```
- The low levels are not saved; they are fixed rules: flour 20, rice 10, sugar 4, oil 4, daal 4.
- The two packages are fixed rules too, not saved.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock | item: string, quantity: number | `{ ok: true }` or `{ ok: false, error }` | R12, R15 |
| getStock | — | amount of every item | R11 |
| getLowStockItems | — | list of low items, in item order | R14 |
| getPackage | members: number | package size and the 5 amounts | R13 |
| getPackageSize (private) | members: number | "small" or "large" | R13 |
| LOW_LEVELS (private) | — | the low amount for each item | R14 |

## 5. Screens
`/stock` has:
- A form: item (list of the 5 items) and quantity, and an **Add stock** button.
- A table: every item with its amount and unit (kg or litres).
- A warning box that names every low item; it is hidden when nothing is low.
- A small table of the two packages for the volunteer.
- A menu with Home, Families and Stock.
- Data is saved in the browser, so a refresh keeps the stock.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk starts with 0 of every item | R11-a | tests/02-stock.test.ts |
| R11-b: the stock has exactly the five items | R11-b | tests/02-stock.test.ts |
| R12-a: adding 50 rice is accepted | R12-a | tests/02-stock.test.ts |
| R12-b: adding 0 is refused | R12-b | tests/02-stock.test.ts |
| R12-c: adding -5 is refused | R12-c | tests/02-stock.test.ts |
| R12-d: adding 2.5 is refused | R12-d | tests/02-stock.test.ts |
| R12-e: an unknown item is refused | R12-e | tests/02-stock.test.ts |
| R12-f: two additions add together | R12-f | tests/02-stock.test.ts |
| R13-a: 4 members get the Small package | R13-a | tests/02-stock.test.ts |
| R13-b: 5 members get the Large package | R13-b | tests/02-stock.test.ts |
| R13-c: 1 member gets the Small package | R13-c | tests/02-stock.test.ts |
| R13-d: 20 members get the Large package | R13-d | tests/02-stock.test.ts |
| R14-a: a new desk has all five items low | R14-a | tests/02-stock.test.ts |
| R14-b: exactly at the low level is not low | R14-b | tests/02-stock.test.ts |
| R14-c: one below the level is low | R14-c | tests/02-stock.test.ts |
| R14-d: only the low items are named, in order | R14-d | tests/02-stock.test.ts |
| R15-a: stock never goes below 0 | R15-a | tests/02-stock.test.ts |
| R15-b: a refused take does not change stock | R15-b | tests/02-stock.test.ts |
| C2-a: saved stock can be loaded again | C2-a | tests/02-stock.test.ts |
| C2-b: two desks do not share stock | C2-b | tests/02-stock.test.ts |

## 7. Risks
- The low warning could be off by one. Tests use exactly the level and one below it.
- The stock could go negative if a later bad quantity is accepted. Every refusal checks the stock again in its test.
- The page could save over the families from Feature 1. Both pages use the same saved desk data, not separate keys.
