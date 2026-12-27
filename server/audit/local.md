# CareerForge Striver A2Z validation

JavaScript mutation tests. Seed 20261227, 500 random draws per problem before deduplication. No live verification.
Both references executed through the sheet submission builder. Proposed cases run locally. Native checking is simulated.

28 questions completed. Both references agreed on 13337 generated inputs including 13239 randomized cases. 7 incorrect submissions passed known baselines. 32 proposed additions across known baselines. The proposed suites rejected 64/64 selected incorrect solutions.

## A2Z coverage

28 of 402 questions have local mutation evidence (6.97%). 374 await mutation testing. No questions are fully verified.

229 questions have no private cases. The proposed additions would reduce that count to 203.

0 structural failures, 0 duplicate private task findings and 0 conflicting output findings. Exact comparisons cannot establish correctness of unchecked answers.

## Phase 4 review queue

- a2z-42 Maximum Consecutive Ones — capped passed. Proposed additions — 2.
- a2z-73 Aggressive Cows — capped passed. Proposed additions — 2.
- a2z-74 Book Allocation Problem — merge passed. Proposed additions — 1.
- a2z-79 Split array - largest sum — reorder passed. Proposed additions — 1.
- a2z-67 Matrix Median — middleRow passed. Proposed additions — 1.
- a2z-926 Fruit Into Baskets — topTwo passed. Proposed additions — 1.
- a2z-290 House robber — skipFirst passed. Proposed additions — 1.

Next pending IDs by fewest private cases, then fewest public cases — a2z-878, a2z-864, a2z-868, a2z-875, a2z-363, a2z-355, a2z-543, a2z-547, a2z-931, a2z-958.

All changes are local candidates. No production fixtures were modified.

## Mutation checks

| Problem | Existing public / private | Generated edge / adversarial / random / stress | Reference matches (generated) | Existing survivors | Proposed kills | Remaining |
|---|---|---|---|---|---|---|
| Book Allocation Problem (a2z-74) | 6 / 0 | 3 / 2 / 488 / 1 | 494 | merge | 4/4 | none |
| Aggressive Cows (a2z-73) | 7 / 0 | 2 / 2 / 498 / 1 | 503 | capped | 4/4 | none |
| Maximum Consecutive Ones (a2z-42) | 6 / 1 | 3 / 2 / 473 / 1 | 479 | capped | 4/4 | none |
| Kadane's Algorithm (a2z-29) | 6 / 2 | 3 / 2 / 498 / 1 | 504 | none | 4/4 | none |
| Find the smallest divisor (a2z-93) | 6 / 0 | 1 / 1 / 498 / 1 | 501 | none | 2/2 | none |
| Koko eating bananas (a2z-94) | 7 / 0 | 1 / 1 / 499 / 1 | 502 | none | 2/2 | none |
| Capacity to Ship Packages Within D Days (a2z-161) | 6 / 0 | 1 / 1 / 470 / 1 | 473 | none | 2/2 | none |
| Split array - largest sum (a2z-79) | 6 / 0 | 1 / 1 / 477 / 1 | 480 | reorder | 2/2 | none |
| Kth Missing Positive Number (a2z-600) | 6 / 0 | 1 / 1 / 496 / 1 | 499 | none | 2/2 | none |
| Kth element of 2 sorted arrays (a2z-76) | 6 / 0 | 1 / 1 / 500 / 1 | 503 | none | 2/2 | none |
| Matrix Median (a2z-67) | 6 / 0 | 1 / 1 / 487 / 1 | 490 | middleRow | 2/2 | none |
| Find row with maximum 1's (a2z-66) | 6 / 0 | 1 / 1 / 428 / 1 | 431 | none | 2/2 | none |
| Assign Cookies (a2z-541) | 7 / 0 | 1 / 1 / 499 / 1 | 502 | none | 2/2 | none |
| Max Consecutive Ones III (a2z-930) | 6 / 0 | 1 / 1 / 421 / 1 | 424 | none | 2/2 | none |
| Fruit Into Baskets (a2z-926) | 6 / 0 | 1 / 1 / 399 / 1 | 402 | topTwo | 2/2 | none |
| Binary Subarrays With Sum (a2z-923) | 6 / 0 | 1 / 1 / 437 / 1 | 440 | none | 2/2 | none |
| Count number of Nice subarrays (a2z-924) | 6 / 0 | 1 / 1 / 480 / 1 | 483 | none | 2/2 | none |
| Subarrays with K Different Integers (a2z-988) | 7 / 0 | 1 / 1 / 424 / 1 | 427 | none | 2/2 | none |
| Trapping Rainwater (a2z-965) | 6 / 0 | 1 / 1 / 483 / 1 | 486 | none | 2/2 | none |
| Largest rectangle in a histogram (a2z-959) | 6 / 0 | 1 / 1 / 485 / 1 | 488 | none | 2/2 | none |
| Frog Jump (a2z-288) | 6 / 0 | 1 / 1 / 470 / 1 | 473 | none | 2/2 | none |
| Maximum sum of non adjacent elements (a2z-291) | 6 / 0 | 1 / 1 / 472 / 1 | 475 | none | 2/2 | none |
| Best time to buy and sell stock (a2z-301) | 7 / 0 | 1 / 1 / 481 / 1 | 484 | none | 2/2 | none |
| Best time to buy and sell stock II (a2z-302) | 7 / 0 | 1 / 1 / 492 / 1 | 495 | none | 2/2 | none |
| Longest Increasing Subsequence (a2z-636) | 7 / 0 | 2 / 1 / 462 / 1 | 466 | none | 2/2 | none |
| House robber (a2z-290) | 7 / 0 | 2 / 1 / 464 / 1 | 468 | skipFirst | 2/2 | none |
| Frog jump with K distances (a2z-289) | 6 / 0 | 1 / 2 / 467 / 1 | 471 | none | 2/2 | none |
| Best time to buy and sell stock with transaction fees (a2z-305) | 7 / 0 | 1 / 1 / 491 / 1 | 494 | none | 2/2 | none |

