# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month nobody knows how many families were helped or how much stock was used. The supervisor needs one report for a chosen month: families served, served by area, stock used, and who is still waiting. The report can be downloaded as a CSV file for Excel.

## 2. User stories
- As a supervisor, I want to see how many families got ration in a month, so that I can report to the committee.
- As a supervisor, I want to see the count for every area, so that I know where the need is.
- As a supervisor, I want to see how much of each item was used, so that I can plan next month's buying.
- As a supervisor, I want the list of eligible families who did not get ration, so that we can call them.
- As a supervisor, I want to download the report, so that I can open it in Excel.

## 3. Rules
- R22: The report shows how many families got ration in the chosen month.
- R23: The report shows how many families got ration in each of the five areas, including areas with 0.
- R24: The report shows how much of each of the five items was used in the chosen month, including items with 0.
- R25: The report lists the eligible families who did not get ration in the chosen month, in the order they were registered.
- R26: The report can be downloaded as a CSV file with four labelled sections: families served, served by area, stock used, and eligible families not served. The numbers in the file are the same as on the screen.

## 4. Acceptance criteria
- R22-a: Given two families got ration in December 2026 and one in November 2026, when we ask for the December report, then families served is 2.
- R22-b: Given no rations at all, when we ask for the December report, then families served is 0.
- R23-a: Given any report, when we look at the area table, then all five areas are there, even the ones with 0.
- R23-b: Given one family in Orangi and one in Lyari got ration, when we ask for that month, then Orangi is 1, Lyari is 1 and the other areas are 0.
- R24-a: Given a Small ration (10 flour, 5 rice, 2 sugar, 2 oil, 2 daal) was given in December, when we ask for December, then stock used is exactly those amounts.
- R24-b: Given any report, when we look at the stock table, then all five items are there, even the ones with 0 used.
- R25-a: Given three eligible families and only one got ration, when we ask for that month, then the other two are listed in the order they were registered.
- R25-b: Given a review family and a not-eligible family, when we ask for the report, then neither of them is in the not-served list.
- R25-c: Given a family got ration in November and not in December, when we ask for December, then it is in the not-served list.
- R26-a: Given the December report, when we build the CSV, then it has the four labelled sections and the same numbers as the screen.
- R26-b: Given a family name with a comma, when we build the CSV, then the name is wrapped in quotes so the file still opens correctly.
- E4-a: Given a month written badly, like "not-a-month", when we ask for the report, then every number is 0 and nothing crashes.
- C4-a: Given saved data, when a new desk is made from it, then its report for the month is the same.

## 5. Edge cases
- A month with no rations: 0 families served, every area 0, every item 0, and all eligible families are not served.
- Rations from another month never count in this month.
- A family served in November but not December is listed as not served in December.
- Review and not-eligible families are never in the not-served list.
- A name or area with a comma: the CSV puts quotes around it.
- The CSV file opens in Excel with one row per line and the same numbers as the screen.

## 6. Not included
- Charts or graphs.
- Reports for more than one month at a time.
- Sending the report by email or WhatsApp.
- Changing data from the report page.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What should the CSV report contain? | Four labelled sections: families served, served by area, stock used, and eligible families not served. |

## 8. Change log
- v1 (2026-12-12): first version
