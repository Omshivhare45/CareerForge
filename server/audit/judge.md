# CareerForge Striver A2Z judge audit

- publicSuitesCrossChecked — 169
- records — 402
- repairs — 168
- withoutHidden — 0
- publicComparisonChecks — 2558
- liveProbes — 15
- sheetWithoutHidden — 0
- missingConstraints — 0
- publicReferenceDisagreements — 0
- Verified — 0
- Partially Verified — 402
- Failed Validation — 0
- Pending Validation — 0

Each record is a canonical Striver A2Z ID. Existing probe evidence is historical. Partial means structural checks only unless live evidence is listed. Null means unknown. Edge tags describe public inputs. Sheet memory limits refer to native stress cases.

## Queue evidence

OnlineCompiler with isolated queue storage. Visible figures are submission response fields. Elapsed milliseconds include queue and network overhead. Private timings and peak memory are unavailable here. A matching plan fingerprint allows a recorded run to be reused. Provider changes require fresh runs.

| Probe | Verdict | Passed | Visible runtime | Visible memory | Elapsed ms |
|---|---|---|---|---|---|
a2z-946/C++/compilation | CE | 0/12 | 0.000s | 0 KB | 1504
a2z-946/C++/exception | RTE | 0/12 | 0.025s | 6952 KB | 1144
a2z-946/C++/wrongType | CE | 0/12 | 0.000s | 0 KB | 1006
a2z-946/C++/malformed | WA | 0/12 | 0.032s | 7380 KB | 1285
a2z-946/C++/infinite | TLE | 0/12 | 2.021s | 0 KB | 3202
a2z-946/C++/optimized | AC | 12/12 | 0.233s | 7376 KB | 12970
a2z-946/C++/alternative | AC | 12/12 | 0.215s | 7224 KB | 12091
a2z-946/C++/incorrect | WA | 0/12 | 0.026s | 6632 KB | 1256
a2z-946/C++/exchange | TLE | 8/12 | 0.176s | 7628 KB | 12730
a2z-946/C++/bubble | TLE | 8/12 | 0.175s | 7764 KB | 12261
a2z-946/C++/selection | TLE | 8/12 | 0.195s | 7752 KB | 18833
a2z-946/C++/poorPivot | AC | 12/12 | 0.215s | 7704 KB | 14355
a2z-946/Java/alternative | AC | 12/12 | 5.175s | 243876 KB | 14113
a2z-946/Python/alternative | AC | 12/12 | 0.434s | 17508 KB | 7161
a2z-946/JavaScript/alternative | AC | 12/12 | 0.448s | 132396 KB | 6619

Quick Sorting and Heap Sort use four 100,000-element cases. The compact transport uses only 26 distinct values. This limits pivot diversity. A passing last-pivot implementation does not establish a worst-case bound.

## Remaining work

Review missing oracles, statement constraints, output equivalence and driver compatibility. Calibrate limits in the provider before qualification. Public fixtures and driver generation alone cannot establish correctness.