## Book Allocation Problem

Both references passed 6 driver cases each. Largest generated array contains 10000 elements. Proposed suite has 6 visible and 1 private cases.

- merge — AC → WA, 59 generated failures excluding stress.
- sorted — WA → WA, 138 generated failures excluding stress.
- average — WA → WA, 385 generated failures excluding stress.
- largest — WA → WA, 318 generated failures excluding stress.

## Aggressive Cows

Both references passed 7 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 7 visible and 2 private cases.

- span — WA → WA, 353 generated failures excluding stress.
- average — WA → WA, 294 generated failures excluding stress.
- positive — WA → WA, 56 generated failures excluding stress.
- capped — AC → WA, 96 generated failures excluding stress.

## Maximum Consecutive Ones

Both references passed 7 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 6 visible and 3 private cases.

- total — WA → WA, 448 generated failures excluding stress.
- trailing — WA → WA, 392 generated failures excluding stress.
- capped — AC → WA, 1 generated failures excluding stress.
- leading — WA → WA, 412 generated failures excluding stress.

## Kadane's Algorithm

Both references passed 8 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 6 visible and 4 private cases.

- empty — WA → WA, 20 generated failures excluding stress.
- total — WA → WA, 461 generated failures excluding stress.
- positives — WA → WA, 443 generated failures excluding stress.
- largest — WA → WA, 418 generated failures excluding stress.

## Find the smallest divisor

Both references passed 6 driver cases each. Largest generated array contains 50000 elements. Proposed suite has 6 visible and 1 private cases.

- pooled — WA → WA, 318 generated failures excluding stress.
- peak — WA → WA, 475 generated failures excluding stress.

## Koko eating bananas

Both references passed 7 driver cases each. Largest generated array contains 10000 elements. Proposed suite has 7 visible and 1 private cases.

- pooled — WA → WA, 347 generated failures excluding stress.
- oneHour — WA → WA, 481 generated failures excluding stress.

## Capacity to Ship Packages Within D Days

Both references passed 6 driver cases each. Largest generated array contains 50000 elements. Proposed suite has 6 visible and 1 private cases.

- reorder — WA → WA, 131 generated failures excluding stress.
- average — WA → WA, 337 generated failures excluding stress.

## Split array - largest sum

Both references passed 6 driver cases each. Largest generated array contains 10000 elements. Proposed suite has 6 visible and 1 private cases.

- reorder — AC → WA, 129 generated failures excluding stress.
- average — WA → WA, 336 generated failures excluding stress.

## Kth Missing Positive Number

Both references passed 6 driver cases each. Largest generated array contains 1000 elements. Proposed suite has 6 visible and 1 private cases.

- after — WA → WA, 495 generated failures excluding stress.
- ignorePrefix — WA → WA, 330 generated failures excluding stress.

## Kth element of 2 sorted arrays

Both references passed 6 driver cases each. Largest generated array contains 20000 elements. Proposed suite has 6 visible and 1 private cases.

- concatenate — WA → WA, 355 generated failures excluding stress.
- unique — WA → WA, 256 generated failures excluding stress.

## Matrix Median

