// data/codingQuestions.js
// Coding practice questions, written in our own words for CareerPath AI.
// Order inside each topic comes from the position in this list. Edit here, then re-run the seed script.

const CODING_QUESTIONS = [
  {
    slug: "maximum-subarray-sum",
    title: "Maximum subarray sum",
    topic: "arrays",
    difficulty: "medium",
    statement:
      "Given an integer array nums, find the contiguous subarray (at least one element) with the largest sum and return that sum.",
    examples: [
      { input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6", explanation: "The subarray [4, -1, 2, 1] has sum 6." },
      { input: "nums = [-3, -1, -2]", output: "-1" },
    ],
    hints: [
      "A brute force checks the sum of every subarray. Can you avoid recomputing sums?",
      "At each index, decide: extend the previous subarray, or start a new one here?",
    ],
    approach:
      "Brute force: try every start and end index and track the best sum, O(n^2). Optimal (Kadane's algorithm): keep currentSum = max(nums[i], currentSum + nums[i]) and bestSum = max(bestSum, currentSum) while scanning once. A negative running sum can only hurt, so we restart.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "move-zeroes",
    title: "Move zeroes to the end",
    topic: "arrays",
    difficulty: "easy",
    statement:
      "Given an integer array nums, move all zeroes to the end while keeping the relative order of the non-zero elements. Do it in place, without making a copy of the array.",
    examples: [
      { input: "nums = [0, 1, 0, 3, 12]", output: "[1, 3, 12, 0, 0]" },
      { input: "nums = [0]", output: "[0]" },
    ],
    hints: [
      "Keep a pointer to where the next non-zero element should go.",
      "After placing all non-zero elements, fill the rest with zeroes.",
    ],
    approach:
      "Brute force: copy non-zero elements into a new array, then append zeroes, O(n) extra space. Optimal: use a write index. For each non-zero element, write it at the write index and move the index forward. Finally fill the remaining positions with 0.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "best-time-to-buy-and-sell-stock",
    title: "Best time to buy and sell a stock",
    topic: "arrays",
    difficulty: "easy",
    statement:
      "prices[i] is the price of a stock on day i. Choose one day to buy and a later day to sell to get the maximum profit. Return that profit, or 0 if no profit is possible.",
    examples: [
      { input: "prices = [7, 1, 5, 3, 6, 4]", output: "5", explanation: "Buy at 1 on day 2, sell at 6 on day 5." },
      { input: "prices = [7, 6, 4, 3, 1]", output: "0" },
    ],
    hints: [
      "For each selling day, which buying day gives the best profit?",
      "Track the minimum price seen so far as you scan.",
    ],
    approach:
      "Brute force: try every buy day with every later sell day, O(n^2). Optimal: scan once, keeping minPrice so far. At each day, profit = price - minPrice; update the best profit, then update minPrice.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "valid-anagram",
    title: "Valid anagram",
    topic: "strings",
    difficulty: "easy",
    statement:
      "Given two lowercase strings s and t, return true if t is an anagram of s (uses exactly the same letters, the same number of times), otherwise false.",
    examples: [
      { input: "s = 'listen', t = 'silent'", output: "true" },
      { input: "s = 'rat', t = 'car'", output: "false" },
    ],
    hints: [
      "If the lengths differ, they cannot be anagrams.",
      "Count how many times each letter appears.",
    ],
    approach:
      "Brute force: sort both strings and compare them, O(n log n). Optimal: use an array of 26 counts. Add 1 for each letter of s and subtract 1 for each letter of t. They are anagrams only if every count ends at 0.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) (26 counters)",
  },
  {
    slug: "valid-palindrome",
    title: "Valid palindrome",
    topic: "strings",
    difficulty: "easy",
    statement:
      "Given a string s, return true if it reads the same forwards and backwards after converting to lowercase and removing every character that is not a letter or digit.",
    examples: [
      { input: "s = 'A man, a plan, a canal: Panama'", output: "true" },
      { input: "s = 'race a car'", output: "false" },
    ],
    hints: [
      "You can compare characters from both ends.",
      "Skip characters that are not letters or digits.",
    ],
    approach:
      "Brute force: build a cleaned lowercase copy, reverse it and compare, O(n) extra space. Optimal: two pointers, left at the start and right at the end. Skip non-alphanumeric characters, compare the lowercase characters, and move inward until they meet.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "pair-sum-in-sorted-array",
    title: "Pair with target sum in a sorted array",
    topic: "two-pointers",
    difficulty: "easy",
    statement:
      "Given an array nums sorted in increasing order and a target, return the indices (0-based) of two different elements that add up to target. Assume exactly one answer exists.",
    examples: [
      { input: "nums = [1, 2, 4, 7, 11], target = 9", output: "[1, 3]", explanation: "nums[1] + nums[3] = 2 + 7 = 9." },
    ],
    hints: [
      "The array is sorted. How can you use that?",
      "Start one pointer at each end. If the sum is too small, which pointer should move?",
    ],
    approach:
      "Brute force: check every pair, O(n^2). Optimal: left = 0, right = n - 1. If nums[left] + nums[right] equals target, return them. If the sum is smaller, move left forward to increase it; if larger, move right backward.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "longest-substring-without-repeating",
    title: "Longest substring without repeating characters",
    topic: "sliding-window",
    difficulty: "medium",
    statement:
      "Given a string s, return the length of the longest substring (a contiguous part) that contains no repeated characters.",
    examples: [
      { input: "s = 'abcabcbb'", output: "3", explanation: "'abc' is the longest such substring." },
      { input: "s = 'bbbbb'", output: "1" },
    ],
    hints: [
      "Keep a window [left, right] that never contains a repeated character.",
      "Store the last index where each character was seen.",
    ],
    approach:
      "Brute force: check every substring for duplicates, O(n^3) or O(n^2) with a set. Optimal sliding window: move right one step at a time. If s[right] was seen inside the window, jump left to just after its last position. Update lastSeen[s[right]] and the best length right - left + 1.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(k), k = number of distinct characters",
  },
  {
    slug: "maximum-sum-subarray-of-size-k",
    title: "Maximum sum subarray of size k",
    topic: "sliding-window",
    difficulty: "easy",
    statement:
      "Given an integer array nums and an integer k, return the maximum sum of any contiguous subarray of exactly k elements.",
    examples: [
      { input: "nums = [2, 1, 5, 1, 3, 2], k = 3", output: "9", explanation: "The subarray [5, 1, 3] has sum 9." },
    ],
    hints: [
      "Recomputing every window sum from scratch repeats work.",
      "When the window slides one step, one element leaves and one element enters.",
    ],
    approach:
      "Brute force: sum every window of size k separately, O(n * k). Optimal: compute the first window sum once. Then for each next position add the new element and subtract the element that left the window, tracking the maximum.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "binary-search",
    title: "Search in a sorted array",
    topic: "binary-search",
    difficulty: "easy",
    statement:
      "Given a sorted array of distinct integers nums and a target, return the index of target, or -1 if it is not present. Aim for better than a linear scan.",
    examples: [
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 9", output: "4" },
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 2", output: "-1" },
    ],
    hints: [
      "Compare the target with the middle element.",
      "Each comparison lets you discard half of the remaining range.",
    ],
    approach:
      "Brute force: linear scan, O(n). Optimal: keep low and high. While low <= high, take mid = low + (high - low) / 2 (this form avoids integer overflow). If nums[mid] equals target return mid; if it is smaller search the right half, otherwise the left half.",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "first-and-last-occurrence",
    title: "First and last occurrence in a sorted array",
    topic: "binary-search",
    difficulty: "medium",
    statement:
      "Given a sorted array nums that may contain duplicates and a target, return the first and last index of target as [first, last], or [-1, -1] if it does not appear.",
    examples: [
      { input: "nums = [5, 7, 7, 8, 8, 10], target = 8", output: "[3, 4]" },
      { input: "nums = [5, 7, 7, 8, 8, 10], target = 6", output: "[-1, -1]" },
    ],
    hints: [
      "Run binary search twice: once for the first position, once for the last.",
      "When you find the target, do not stop. Record it and keep searching left (or right).",
    ],
    approach:
      "Brute force: scan the whole array, O(n). Optimal: a modified binary search. For the first index, when nums[mid] equals target save mid and continue in the left half. For the last index, save mid and continue in the right half.",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "merge-overlapping-intervals",
    title: "Merge overlapping intervals",
    topic: "sorting",
    difficulty: "medium",
    statement:
      "Given a list of intervals [start, end], merge all overlapping intervals and return the list of non-overlapping intervals that covers the same ranges.",
    examples: [
      { input: "intervals = [[1,3], [2,6], [8,10], [15,18]]", output: "[[1,6], [8,10], [15,18]]", explanation: "[1,3] and [2,6] overlap, so they merge into [1,6]." },
    ],
    hints: [
      "Intervals are much easier to merge when they are in order.",
      "After sorting by start, compare each interval only with the last merged one.",
    ],
    approach:
      "Brute force: compare every pair repeatedly, O(n^2) or worse. Optimal: sort by start time. Walk through the list: if the current start is <= the last merged end, extend that end to the maximum of both ends; otherwise add the current interval as a new merged interval.",
    timeComplexity: "O(n log n) for sorting",
    spaceComplexity: "O(n) for the result",
  },
  {
    slug: "two-sum",
    title: "Two sum",
    topic: "hash-maps",
    difficulty: "easy",
    statement:
      "Given an unsorted integer array nums and a target, return the indices of the two numbers that add up to target. Assume exactly one answer exists and you may not use the same element twice.",
    examples: [
      { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]", explanation: "nums[0] + nums[1] = 2 + 7 = 9." },
    ],
    hints: [
      "For each number x, which number would complete the pair?",
      "Store the numbers you have already seen so the lookup is fast.",
    ],
    approach:
      "Brute force: check every pair, O(n^2). Optimal: use a hash map from value to index. For each index i, compute need = target - nums[i]. If need is already in the map, return [map[need], i]. Otherwise store nums[i] with index i.",
    timeComplexity: "O(n) on average",
    spaceComplexity: "O(n)",
  },
  {
    slug: "generate-all-subsets",
    title: "Generate all subsets",
    topic: "recursion",
    difficulty: "medium",
    statement:
      "Given an array of distinct integers nums, return all possible subsets (the power set). The answer must not contain duplicate subsets, and the order does not matter.",
    examples: [
      { input: "nums = [1, 2, 3]", output: "[[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]" },
    ],
    hints: [
      "For each element there are exactly two choices: include it or skip it.",
      "Write a recursive function that decides for index i, then moves to i + 1.",
    ],
    approach:
      "Recursion (pick or skip): solve(i, current). If i equals n, add a copy of current to the answer. Otherwise call solve(i + 1) without nums[i], then add nums[i], call solve(i + 1), and remove it again (backtracking). There are 2^n subsets, and copying each costs up to n.",
    timeComplexity: "O(n * 2^n)",
    spaceComplexity: "O(n) recursion depth, plus the output",
  },
  {
    slug: "reverse-linked-list",
    title: "Reverse a linked list",
    topic: "linked-lists",
    difficulty: "easy",
    statement:
      "Given the head of a singly linked list, reverse the list and return the new head.",
    examples: [
      { input: "1 -> 2 -> 3 -> 4 -> 5", output: "5 -> 4 -> 3 -> 2 -> 1" },
      { input: "empty list", output: "empty list" },
    ],
    hints: [
      "Each node's next pointer needs to point to the previous node instead.",
      "Before changing current.next, save the next node so you do not lose the rest of the list.",
    ],
    approach:
      "Brute force: copy the values into an array and rebuild the list backwards, O(n) extra space. Optimal: keep prev = null and current = head. Repeat: save next = current.next, set current.next = prev, move prev = current and current = next. At the end prev is the new head.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "detect-cycle-in-linked-list",
    title: "Detect a cycle in a linked list",
    topic: "linked-lists",
    difficulty: "easy",
    statement:
      "Given the head of a linked list, return true if the list contains a cycle (some node can be reached again by following next pointers), otherwise false.",
    examples: [
      { input: "3 -> 2 -> 0 -> -4, and -4 points back to 2", output: "true" },
      { input: "1 -> 2 -> null", output: "false" },
    ],
    hints: [
      "Storing every visited node works, but needs extra memory.",
      "Move two pointers at different speeds. What happens if there is a loop?",
    ],
    approach:
      "Brute force: store visited nodes in a hash set; a repeat means a cycle, O(n) space. Optimal (Floyd's tortoise and hare): slow moves 1 step and fast moves 2 steps. If fast reaches null there is no cycle; if slow and fast ever meet, there is a cycle.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "valid-parentheses",
    title: "Valid parentheses",
    topic: "stacks-queues",
    difficulty: "easy",
    statement:
      "Given a string containing only the characters ( ) { } [ ], return true if every opening bracket is closed by the same type of bracket in the correct order, otherwise false.",
    examples: [
      { input: "s = '([]{})'", output: "true" },
      { input: "s = '(]'", output: "false" },
      { input: "s = '(('", output: "false" },
    ],
    hints: [
      "The most recent unmatched opening bracket must be closed first.",
      "Which data structure gives you the most recent item first?",
    ],
    approach:
      "Use a stack. Push every opening bracket. For a closing bracket, the stack must be non-empty and its top must be the matching opening bracket; pop it. At the end the string is valid only if the stack is empty.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
  },
  {
    slug: "maximum-depth-of-binary-tree",
    title: "Maximum depth of a binary tree",
    topic: "trees",
    difficulty: "easy",
    statement:
      "Given the root of a binary tree, return its maximum depth: the number of nodes on the longest path from the root down to a leaf.",
    examples: [
      { input: "root = [3, 9, 20, null, null, 15, 7] (level order)", output: "3" },
      { input: "empty tree", output: "0" },
    ],
    hints: [
      "The depth of a tree depends on the depths of its two subtrees.",
      "What is the depth of an empty tree?",
    ],
    approach:
      "Recursive DFS: depth(null) = 0, and depth(node) = 1 + max(depth(node.left), depth(node.right)). Each node is visited once. An alternative is BFS level by level, counting the levels.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h), h = height of the tree",
  },
  {
    slug: "number-of-islands",
    title: "Number of islands",
    topic: "graphs",
    difficulty: "medium",
    statement:
      "Given a grid of '1' (land) and '0' (water), count the islands. An island is a group of land cells connected horizontally or vertically. Cells outside the grid are water.",
    examples: [
      { input: "grid = [['1','1','0'], ['1','0','0'], ['0','0','1']]", output: "2" },
    ],
    hints: [
      "Treat each land cell as a graph node connected to its 4 neighbours.",
      "When you find unvisited land, explore the whole island and mark it as visited.",
    ],
    approach:
      "Scan every cell. When a '1' is found, increase the count and run DFS or BFS from it, marking every connected land cell as visited (for example by changing it to '0'). Each cell is processed a constant number of times.",
    timeComplexity: "O(rows * cols)",
    spaceComplexity: "O(rows * cols) worst case",
  },
  {
    slug: "climbing-stairs",
    title: "Climbing stairs",
    topic: "dynamic-programming",
    difficulty: "easy",
    statement:
      "You are climbing a staircase with n steps. Each time you can climb 1 or 2 steps. In how many distinct ways can you reach the top?",
    examples: [
      { input: "n = 3", output: "3", explanation: "1+1+1, 1+2 and 2+1." },
      { input: "n = 5", output: "8" },
    ],
    hints: [
      "To stand on step n, your last move came from step n - 1 or step n - 2.",
      "Plain recursion recomputes the same steps many times. Store the results.",
    ],
    approach:
      "Brute force recursion: ways(n) = ways(n - 1) + ways(n - 2), O(2^n). Optimal: build up from the bottom with ways(1) = 1 and ways(2) = 2, keeping only the last two values (the same pattern as Fibonacci).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    slug: "coin-change-minimum-coins",
    title: "Coin change: minimum coins",
    topic: "dynamic-programming",
    difficulty: "medium",
    statement:
      "Given coin values coins (unlimited supply of each) and an amount, return the fewest coins needed to make that amount, or -1 if it cannot be made.",
    examples: [
      { input: "coins = [1, 2, 5], amount = 11", output: "3", explanation: "5 + 5 + 1." },
      { input: "coins = [2], amount = 3", output: "-1" },
    ],
    hints: [
      "Always taking the largest coin (greedy) does not work for every set of coins.",
      "Let dp[x] be the fewest coins for amount x. How does dp[x] depend on smaller amounts?",
    ],
    approach:
      "Brute force recursion tries every coin at every step (exponential). Optimal bottom-up DP: dp[0] = 0, every other dp[x] starts as infinity. For each amount x from 1 to amount, and each coin c <= x, set dp[x] = min(dp[x], dp[x - c] + 1). The answer is dp[amount], or -1 if it is still infinity.",
    timeComplexity: "O(amount * number of coins)",
    spaceComplexity: "O(amount)",
  },
];

module.exports = { CODING_QUESTIONS };
