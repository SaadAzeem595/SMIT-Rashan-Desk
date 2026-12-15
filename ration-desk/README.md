# Ration Desk

**Live app:** (add your Vercel link here)

A web app for a welfare desk in Karachi. Volunteers register families, keep stock, give the monthly ration and read a monthly report. It replaces a paper register and WhatsApp, so a family cannot take ration twice and stock does not run out without warning.

## Features
- [x] Feature 1: Families
- [x] Feature 2: Stock
- [x] Feature 3: Distribution day
- [x] Feature 4: Monthly report
- [ ] Change 1 (waiting for the client card)
- [ ] Change 2 (waiting for the client card)
- [ ] Optional level 2: database
- [ ] Optional level 3: login

## Pages
- `/families` — register a family, see its status and the masked CNIC.
- `/stock` — add stock, see every item and the low-stock warning.
- `/distribution` — give one ration per family per month and get a slip number.
- `/report` — pick a month, see who was served and the stock used, and download a CSV.

## Rules in short
- A family is eligible up to Rs 8,000 per person, on review up to Rs 12,000, and not eligible above that.
- Items are low below the Large package amount: flour 20, rice 10, sugar 4, oil 4, daal 4.
- A family gets one ration in a calendar month. A slip looks like `RD-2026-12-0001`.
- Full CNICs are never shown on screen; they are masked like `42101-*******-1`.

## How to run it
```
npm install
npm run dev
```
Then open http://localhost:3000

The data is saved in this browser with localStorage, so it stays after a refresh. Use only made-up names, CNICs and phone numbers.

## How to run the tests
```
npm test
```
There are 83 tests. Every acceptance criterion in `specs/` has a test named with its ID, like `R8-a`.

## Made by
Saad Azeem, roll no. (add your roll no.), SMIT BootCamp 8.0