| ID | Problem | Public / hidden | Status | Findings |
|---|---|---|---|---|
a2z-401 | Pattern 1 | 5 / 1 | Partially Verified | No native stress suite
a2z-412 | Pattern 2 | 5 / 1 | Partially Verified | No native stress suite
a2z-416 | Pattern 3 | 5 / 1 | Partially Verified | No native stress suite
a2z-417 | Pattern 4 | 5 / 1 | Partially Verified | No native stress suite
a2z-418 | Pattern 5 | 5 / 1 | Partially Verified | No native stress suite
a2z-419 | Pattern 6 | 5 / 1 | Partially Verified | No native stress suite
a2z-420 | Pattern 7 | 5 / 1 | Partially Verified | No native stress suite
a2z-421 | Pattern 8 | 5 / 1 | Partially Verified | No native stress suite
a2z-422 | Pattern 9 | 5 / 1 | Partially Verified | No native stress suite
a2z-402 | Pattern 10 | 5 / 1 | Partially Verified | No native stress suite
a2z-403 | Pattern 11 | 5 / 1 | Partially Verified | No native stress suite
a2z-404 | Pattern 12 | 5 / 1 | Partially Verified | No native stress suite
a2z-405 | Pattern 13 | 5 / 1 | Partially Verified | No native stress suite
a2z-406 | Pattern 14 | 5 / 1 | Partially Verified | No native stress suite
a2z-407 | Pattern 15 | 5 / 1 | Partially Verified | No native stress suite
a2z-408 | Pattern 16 | 5 / 1 | Partially Verified | No native stress suite
a2z-409 | Pattern 17 | 5 / 1 | Partially Verified | No native stress suite
a2z-410 | Pattern 18 | 5 / 1 | Partially Verified | No native stress suite
a2z-411 | Pattern 19 | 5 / 1 | Partially Verified | No native stress suite
a2z-413 | Pattern 20 | 5 / 1 | Partially Verified | No native stress suite
a2z-414 | Pattern 21 | 5 / 1 | Partially Verified | No native stress suite
a2z-415 | Pattern 22 | 5 / 1 | Partially Verified | No native stress suite
a2z-367 | Count all Digits of a Number | 7 / 1 | Partially Verified | No native stress suite
a2z-368 | Count number of odd digits in a number | 7 / 1 | Partially Verified | No native stress suite
a2z-376 | Reverse a number | 7 / 1 | Partially Verified | No native stress suite
a2z-374 | Palindrome Number | 7 / 2 | Partially Verified | No native stress suite
a2z-375 | Return the Largest Digit in a Number | 7 / 1 | Partially Verified | No native stress suite
a2z-371 | Factorial of a given number | 5 / 1 | Partially Verified | No native stress suite
a2z-366 | Check if the Number is Armstrong | 7 / 1 | Partially Verified | No native stress suite
a2z-364 | Check for Perfect Number | 7 / 1 | Partially Verified | No native stress suite
a2z-365 | Check for Prime Number | 7 / 2 | Partially Verified | No native stress suite
a2z-369 | Count of Prime Numbers till N | 6 / 1 | Partially Verified | No native stress suite
a2z-372 | GCD of Two Numbers | 7 / 2 | Partially Verified | No native stress suite
a2z-373 | LCM of two numbers | 7 / 1 | Partially Verified | No native stress suite
a2z-370 | Divisors of a Number | 6 / 2 | Partially Verified | No native stress suite
a2z-343 | Sum of Array Elements | 7 / 1 | Partially Verified | No native stress suite
a2z-341 | Count of odd numbers in Array | 7 / 1 | Partially Verified | No native stress suite
a2z-340 | Check if the Array is Sorted I | 7 / 1 | Partially Verified | No native stress suite
a2z-342 | Reverse an array | 7 / 1 | Partially Verified | No native stress suite
a2z-344 | Highest Occurring Element in an Array | 7 / 2 | Partially Verified | No native stress suite
a2z-345 | Second Highest Occurring Element | 7 / 2 | Partially Verified | No native stress suite
a2z-346 | Sum of Highest and Lowest Frequency | 7 / 2 | Partially Verified | No native stress suite
a2z-397 | Reverse a String II | 8 / 1 | Partially Verified | No native stress suite
a2z-396 | Palindrome Check | 8 / 2 | Partially Verified | No native stress suite
a2z-394 | Largest Odd Number in a String | 7 / 2 | Partially Verified | No native stress suite
a2z-395 | Longest Common Prefix | 6 / 1 | Partially Verified | No native stress suite
a2z-393 | Isomorphic Strings | 6 / 2 | Partially Verified | No native stress suite
a2z-398 | Rotate String | 6 / 1 | Partially Verified | No native stress suite
a2z-400 | Valid Anagram | 6 / 3 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-399 | Sort Characters by Frequency | 8 / 1 | Partially Verified | No native stress suite
a2z-386 | Sum of First N Numbers | 5 / 1 | Partially Verified | No native stress suite
a2z-380 | Factorial of a Given Number | 5 / 2 | Partially Verified | No native stress suite
a2z-384 | Sum of Array Elements II | 6 / 1 | Partially Verified | No native stress suite
a2z-383 | Reverse a String I | 8 / 1 | Partially Verified | No native stress suite
a2z-378 | Check if String is Palindrome or Not | 8 / 2 | Partially Verified | No native stress suite
a2z-377 | Check if a Number is Prime or Not | 7 / 2 | Partially Verified | No native stress suite
a2z-382 | Reverse an array 2 | 6 / 1 | Partially Verified | No native stress suite
a2z-379 | Check if the Array is Sorted II | 6 / 1 | Partially Verified | No native stress suite
a2z-385 | Sum of Digits in a Given Number | 7 / 1 | Partially Verified | No native stress suite
a2z-381 | Fibonacci Number | 7 / 2 | Partially Verified | No native stress suite
a2z-947 | Selection Sort | 8 / 2 | Partially Verified | No native stress suite
a2z-943 | Bubble Sort | 8 / 2 | Partially Verified | No native stress suite
a2z-944 | Insertion Sorting | 8 / 2 | Partially Verified | No native stress suite
a2z-945 | Merge Sorting | 8 / 5 | Partially Verified | 
a2z-946 | Quick Sorting | 8 / 4 | Partially Verified | poorPivot passed within limits
a2z-41 | Linear Search | 6 / 1 | Partially Verified | No native stress suite
a2z-38 | Largest Element | 6 / 2 | Partially Verified | No native stress suite
a2z-43 | Second Largest Element | 6 / 2 | Partially Verified | No native stress suite
a2z-42 | Maximum Consecutive Ones | 6 / 3 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-40 | Left Rotate Array by One | 6 / 1 | Partially Verified | No native stress suite
a2z-39 | Left Rotate Array by K Places | 5 / 1 | Partially Verified | No native stress suite
a2z-46 | Move Zeros to End | 6 / 1 | Partially Verified | No native stress suite
a2z-47 | Remove duplicates from sorted array | 6 / 1 | Partially Verified | No native stress suite
a2z-44 | Find missing number | 6 / 1 | Partially Verified | No native stress suite
a2z-48 | Union of two sorted arrays | 6 / 1 | Partially Verified | No native stress suite
a2z-45 | Intersection of two sorted arrays | 7 / 1 | Partially Verified | No native stress suite
a2z-22 | Majority Element-I | 6 / 1 | Partially Verified | No native stress suite
a2z-30 | Leaders in an Array | 6 / 1 | Partially Verified | No native stress suite
a2z-34 | Rearrange array elements by sign | 6 / 1 | Partially Verified | No native stress suite
a2z-33 | Print the matrix in spiral manner | 6 / 2 | Partially Verified | No native stress suite
a2z-813 | Pascal's Triangle I | 6 / 1 | Partially Verified | No native stress suite
a2z-812 | Pascal's Triangle II | 6 / 2 | Partially Verified | No native stress suite
a2z-32 | Pascal's Triangle III | 5 / 2 | Partially Verified | No native stress suite
a2z-35 | Rotate matrix by 90 degrees | 5 / 1 | Partially Verified | No native stress suite
a2z-911 | Set Matrix Zeroes | 6 / 1 | Partially Verified | No native stress suite
a2z-37 | Two Sum | 6 / 1 | Partially Verified | No native stress suite
a2z-27 | 3 Sum | 6 / 1 | Partially Verified | No native stress suite
a2z-28 | 4 Sum | 6 / 1 | Partially Verified | No native stress suite
a2z-36 | Sort an array of 0's 1's and 2's | 6 / 1 | Partially Verified | No native stress suite
a2z-29 | Kadane's Algorithm | 6 / 4 | Partially Verified | Public answers need independent verification
a2z-31 | Next Permutation | 5 / 2 | Partially Verified | No native stress suite
a2z-23 | Majority Element-II | 6 / 2 | Partially Verified | No native stress suite
a2z-21 | Find the repeating and missing number | 6 / 1 | Partially Verified | No native stress suite
a2z-20 | Count Inversions | 6 / 1 | Partially Verified | No native stress suite
a2z-26 | Reverse Pairs | 9 / 1 | Partially Verified | No native stress suite
a2z-24 | Maximum Product Subarray in an Array | 6 / 2 | Partially Verified | No native stress suite
a2z-25 | Merge two sorted arrays without extra space | 6 / 1 | Partially Verified | No native stress suite
a2z-563 | Longest Consecutive Sequence in an Array | 6 / 1 | Partially Verified | No native stress suite
a2z-564 | Longest subarray with sum K | 6 / 1 | Partially Verified | No native stress suite
a2z-605 | Largest Subarray with Sum 0 | 6 / 1 | Partially Verified | No native stress suite
a2z-561 | Count subarrays with given sum | 6 / 1 | Partially Verified | No native stress suite
a2z-562 | Count subarrays with given xor K | 6 / 1 | Partially Verified | No native stress suite
a2z-81 | Search X in sorted array | 10 / 1 | Partially Verified | No native stress suite
a2z-80 | Lower Bound | 10 / 1 | Partially Verified | No native stress suite
a2z-82 | Upper Bound | 10 / 1 | Partially Verified | No native stress suite
a2z-89 | Search insert position | 10 / 1 | Partially Verified | No native stress suite
a2z-86 | Floor and Ceil in Sorted Array | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-85 | First and last occurrence | 11 / 1 | Partially Verified | No native stress suite
a2z-87 | Search in rotated sorted array-I | 10 / 2 | Partially Verified | No native stress suite
a2z-88 | Search in rotated sorted array-II | 12 / 1 | Partially Verified | No native stress suite
a2z-83 | Find minimum in Rotated Sorted Array | 7 / 1 | Partially Verified | No native stress suite
a2z-84 | Find out how many times the array is rotated | 7 / 1 | Partially Verified | No native stress suite
a2z-90 | Single element in sorted array | 6 / 1 | Partially Verified | No native stress suite
a2z-92 | Find square root of a number | 7 / 2 | Partially Verified | No native stress suite
a2z-91 | Find Nth root of a number | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-93 | Find the smallest divisor | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-94 | Koko eating bananas | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-95 | Minimum days to make M bouquets | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-161 | Capacity to Ship Packages Within D Days | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-600 | Kth Missing Positive Number | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-805 | Painter's Partition | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-73 | Aggressive Cows | 7 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-74 | Book Allocation Problem | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-75 | Find peak element | 6 / 2 | Partially Verified | No native stress suite
a2z-77 | Median of 2 sorted arrays | 8 / 1 | Partially Verified | No native stress suite
a2z-76 | Kth element of 2 sorted arrays | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-78 | Minimize Max Distance to Gas Station | 6 / 2 | Partially Verified | No native stress suite
a2z-79 | Split array - largest sum | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-66 | Find row with maximum 1's | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-69 | Search in a 2D Matrix | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-68 | Search in 2D matrix - II | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-65 | Find Peak Element - II | 6 / 2 | Partially Verified | No native stress suite
a2z-67 | Matrix Median | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-877 | Pow(x,n) | 8 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-876 | Generate Parentheses | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-878 | Power Set | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-879 | Check if there exists a subsequence with sum K | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-880 | Count all subsequences with sum K | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-864 | Combination Sum | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-865 | Combination Sum II | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-867 | Subsets I | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-868 | Subsets II | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-866 | Combination Sum III | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-875 | Letter Combinations of a Phone Number | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-871 | Palindrome partitioning | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-874 | Word Search | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-870 | N Queen | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-872 | Rat in a Maze | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-869 | M Coloring Problem | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-873 | Sudoku Solver | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-624 | Traversal in Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-352 | Deletion of the head of LL | 7 / 1 | Partially Verified | No native stress suite
a2z-354 | Deletion of the tail of Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-353 | Deletion of the Kth element of Linked List | 9 / 1 | Partially Verified | No native stress suite
a2z-351 | Delete the element with value X | 8 / 1 | Partially Verified | No native stress suite
a2z-356 | Insertion at the head of Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-358 | Insertion at the tail of Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-357 | Insertion at the Kth position of Linked List | 11 / 1 | Partially Verified | No native stress suite
a2z-359 | Insertion before the value X in Linked List | 8 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-347 | Convert Array to Doubly Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-350 | Delete Tail of Doubly Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-349 | Delete Kth Element of Doubly Linked List | 9 / 1 | Partially Verified | No native stress suite
a2z-363 | Removing given node in Doubly Linked List | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-361 | Insert node before head in Doubly Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-362 | Insert node before tail in Doubly Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-360 | Insert node before (kth node) in Doubly Linked List | 9 / 1 | Partially Verified | No native stress suite
a2z-355 | Insert before given node in Doubly Linked List | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-625 | Add two numbers in Linked List | 8 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-628 | Segregate odd and even nodes in Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-629 | Sort a Linked List of 0's 1's and 2's | 8 / 1 | Partially Verified | No native stress suite
a2z-626 | Remove Nth node from the back of the LL | 9 / 1 | Partially Verified | No native stress suite
a2z-627 | Reverse a LL | 8 / 1 | Partially Verified | No native stress suite
a2z-617 | Add one to a number represented by LL | 8 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-448 | Find Middle of Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-619 | Delete the middle node in LL | 8 / 1 | Partially Verified | No native stress suite
a2z-618 | Check if LL is palindrome or not | 6 / 1 | Partially Verified | No native stress suite
a2z-621 | Find the intersection point of Y LL | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-620 | Detect a loop in LL | 9 / 1 | Partially Verified | No native stress suite
a2z-622 | Find the starting point in LL | 9 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-623 | Length of loop in LL | 9 / 1 | Partially Verified | No native stress suite
a2z-614 | Reverse LL in group of given size K | 6 / 1 | Partially Verified | No native stress suite
a2z-615 | Rotate a LL | 6 / 1 | Partially Verified | No native stress suite
a2z-613 | Merge two Sorted Lists | 7 / 1 | Partially Verified | No native stress suite
a2z-612 | Flattening of LL | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-616 | Sort LL | 10 / 1 | Partially Verified | No native stress suite
a2z-611 | Clone a LL with random and next pointer | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-609 | Delete all occurrences of a key in DLL | 7 / 1 | Partially Verified | No native stress suite
a2z-610 | Remove duplicates from sorted DLL | 6 / 1 | Partially Verified | No native stress suite
a2z-452 | Find Pairs with Given Sum in Doubly Linked List | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-141 | Minimum Bit Flips to Convert Number | 7 / 1 | Partially Verified | No native stress suite
a2z-143 | Single Number - I | 6 / 1 | Partially Verified | No native stress suite
a2z-144 | Single Number - II | 6 / 1 | Partially Verified | No native stress suite
a2z-145 | Single Number - III | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-140 | Divide two numbers without multiplication and division | 8 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-142 | Power Set Bit Manipulation | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-146 | XOR of numbers in a given range | 6 / 1 | Partially Verified | No native stress suite
a2z-541 | Assign Cookies | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-543 | Lemonade Change | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-489 | Fractional Knapsack | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-542 | Jump Game - I | 7 / 1 | Partially Verified | No native stress suite
a2z-551 | Shortest Job First | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-547 | Job sequencing Problem | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-549 | N meetings in one room | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-550 | Non-overlapping Intervals | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-546 | Insert Interval | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-712 | Merge Intervals | 6 / 1 | Partially Verified | No native stress suite
a2z-548 | Minimum number of platforms required for a railway | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-545 | Valid Paranthesis Checker | 7 / 2 | Partially Verified | No native stress suite
a2z-544 | Candy | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-595 | Jump Game II | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-922 | Maximum Points You Can Obtain from Cards | 6 / 1 | Partially Verified | No native stress suite
a2z-929 | Longest Substring Without Repeating Characters | 7 / 2 | Partially Verified | No native stress suite
a2z-930 | Max Consecutive Ones III | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-926 | Fruit Into Baskets | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-928 | Longest Substring With At Most K Distinct Characters | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-927 | Longest Repeating Character Replacement | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-931 | Minimum Window Substring | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-925 | Number of Substrings Containing All Three Characters | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-923 | Binary Subarrays With Sum | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-924 | Count number of Nice subarrays | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-988 | Subarrays with K Different Integers | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-390 | Implement Stack using Arrays | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-387 | Implement Queue using Arrays | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-392 | Implement Stack using Queue | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-389 | Implement Queue using Stack | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-391 | Implement stack using Linkedlist | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-388 | Implement queue using Linkedlist | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-966 | Balanced Paranthesis | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-968 | Next Greater Element | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-969 | Next Greater Element - 2 | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-967 | Asteroid Collision | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-971 | Sum of Subarray Minimums | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-972 | Sum of Subarray Ranges | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-970 | Remove K Digits | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-958 | Implement Min Stack | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-963 | Sliding Window Maximum | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-965 | Trapping Rainwater | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-959 | Largest rectangle in a histogram | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-962 | Maximum Rectangles | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-964 | Stock span problem | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-957 | Celebrity Problem | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-961 | LRU Cache | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-960 | LFU Cache | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-133 | Inorder Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-137 | Preorder Traversal | 6 / 1 | Partially Verified | No native stress suite
a2z-135 | Postorder Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-134 | Level Order Traversal | 6 / 1 | Partially Verified | No native stress suite
a2z-136 | Pre, Post, Inorder in one traversal | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-131 | Maximum Depth in BT | 7 / 1 | Partially Verified | No native stress suite
a2z-129 | Check if two trees are identical or not | 7 / 1 | Partially Verified | No native stress suite
a2z-127 | Check for balanced binary tree | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-130 | Diameter of Binary Tree | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-132 | Maximum path sum | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-128 | Check for symmetrical BTs | 9 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-185 | Children Sum Property in Binary Tree | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-126 | Zig Zag or Spiral Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-116 | Boundary Traversal | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-125 | Vertical Order Traversal | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-124 | Top View of BT | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-115 | Bottom view of BT | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-123 | Right/Left View of BT | 7 / 1 | Partially Verified | No native stress suite
a2z-122 | Print root to leaf path in BT | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-118 | LCA in BT | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-119 | Maximum Width of BT | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-121 | Print all nodes at a distance of K in BT | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-120 | Minimum time taken to burn the BT from a given Node | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-117 | Count total nodes in a complete BT | 6 / 1 | Partially Verified | No native stress suite
a2z-486 | Flatten Binary Tree to Linked List | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-111 | Requirements needed to construct a unique BT | 5 / 4 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-110 | Construct a BT from Preorder and Inorder | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-109 | Construct a BT from Postorder and Inorder | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-112 | Serialize and De-serialize BT | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-139 | Morris Inorder Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-138 | Morris Preorder Traversal | 6 / 1 | Partially Verified | No native stress suite
a2z-108 | Search in BST | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-107 | Floor and Ceil in a BST | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-104 | Insert a given node in BST | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-102 | Delete a node in BST | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-105 | Kth Smallest and Largest element in BST | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-100 | Check if a tree is a BST or not | 10 / 1 | Partially Verified | No native stress suite
a2z-106 | LCA in BST | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-101 | Construct a BST from a preorder traversal | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-103 | Inorder successor and predecessor in BST | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-96 | BST iterator | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-99 | Two sum in BST | 6 / 1 | Partially Verified | No native stress suite
a2z-97 | Correct BST with two nodes swapped | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-98 | Largest BST in Binary Tree | 9 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-573 | Heapify Algorithm | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-570 | Build heap from a given Array | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-576 | Implement Min Heap | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-575 | Implement Max Heap | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-571 | Check if an array represents a min heap | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-572 | Convert Min Heap to Max Heap | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-574 | Heap Sort | 6 / 4 | Partially Verified | 
a2z-578 | K-th Largest element in an array | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-567 | Kth largest element in a stream of running integers | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-529 | Traversal Techniques | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-528 | Connected Components | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-535 | Number of provinces | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-534 | Number of islands | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-531 | Flood fill algorithm | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-533 | Number of enclaves | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-536 | Rotten Oranges | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-530 | Distance of nearest cell having one | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-537 | Surrounded Regions | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-532 | Number of distinct islands | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-501 | Detect a cycle in an undirected graph | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-499 | Bipartite graph | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-502 | Topological sort or Kahn's algorithm | 5 / 1 | Partially Verified | No native stress suite
a2z-500 | Detect a cycle in a directed graph | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-506 | Find eventual safe states | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-504 | Course Schedule I | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-505 | Course Schedule II | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-503 | Alien Dictionary | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-507 | Shortest path in DAG | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-508 | Shortest path in undirected graph with unit weights | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-509 | Word ladder I | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-510 | Word ladder II | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-520 | Dijkstra's algorithm | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-526 | Print Shortest Path | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-527 | Shortest Distance in a Binary Maze | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-525 | Path with minimum effort | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-519 | Cheapest flight within K stops | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-523 | Minimum multiplications to reach end | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-524 | Number of ways to arrive at destination | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-518 | Bellman ford algorithm | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-522 | Floyd warshall algorithm | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-521 | Find the city with the smallest number of neighbors | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-516 | Disjoint Set | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-517 | Find the MST weight | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-515 | Number of operations to make network connected | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-511 | Accounts merge | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-514 | Number of islands II | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-512 | Making a large island | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-513 | Most stones removed with same row or column | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-498 | Kosaraju's algorithm | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-497 | Bridges in graph | 5 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-496 | Articulation point in graph | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-287 | Climbing stairs | 7 / 2 | Partially Verified | No native stress suite
a2z-288 | Frog Jump | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-289 | Frog jump with K distances | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-291 | Maximum sum of non adjacent elements | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-290 | House robber | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-292 | Ninja's training | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-297 | Grid unique paths | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-300 | Unique paths II | 7 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-298 | Minimum Falling Path Sum | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-299 | Triangle | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-296 | Cherry pickup II | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-301 | Best time to buy and sell stock | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-302 | Best time to buy and sell stock II | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-303 | Best time to buy and sell stock III | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-304 | Best time to buy and sell stock IV | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-305 | Best time to buy and sell stock with transaction fees | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-323 | Subset sum equals to target | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-321 | Partition equal subset sum | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-320 | Partition a set into two subsets with minimum absolute sum difference | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-318 | Count subsets with sum K | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-317 | Count partitions with given difference | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-315 | 0 and 1 Knapsack | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-319 | Minimum coins | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-324 | Target sum | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-316 | Coin change II | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-325 | Unbounded knapsack | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-322 | Rod cutting problem | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-636 | Longest Increasing Subsequence | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-851 | Print Longest Increasing Subsequence | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-603 | Largest Divisible Subset | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-640 | Longest String Chain | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-633 | Longest Bitonic Subsequence | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-780 | Number of Longest Increasing Subsequences | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-308 | Longest common subsequence | 7 / 1 | Partially Verified | No native stress suite
a2z-309 | Longest common substring | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-310 | Longest palindromic subsequence | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-312 | Minimum insertions to make string palindrome | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-311 | Minimum insertions or deletions to convert string A to B | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-313 | Shortest common supersequence | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-306 | Distinct subsequences | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-307 | Edit distance | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-314 | Wildcard matching | 8 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-327 | Matrix chain multiplication | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-326 | Burst balloons | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-329 | Palindrome partitioning II | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-810 | Partition Array for Maximum Sum | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-276 | Different Ways to Evaluate a Boolean Expression | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-1028 | Trie Implementation and Operations | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-1027 | Trie Implementation and Advanced Operations | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-1023 | Longest Word with All Prefixes | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-1026 | Number of distinct substrings in a string | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-1024 | Maximum XOR of two numbers in an array | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-1025 | Maximum Xor with an element from an array | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-984 | Reverse every word in a string | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-983 | Minimum number of bracket reversals to make an expression balanced | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-982 | Count and say | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-979 | Rabin Karp Algorithm | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-981 | Z function | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-977 | KMP Algorithm or LPS array | 6 / 2 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-980 | Shortest Palindrome | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-978 | Longest happy prefix | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-653 | Print all primes till N | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-652 | Prime factorisation of a Number | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-651 | Count primes in range L to R | 7 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