Both references passed 6 driver cases each. Largest generated array contains 998001 elements. Proposed suite has 6 visible and 1 private cases.

- center — WA → WA, 294 generated failures excluding stress.
- middleRow — AC → WA, 123 generated failures excluding stress.

## Find row with maximum 1's

Both references passed 6 driver cases each. Largest generated array contains 10000 elements. Proposed suite has 6 visible and 2 private cases.

- lastTie — WA → WA, 189 generated failures excluding stress.
- zeroDefault — WA → WA, 10 generated failures excluding stress.

## Assign Cookies

Both references passed 7 driver cases each. Largest generated array contains 60000 elements. Proposed suite has 7 visible and 1 private cases.

- count — WA → WA, 166 generated failures excluding stress.
- strict — WA → WA, 125 generated failures excluding stress.

## Max Consecutive Ones III

Both references passed 6 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 6 visible and 1 private cases.

- disconnected — WA → WA, 109 generated failures excluding stress.
- oneFlip — WA → WA, 351 generated failures excluding stress.

## Fruit Into Baskets

Both references passed 6 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 6 visible and 1 private cases.

- prefix — WA → WA, 216 generated failures excluding stress.
- topTwo — AC → WA, 296 generated failures excluding stress.

## Binary Subarrays With Sum

Both references passed 6 driver cases each. Largest generated array contains 30000 elements. Proposed suite has 6 visible and 1 private cases.

- prefixOnly — WA → WA, 219 generated failures excluding stress.
- noPadding — WA → WA, 225 generated failures excluding stress.

## Count number of Nice subarrays

Both references passed 6 driver cases each. Largest generated array contains 50000 elements. Proposed suite has 6 visible and 1 private cases.

- prefixOnly — WA → WA, 186 generated failures excluding stress.
- noPadding — WA → WA, 202 generated failures excluding stress.

## Subarrays with K Different Integers

Both references passed 7 driver cases each. Largest generated array contains 20000 elements. Proposed suite has 7 visible and 1 private cases.

- fixed — WA → WA, 195 generated failures excluding stress.
- prefixOnly — WA → WA, 210 generated failures excluding stress.

## Trapping Rainwater

Both references passed 6 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 6 visible and 1 private cases.

- endpoints — WA → WA, 364 generated failures excluding stress.
- neighbors — WA → WA, 340 generated failures excluding stress.

## Largest rectangle in a histogram

Both references passed 6 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 6 visible and 1 private cases.

- tallest — WA → WA, 409 generated failures excluding stress.
- whole — WA → WA, 402 generated failures excluding stress.

## Frog Jump

Both references passed 6 driver cases each. Largest generated array contains 10000 elements. Proposed suite has 6 visible and 1 private cases.

- walk — WA → WA, 374 generated failures excluding stress.
- direct — WA → WA, 283 generated failures excluding stress.

## Maximum sum of non adjacent elements

Both references passed 6 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 6 visible and 1 private cases.

- fixedParity — WA → WA, 158 generated failures excluding stress.
- circular — WA → WA, 209 generated failures excluding stress.

## Best time to buy and sell stock

Both references passed 7 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 7 visible and 1 private cases.

- ignoreOrder — WA → WA, 208 generated failures excluding stress.
- unlimited — WA → WA, 362 generated failures excluding stress.

## Best time to buy and sell stock II

Both references passed 7 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 7 visible and 1 private cases.

- oneTrade — WA → WA, 386 generated failures excluding stress.
- endpoints — WA → WA, 431 generated failures excluding stress.

## Longest Increasing Subsequence

Both references passed 7 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 7 visible and 1 private cases.

- unique — WA → WA, 387 generated failures excluding stress.
- nondecreasing — WA → WA, 121 generated failures excluding stress.

## House robber

Both references passed 7 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 7 visible and 1 private cases.

- linear — WA → WA, 184 generated failures excluding stress.
- skipFirst — AC → WA, 189 generated failures excluding stress.

## Frog jump with K distances

Both references passed 6 driver cases each. Largest generated array contains 10000 elements. Proposed suite has 6 visible and 1 private cases.

- alwaysTwo — WA → WA, 264 generated failures excluding stress.
- direct — WA → WA, 154 generated failures excluding stress.

## Best time to buy and sell stock with transaction fees

Both references passed 7 driver cases each. Largest generated array contains 100000 elements. Proposed suite has 7 visible and 1 private cases.

- ignoreFee — WA → WA, 366 generated failures excluding stress.
- chargeOnce — WA → WA, 222 generated failures excluding stress.

Failures logged in this run — 0
