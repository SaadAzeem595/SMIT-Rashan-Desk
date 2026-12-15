# Spec: Families

- Feature: 01 Families
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk writes every family in a paper register, so the same CNIC can be registered twice and nobody can tell who should get ration. Volunteers need one screen to register a family and see at once if it is eligible, needs a supervisor's review, or is not eligible.

## 2. User stories
- As a volunteer, I want to register a family with its details, so that it is in the system next month.
- As a volunteer, I want to see the status of a family at once, so that I know if it can get ration today.
- As a volunteer, I want to see the list of families with hidden CNICs, so that a family's full CNIC is not visible to everyone at the desk.

## 3. Rules
- R1: Every family needs the name of the head of the family. An empty name is refused.
- R2: The CNIC must look exactly like 42101-1234567-1: 5 digits, a dash, 7 digits, a dash, 1 digit.
- R3: The phone must be exactly 11 digits and start with 03, like 03001234567.
- R4: The area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income is the income of the whole family, in whole rupees. It can be 0 but not negative.
- R7: The same CNIC cannot be registered twice.
- R8: The status is decided by income per person (income divided by members):
  - up to Rs 8,000 per person: eligible;
  - more than Rs 8,000 and up to Rs 12,000: review (a supervisor must check, no ration yet);
  - more than Rs 12,000: not eligible.
- R9: Every saved CNIC is shown hidden as 42101-*******-1. The only place the full CNIC may appear is the box where the volunteer types it.
- R10: If any detail is wrong, nothing is saved and a clear message in simple words is shown.

## 4. Acceptance criteria
- R1-a: Given a new, empty desk, when we register a family with the name "   " (only spaces), then it is refused and no family is saved.
- R1-b: Given a new, empty desk, when we register "Rashid Ali" with all other details valid, then it is accepted and the family is found by its CNIC.
- R2-a: Given all other details valid, when the CNIC is "42101-1234567-1", then it is accepted.
- R2-b: Given all other details valid, when the CNIC is "4210112345671" (no dashes), then it is refused and nothing is saved.
- R2-c: Given all other details valid, when the CNIC is "4210-1234567-1" (only 4 digits first), then it is refused.
- R3-a: Given all other details valid, when the phone is "0300123456" (10 digits), then it is refused and nothing is saved.
- R3-b: Given all other details valid, when the phone is "04001234567" (11 digits but does not start with 03), then it is refused.
- R3-c: Given all other details valid, when the phone is "03001234567", then it is accepted.
- R4-a: Given all other details valid, when the area is "Gulshan", then it is refused.
- R4-b: Given all other details valid, when the area is "Naya Nazimabad", then it is accepted.
- R5-a: Given all other details valid, when members is 1, then it is accepted.
- R5-b: Given all other details valid, when members is 20, then it is accepted.
- R5-c: Given all other details valid, when members is 0, then it is refused.
- R5-d: Given all other details valid, when members is 21, then it is refused.
- R5-e: Given all other details valid, when members is 2.5, then it is refused.
- R6-a: Given 1 member, when the income is 0, then it is accepted and the status is eligible.
- R6-b: Given all other details valid, when the income is -1, then it is refused.
- R6-c: Given all other details valid, when the income is 2.5, then it is refused.
- R7-a: Given "42101-1234567-1" is already registered for Rashid Ali, when a second family tries to register with the same CNIC, then it is refused, the first family is unchanged, and the desk still holds one family.
- R8-a: Given 5 members and income 40,000 (Rs 8,000 each), when registered, then the status is eligible.
- R8-b: Given 1 member and income 8,000 (exactly Rs 8,000 each), when registered, then the status is eligible.
- R8-c: Given 1 member and income 8,001 (just above Rs 8,000 each), when registered, then the status is review.
- R8-d: Given 2 members and income 24,000 (exactly Rs 12,000 each), when registered, then the status is review.
- R8-e: Given 2 members and income 24,002 (Rs 12,001 each), when registered, then the status is not eligible.
- R8-f: Given 4 members and income 0, when registered, then the status is eligible.
- R9-a: Given the CNIC "42101-1234567-1", when it is hidden, then it shows as "42101-*******-1".
- R9-b: Given the CNIC "42201-7654321-9", when it is hidden, then it shows as "42201-*******-9".
- R10-a: Given a new, empty desk, when a registration has a bad CNIC, then the answer says it failed with a non-empty message and the desk holds no families.
- R10-b: Given one family is saved, when a second registration has a bad phone, then the desk still holds exactly one family.
- C-a: Given saved desk data, when a new desk is made from it, then the family is still found by its CNIC.
- C-b: Given two desks made separately, when a family is added to one, then the other desk does not have it.

## 5. Edge cases
- Income 0 with any number of members: accepted, status eligible.
- Exactly Rs 8,000 per person: eligible. Exactly Rs 12,000 per person: review. Both limits belong to the lower band.
- Members 2.5 or income 2.5: refused, because both must be whole numbers.
- A CNIC with spaces, like "42101 1234567 1": refused, because it does not match the shape.
- The same CNIC a second time: refused, and the first record is not changed.
- A "review" family stays review and gets no ration. Approving it is not part of this version.
- The name has spaces before or after it: the spaces are removed and the clean name is saved.

## 6. Not included
- Editing or deleting a family.
- Approving a "review" family (supervisor approval is only in the optional login level).
- Exporting the family list.
- Login and roles.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Does a "review" family stay on review forever? | Yes for this version. It stays review and gets no ration. Supervisor approval is only in the optional login level. |
| Are income and members always whole numbers? | Yes. Members is a whole number 1 to 20. Income is a whole number of rupees and can be 0. |

## 8. Change log
- v1 (2026-12-12): first version
