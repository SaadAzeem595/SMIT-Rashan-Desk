# Spec: Distribution day

- Feature: 03 Distribution day
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day a volunteer hands over one package per family. Today the paper register lets a family collect twice and lets the store go negative. The desk needs one screen that checks the family, takes the right package from the stock, and gives a slip number as proof.

## 2. User stories
- As a volunteer, I want to enter a CNIC and give the ration, so that each family gets its monthly package.
- As a volunteer, I want a clear reason when a family cannot get ration, so that I can explain it politely.
- As a volunteer, I want a slip with a number, the family and the amounts, so that the family has proof and we can count rations later.

## 3. Rules
- R16: Only eligible families get ration. A family on review or not eligible is refused with a clear message.
- R17: A CNIC that is not registered is refused.
- R18: A family gets ration only once in a calendar month. A new month starts on the 1st.
- R19: The family gets the package for its size (Small or Large). If any item in the package is not enough, the whole ration is refused and nothing changes.
- R20: Giving ration reduces the stock by the package amounts.
- R21: Every ration gets a slip number in the form RD-YYYY-MM-NNNN, for example RD-2026-12-0001. The number counts the rations in that month. A refused try does not use a number.

## 4. Acceptance criteria
- R16-a: Given a registered family on review and full stock, when we give ration, then it is refused with a clear message, no ration is saved, and the stock does not change.
- R16-b: Given a registered family that is not eligible and full stock, when we give ration, then it is refused and nothing changes.
- R17-a: Given a CNIC that is not registered, when we give ration, then it is refused and nothing changes.
- R18-a: Given an eligible family got ration on 2026-12-05, when we try again on 2026-12-20, then it is refused and the stock does not change.
- R18-b: Given an eligible family got ration on 2026-12-31, when we give ration on 2027-01-01, then it is accepted.
- R19-a: Given a family of 4 members (Small) with enough stock, when we give ration, then the package is 10 flour, 5 rice, 2 sugar, 2 oil and 2 daal.
- R19-b: Given a family of 5 members (Large) with enough stock, when we give ration, then the package is 20 flour, 10 rice, 4 sugar, 4 oil and 4 daal.
- R19-c: Given a family of 4 members and only 9 flour (one short), when we give ration, then it is refused, no ration is saved, no slip is used, and every stock amount stays the same.
- R19-d: Given a family of 4 members and exactly 10 flour, 5 rice, 2 sugar, 2 oil and 2 daal, when we give ration, then it is accepted and every item becomes 0.
- R20-a: Given 50 of every item, when a Small ration is given, then the stock becomes 40 flour, 45 rice, 48 sugar, 48 oil and 48 daal.
- R21-a: Given the first ration of December 2026 on 2026-12-14, when we give it, then the slip is "RD-2026-12-0001".
- R21-b: Given one ration was already given in December 2026, when another eligible family gets ration, then its slip is "RD-2026-12-0002".
- R21-c: Given a refused try, when the next family gets ration, then its slip is still "RD-2026-12-0001".
- R21-d: Given the first ration of January 2027 on 2027-01-03, when we give it, then the slip is "RD-2027-01-0001".
- E-a: Given the date "14-12-2026", when we give ration, then it is refused because the date must look like 2026-12-14, and nothing changes.
- C3-a: Given saved data after a ration, when a new desk is made from it, then the same family is refused again in the same month.
- C3-b: Given two desks made separately, when a ration is given on one, then the other desk still has its stock and its slip count.

## 5. Edge cases
- A family of 4 gets Small; a family of 5 gets Large. The limit shifts at 5 members.
- Stock exactly equal to the package amount: the ration is accepted and the stock becomes 0.
- One item one short: the whole ration is refused; the other items are not taken.
- A refused try never uses a slip number.
- The slip number starts again at 0001 in a new month.
- Checks run in this order: bad date, not registered, not eligible, already got ration this month, not enough stock.
- A family whose status is review is refused with a message that a supervisor must check it.

## 6. Not included
- Approving a review family (optional login level only).
- Cancelling or undoing a ration.
- Printing the slip on paper (the page shows it, the volunteer can copy or screenshot).
- Sending the slip by SMS or WhatsApp.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean? | One ration per calendar month. 31 December then 1 January is allowed. |
| What should a slip number look like? | RD-YYYY-MM-NNNN, for example RD-2026-12-0001. A refused try does not use a number. |

## 8. Change log
- v1 (2026-12-12): first version
