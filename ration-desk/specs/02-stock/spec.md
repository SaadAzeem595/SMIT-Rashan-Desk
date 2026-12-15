# Spec: Stock

- Feature: 02 Stock
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Stock runs out without warning, so families are refused on distribution day. The desk needs to record stock when it arrives, see the current amount of each item, and get a clear warning before an item runs too low.

## 2. User stories
- As a volunteer, I want to add the stock that arrives, so that the desk knows what is in the store.
- As a volunteer, I want to see the current amount of every item, so that I can plan the next distribution.
- As a volunteer, I want a warning that names the low items, so that we can buy more before they run out.

## 3. Rules
- R11: The desk keeps 5 items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Stock starts at 0 for every item.
- R12: A volunteer adds stock when it arrives. The quantity must be a whole number above 0.
- R13: Each family gets a package based on its size:
  - Small, for 1 to 4 members: 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal.
  - Large, for 5 or more members: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal.
- R14: An item is "running low" when its stock is below the Large package amount for that item: below 20 flour, below 10 rice, below 4 sugar, below 4 oil, below 4 daal. Exactly at that amount is not low.
- R15: Stock can never go below 0. A refused addition changes nothing.

## 4. Acceptance criteria
- R11-a: Given a new, empty desk, when we read the stock, then every item is 0.
- R11-b: Given a new, empty desk, when we read the stock, then it has exactly the five items flour, rice, sugar, oil and daal.
- R12-a: Given a new desk, when we add 50 of rice, then it is accepted and rice is 50.
- R12-b: Given a new desk, when we add 0 of rice, then it is refused and rice stays 0.
- R12-c: Given a new desk, when we add -5 of rice, then it is refused and rice stays 0.
- R12-d: Given a new desk, when we add 2.5 of rice, then it is refused and rice stays 0.
- R12-e: Given a new desk, when we add 10 of an unknown item "ghee", then it is refused and every item stays 0.
- R12-f: Given rice is 10, when we add 5 more rice, then rice is 15.
- R13-a: Given a family of 4 members, when we ask for its package, then it is Small with 10 flour, 5 rice, 2 sugar, 2 oil and 2 daal.
- R13-b: Given a family of 5 members, when we ask for its package, then it is Large with 20 flour, 10 rice, 4 sugar, 4 oil and 4 daal.
- R13-c: Given a family of 1 member, when we ask for its package, then it is Small.
- R13-d: Given a family of 20 members, when we ask for its package, then it is Large.
- R14-a: Given a new desk (every item is 0), when we ask for the low items, then all five items are named.
- R14-b: Given flour 20, rice 10, sugar 4, oil 4 and daal 4 (exactly at the low level), when we ask for the low items, then the answer is empty.
- R14-c: Given flour 19 and every other item at its low level, when we ask for the low items, then only "flour" is named.
- R14-d: Given rice 9 and oil 3, when we ask for the low items, then "rice" and "oil" are named, in that order.
- R15-a: Given a new desk, when we try to add -5 of flour, then it is refused and flour stays 0, never below 0.
- R15-b: Given flour is 50, when we try to add -20 of flour, then it is refused and flour stays 50.
- C2-a: Given saved stock data, when a new desk is made from it, then the amounts are still the same.
- C2-b: Given two desks made separately, when stock is added to one, then the other desk still has 0.

## 5. Edge cases
- Quantity 0, -5 or 2.5: refused, and the stock does not change.
- An unknown item, like "ghee": refused, and no item changes.
- Exactly at the low level (20 / 10 / 4 / 4 / 4): not low.
- One below the low level (19 / 9 / 3 / 3 / 3): low.
- A new desk has 0 of every item, so all five are low at the start.
- Adding stock twice adds the two amounts together.

## 6. Not included
- Taking stock out outside a ration (only distribution takes stock in Feature 3).
- Editing or deleting an old stock entry.
- A stock history or a list of who added what.
- Expiry dates for items.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item "running low"? | Below the Large package amount: flour under 20, rice under 10, sugar under 4, oil under 4, daal under 4. Exactly at that amount is not low. |

## 8. Change log
- v1 (2026-12-12): first version
