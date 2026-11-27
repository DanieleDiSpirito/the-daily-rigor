import type { MathPuzzle } from '../types';

/* Winter puzzles, second half of the ordinary days (see win-math.ts). */

export const winFreeMath2: MathPuzzle[] = [
  {
    id: 'biased-hh',
    title: 'Waiting for Two Heads, Loaded Coin',
    topic: 'Markov chains · Expectation',
    difficulty: 'Intermediate',
    statement: `A coin lands heads with probability $\\tfrac35$ and tails with probability $\\tfrac25$, independently at each toss. What is the **expected number of tosses** until two heads in a row first appear?`,
    answerFormat: 'an exact fraction (e.g. 7/3) or a decimal',
    answer: 40 / 9,
    tolerance: 1e-6,
    answerDisplay: '40/9',
    hints: [
      'Use two states: "no pending head" and "the last toss was a head". Write an equation for the expected remaining tosses from each.',
      'From the first state, a head moves you to the second and a tail keeps you there. From the second, a head ends the game and a tail sends you back to the first.',
    ],
    solution: `Let $p = \\tfrac35$, $q = \\tfrac25$, and let $E_0$, $E_1$ be the expected remaining tosses from the states "last toss not a head" and "last toss a head". Then
$$E_0 = 1 + pE_1 + qE_0,\\qquad E_1 = 1 + q E_0.$$
Substituting, $E_0 = 1 + p + (pq + q)E_0$, so $E_0 = \\dfrac{1+p}{1 - q - pq} = \\dfrac{1+p}{p^2} = \\dfrac{8/5}{9/25} = \\dfrac{40}{9} \\approx 4.44$.

For a fair coin the same formula gives $(1 + \\tfrac12)/\\tfrac14 = 6$.`,
  },
  {
    id: 'parenthesize-eight',
    title: 'Bracketing a Product',
    topic: 'Catalan numbers · Recursion',
    difficulty: 'Intermediate',
    statement: `A product of eight matrices $M_1 M_2 \\cdots M_8$ is to be evaluated by multiplying two at a time. The order of the factors cannot change, but the brackets can: $(M_1 M_2)(M_3 \\cdots)$ and $M_1(M_2 M_3)\\cdots$ are different ways.

In how many different ways can the product be **fully parenthesised**?`,
    answerFormat: 'a positive integer',
    answer: 429,
    tolerance: 0,
    answerDisplay: '429',
    hints: [
      'Look at the very last multiplication: it splits the product into a left part and a right part. How many ways can each part be bracketed?',
      'If $B_n$ is the number of ways for $n$ factors, then $B_n = \\sum_{k=1}^{n-1} B_k B_{n-k}$ with $B_1 = 1$.',
    ],
    solution: `The last multiplication splits $n$ factors into $k$ on the left and $n - k$ on the right, giving $B_n = \\sum_{k=1}^{n-1} B_k B_{n-k}$. The values are $1, 1, 2, 5, 14, 42, 132, 429$ for $n = 1, \\dots, 8$: these are the Catalan numbers, $B_n = C_{n-1} = \\frac{1}{n}\\binom{2n-2}{n-1}$. For $n = 8$ we get $C_7 = \\frac{1}{8}\\binom{14}{7} = \\frac{3432}{8} = 429$.`,
  },
  {
    id: 'binomial-mod-seven',
    title: 'A Central Binomial Modulo Seven',
    topic: 'Modular arithmetic · Lucas theorem',
    difficulty: 'Intermediate',
    statement: `What is the remainder of $\\dbinom{100}{50}$ when divided by $7$?`,
    answerFormat: 'an integer from 0 to 6',
    answer: 4,
    tolerance: 0,
    answerDisplay: '4',
    hints: [
      'Computing $\\binom{100}{50}$ directly is hopeless by hand, but there is a theorem for binomials modulo a prime $p$ that works digit by digit in base $p$.',
      'Lucas: if $n = \\sum n_i p^i$ and $k = \\sum k_i p^i$ in base $p$, then $\\binom{n}{k} \\equiv \\prod \\binom{n_i}{k_i} \\pmod p$.',
    ],
    solution: `In base 7, $100 = 2\\cdot 49 + 0\\cdot 7 + 2$, that is $(2, 0, 2)_7$, and $50 = 1 \\cdot 49 + 0\\cdot 7 + 1$, that is $(1, 0, 1)_7$. By Lucas' theorem
$$\\binom{100}{50} \\equiv \\binom{2}{1}\\binom{0}{0}\\binom{2}{1} = 2 \\cdot 1 \\cdot 2 = 4 \\pmod 7.$$`,
  },
  {
    id: 'bishops-eight',
    title: 'Peaceful Bishops',
    topic: 'Extremal combinatorics · Chessboards',
    difficulty: 'Intermediate',
    statement: `What is the **largest number of bishops** that can be placed on an $8 \\times 8$ chessboard so that no two of them attack each other? A bishop attacks along diagonals, over any distance, and two bishops attack each other whenever they share a diagonal.`,
    answerFormat: 'a positive integer',
    answer: 14,
    tolerance: 0,
    answerDisplay: '14',
    hints: [
      'Bishops that share a diagonal attack each other. How many diagonals run in one direction, and how many bishops can each hold?',
      'There are 15 diagonals in one direction, but two of them contain a single square each, in opposite corners. Can both be used?',
    ],
    solution: `Consider the 15 diagonals running "/" . Each holds at most one bishop, which gives 15. The first and the last of these diagonals are single squares, namely two opposite corners, and bishops on both corners would lie on the same long "\\" diagonal and attack each other. So at most 14.

Fourteen is achievable: fill the whole first row with bishops (8) and the last row except its two corners (6). In general $2n - 2$ bishops fit on an $n \\times n$ board.`,
  },
  {
    id: 'distinct-faces',
    title: 'Faces Seen in Six Rolls',
    topic: 'Linearity of expectation',
    difficulty: 'Introductory',
    statement: `A fair die is rolled six times. What is the **expected number of distinct faces** that appear?`,
    answerFormat: 'an exact fraction or a decimal',
    answer: 31031 / 7776,
    tolerance: 1e-6,
    answerDisplay: '31031/7776',
    hints: [
      'For each face, introduce an indicator that it appears at least once. Dependencies do not matter for the expectation.',
      'The face $f$ never appears with probability $(5/6)^6$.',
    ],
    solution: `Let $X_f = 1$ if face $f$ appears at least once. Then $\\Pr[X_f = 1] = 1 - (5/6)^6$ and by linearity
$$\\mathbb{E}[\\text{distinct}] = 6\\left(1 - \\frac{5^6}{6^6}\\right) = 6\\cdot\\frac{46656 - 15625}{46656} = \\frac{31031}{7776} \\approx 3.99.$$`,
  },
  {
    id: 'divisibility-chain',
    title: 'The Longest Divisibility Chain',
    topic: 'Pigeonhole · Number theory',
    difficulty: 'Introductory',
    statement: `A **chain** is a set of integers $a_1 < a_2 < \\dots < a_k$ chosen in $\\{1, 2, \\dots, 100\\}$ such that each term divides the next one. What is the largest possible value of $k$?`,
    answerFormat: 'a positive integer',
    answer: 7,
    tolerance: 0,
    answerDisplay: '7',
    hints: [
      'If $a_i$ divides $a_{i+1}$ and they are different, how much bigger must $a_{i+1}$ be?',
      'Each step at least doubles the number. Starting from 1, how many doublings fit below 100?',
    ],
    solution: `Each term is a proper divisor of the next, so the next is at least twice as large. Then $a_k \\ge 2^{k-1} a_1 \\ge 2^{k-1}$. Since $a_k \\le 100 < 128 = 2^7$, we need $k - 1 \\le 6$, so $k \\le 7$. The chain $1, 2, 4, 8, 16, 32, 64$ shows that 7 is attained.`,
  },
  {
    id: 'quicksort-five',
    title: 'Comparisons in a Random Quicksort',
    topic: 'Expectation · Recurrences',
    difficulty: 'Intermediate',
    statement: `Randomised quicksort sorts five distinct numbers: it picks a pivot uniformly at random, compares **every other element** with it (one comparison each), and recurses on the elements smaller and larger than the pivot.

What is the **expected number of comparisons**?`,
    answerFormat: 'an exact fraction (e.g. 7/2) or a decimal',
    answer: 7.4,
    tolerance: 1e-6,
    answerDisplay: '37/5',
    hints: [
      'Let $C_n$ be the expectation for $n$ elements. The pivot costs $n - 1$ comparisons and splits the rest into parts of sizes $k$ and $n - 1 - k$, with $k$ uniform in $0..n-1$.',
      '$C_n = n - 1 + \\frac{2}{n}\\sum_{k=0}^{n-1} C_k$, with $C_0 = C_1 = 0$.',
    ],
    solution: `With the recurrence: $C_2 = 1$, $C_3 = 2 + \\frac23 C_2 = \\frac83$, $C_4 = 3 + \\frac24\\left(1 + \\frac83\\right) = \\frac{29}{6}$, $C_5 = 4 + \\frac25\\left(1 + \\frac83 + \\frac{29}{6}\\right) = 4 + \\frac25\\cdot\\frac{17}{2} = \\frac{37}{5} = 7.4$.

Alternatively, elements $i < j$ (in sorted order) are compared exactly when one of them is the first pivot chosen among the $j - i + 1$ elements $i, \\dots, j$, with probability $\\frac{2}{j-i+1}$. Summing gives $2(n+1)H_n - 4n = 2\\cdot 6\\cdot\\frac{137}{60} - 20 = 7.4$.`,
  },
  {
    id: 'stick-fifth',
    title: 'The Broken Stick, No Tiny Piece',
    topic: 'Geometric probability',
    difficulty: 'Intermediate',
    statement: `A stick of length 1 is broken at two points chosen independently and uniformly at random, giving three pieces. What is the probability that **every piece is at least $\\tfrac15$** long?`,
    answerFormat: 'an exact fraction (e.g. 2/5) or a decimal',
    answer: 0.16,
    tolerance: 1e-6,
    answerDisplay: '4/25',
    hints: [
      'The lengths $(x, y, z)$ of the pieces, with $x + y + z = 1$, are uniformly distributed on a triangle (the simplex).',
      'The condition "each at least $a$" cuts away three corners; what remains is a smaller copy of the triangle. By what factor is it scaled?',
    ],
    solution: `Subtract the minimum: put $x' = x - a$, $y' = y - a$, $z' = z - a$ with $a = \\tfrac15$. The conditions become $x', y', z' \\ge 0$ and $x' + y' + z' = 1 - 3a = \\tfrac25$. This is the original triangle scaled by $1 - 3a = \\tfrac25$ in each direction, so its area (and thus the probability) is scaled by $\\left(\\tfrac25\\right)^2 = \\tfrac{4}{25} = 0.16$. In general $\\Pr[\\min \\ge a] = (1 - 3a)^2$ for $a \\le \\tfrac13$.`,
  },
  {
    id: 'josephus-every-third',
    title: 'The Last Survivor, Every Third',
    topic: 'Recursion · Josephus problem',
    difficulty: 'Intermediate',
    statement: `Forty-one soldiers stand in a circle, numbered $1, \\dots, 41$ clockwise. Counting starts at soldier 1: soldiers 1 and 2 are skipped, soldier 3 is eliminated, then the count continues from soldier 4 (skip two, eliminate the third), and so on around the shrinking circle until one soldier remains.

What is the **number of the survivor**?`,
    answerFormat: 'an integer between 1 and 41',
    answer: 31,
    tolerance: 0,
    answerDisplay: '31',
    hints: [
      'Let $J(n)$ be the survivor\'s position (counted from 0) among $n$ soldiers. After the first elimination, the circle has $n - 1$ soldiers and the counting restarts from a different place.',
      '$J(1) = 0$ and $J(n) = (J(n-1) + 3) \\bmod n$ when every third is eliminated.',
    ],
    solution: `After the first elimination (soldier 3 leaves), the next count starts at soldier 4, which plays the role of position 0 in a circle of $n - 1$. So the survivor in the big circle is the survivor of the smaller one shifted by 3: $J(n) = (J(n-1) + 3) \\bmod n$ with $J(1) = 0$. Iterating up to $n = 41$ gives $J(41) = 30$ (counting from 0), so the survivor is soldier **31**. This is the famous version of the problem told about Josephus.`,
  },
  {
    id: 'cover-time-cycle',
    title: 'Visiting Every Seat',
    topic: 'Random walks · Cover time',
    difficulty: 'Advanced',
    statement: `Ten seats are arranged around a circular table. A bug starts on one seat and at every step jumps to one of the two neighbouring seats, each with probability $\\tfrac12$. What is the **expected number of jumps** until the bug has visited every seat?`,
    answerFormat: 'a positive integer',
    answer: 45,
    tolerance: 0,
    answerDisplay: '45',
    hints: [
      'At any time the visited seats form an arc. Focus on how long it takes to enlarge the arc from $k$ seats to $k+1$.',
      'When the bug is at an end of an arc of $k$ visited seats, the next new seat is reached when the walk leaves the arc on either side. This is a gambler\'s ruin on a segment.',
    ],
    solution: `When $k$ seats have been visited, the bug is standing at one end of the arc. The two unvisited seats adjacent to the arc are at distance 1 and $k$ from the bug (going left or right). The time until it first steps outside the arc is the expected duration of a symmetric walk started at 1 in the interval $[0, k+1]$, which is $1\\cdot k = k$.

So the expected time to go from $k$ to $k+1$ visited seats is $k$, and the cover time is $\\sum_{k=1}^{9} k = 45 = \\frac{n(n-1)}{2}$ for $n = 10$.`,
  },
  {
    id: 'digit-sum-power-of-two',
    title: 'The Digits of a Thousandth Power',
    topic: 'Computation · Big numbers',
    difficulty: 'Introductory',
    statement: `What is the **sum of the decimal digits** of $2^{1000}$? (Think about how you would compute it exactly, by hand or by program: the number has 302 digits.)`,
    answerFormat: 'a positive integer',
    answer: 1366,
    tolerance: 0,
    answerDisplay: '1366',
    hints: [
      'Ordinary floating-point numbers do not hold 302 exact digits. What data structure can?',
      'Repeated doubling of an array of digits, with carries, is enough: only 1000 doublings are needed.',
    ],
    solution: `Start from the digit list of 1 and double it 1000 times, propagating carries; each doubling touches at most 302 digits. Summing the digits of the result gives **1366**. (A number with $d$ digits has an expected digit sum of about $4.5d \\approx 1359$, so the value is typical.)`,
  },
  {
    id: 'lattice-points-circle',
    title: 'Lattice Points in a Disc',
    topic: 'Number theory · Gauss circle problem',
    difficulty: 'Intermediate',
    statement: `How many points $(x, y)$ with **integer** coordinates satisfy $x^2 + y^2 \\le 100$?`,
    answerFormat: 'a positive integer',
    answer: 317,
    tolerance: 0,
    answerDisplay: '317',
    hints: [
      'The area of the disc is $100\\pi \\approx 314.2$; the number of lattice points is close to the area, but not equal to it.',
      'Count column by column: for each $x$ from $-10$ to $10$, the valid $y$ satisfy $|y| \\le \\lfloor\\sqrt{100 - x^2}\\rfloor$.',
    ],
    solution: `For $x = 0, \\pm1, \\dots, \\pm 10$ the value $\\lfloor\\sqrt{100-x^2}\\rfloor$ is $10, 9, 9, 9, 9, 8, 8, 7, 6, 4, 0$ (for $|x| = 0, \\dots, 10$ respectively, $x = 0$ giving 10). Each column holds $2\\lfloor\\sqrt{100-x^2}\\rfloor + 1$ points, that is $21$ for $x = 0$, then $19, 19, 19, 19, 17, 17, 15, 13, 9, 1$ for $|x| = 1, \\dots, 10$, each of the last ten values counted twice (for $x$ and $-x$):
$$21 + 2(19\\cdot 4 + 17\\cdot 2 + 15 + 13 + 9 + 1) = 21 + 2 \\cdot 148 = 317.$$
The disc of area $100\\pi \\approx 314.16$ contains 317 lattice points, close to its area.`,
  },
  {
    id: 'hanoi-four-pegs',
    title: 'Hanoi with a Spare Peg',
    topic: 'Recursion · Towers of Hanoi',
    difficulty: 'Advanced',
    statement: `The Towers of Hanoi puzzle has **four** pegs instead of three. Eight disks of different sizes start stacked on the first peg, the smallest on top; a move transfers the top disk of one peg to another peg, and a disk may never rest on a smaller one.

What is the **minimum number of moves** needed to transfer the whole stack to the last peg?`,
    answerFormat: 'a positive integer',
    answer: 33,
    tolerance: 0,
    answerDisplay: '33',
    hints: [
      'With three pegs the answer would be $2^8 - 1 = 255$. With a spare peg you can park some disks cleverly: move the top $k$ disks to a spare peg using all four pegs, then the rest with three pegs.',
      'Frame–Stewart: $M(n) = \\min_k \\left( 2M(k) + 2^{n-k} - 1 \\right)$ with $M(0) = 0$.',
    ],
    solution: `Move the top $k$ disks onto a spare peg (using four pegs: $M(k)$ moves), move the remaining $n - k$ disks to the target using three pegs ($2^{n-k} - 1$ moves), then bring the $k$ disks on top ($M(k)$ moves). This gives $M(n) = \\min_k\\,(2M(k) + 2^{n-k} - 1)$, which yields $M(1..8) = 1, 3, 5, 9, 13, 17, 25, 33$. That this recursion is optimal for four pegs was proved by Bousch in 2014. A breadth-first search over the $4^8$ positions confirms **33** for eight disks.`,
  },
  {
    id: 'no-three-zeros',
    title: 'Strings Without Three Zeros',
    topic: 'Recurrences · Binary strings',
    difficulty: 'Intermediate',
    statement: `How many binary strings of length 12 contain **no three consecutive zeros**?`,
    answerFormat: 'a positive integer',
    answer: 1705,
    tolerance: 0,
    answerDisplay: '1705',
    hints: [
      'Look at how a valid string ends: with a 1, with a single 0 after a 1, or with exactly two zeros after a 1.',
      'Removing the last block gives a shorter valid string, so $a_n = a_{n-1} + a_{n-2} + a_{n-3}$.',
    ],
    solution: `A valid string ends with "1", "10" or "100" (or is just short): deleting that ending leaves a valid string of length $n-1$, $n-2$ or $n-3$. Hence $a_n = a_{n-1} + a_{n-2} + a_{n-3}$ with $a_0 = 1$, $a_1 = 2$, $a_2 = 4$ (the sequence is of tribonacci type): $7, 13, 24, 44, 81, 149, 274, 504, 927, 1705$ for $n = 3, \\dots, 12$.`,
  },
  {
    id: 'bounded-solutions',
    title: 'Distributing with a Cap',
    topic: 'Generating functions · Inclusion–exclusion',
    difficulty: 'Intermediate',
    statement: `How many ordered quadruples of integers $(x_1, x_2, x_3, x_4)$ satisfy $x_1 + x_2 + x_3 + x_4 = 20$ and $0 \\le x_i \\le 8$ for all $i$?`,
    answerFormat: 'a positive integer',
    answer: 375,
    tolerance: 0,
    answerDisplay: '375',
    hints: [
      'Without the upper bound, stars and bars gives $\\binom{23}{3}$ solutions. Subtract the ones where some variable is at least 9.',
      'If $x_i \\ge 9$ for one index, write $x_i = 9 + y$. Can two variables both be at least 9? Check how much is left after reserving 9 for each.',
    ],
    solution: `Without the cap there are $\\binom{23}{3} = 1771$ solutions. If a given $x_i \\ge 9$, substituting $x_i = 9 + y_i$ leaves sum 11, with $\\binom{14}{3} = 364$ solutions, and there are 4 choices of $i$. Two variables at least 9 each: substituting both leaves sum $20 - 18 = 2$ with $\\binom{5}{3} = 10$ solutions, over $\\binom42 = 6$ pairs. Three variables would need at least 27 > 20. By inclusion–exclusion
$$1771 - 4\\cdot 364 + 6\\cdot 10 = 1771 - 1456 + 60 = 375.$$`,
  },
  {
    id: 'adjacent-swaps',
    title: 'Sorting by Neighbours',
    topic: 'Permutations · Inversions',
    difficulty: 'Introductory',
    statement: `The numbers $6, 2, 9, 4, 8, 1, 7, 3, 5$ are written in a row. In one move you may swap two **adjacent** numbers. What is the **minimum number of moves** needed to sort the row in increasing order?`,
    answerFormat: 'a non-negative integer',
    answer: 20,
    tolerance: 0,
    answerDisplay: '20',
    hints: [
      'Each adjacent swap changes the number of inversions (pairs in the wrong order) by exactly one.',
      'So the answer is at least the number of inversions, and bubble sort shows that it is attained.',
    ],
    solution: `An adjacent swap fixes or creates exactly one inversion, so at least as many moves as inversions are needed, and bubble sort uses exactly that many. Counting, for each element, the larger elements to its left gives $0, 1, 0, 2, 1, 5, 2, 5, 4$ for $6, 2, 9, 4, 8, 1, 7, 3, 5$ respectively, a total of $20$ inversions. The answer is **20**.`,
  },
  {
    id: 'fixed-points-second-moment',
    title: 'Fixed Points, Squared',
    topic: 'Linearity of expectation · Permutations',
    difficulty: 'Advanced',
    statement: `A permutation of $1, 2, \\dots, 20$ is chosen uniformly at random, and $X$ is its number of **fixed points** (positions $i$ with $\\pi(i) = i$). What is $\\mathbb{E}[X^2]$?`,
    answerFormat: 'an exact number',
    answer: 2,
    tolerance: 1e-9,
    answerDisplay: '2',
    hints: [
      'Write $X = \\sum_i X_i$ with indicator variables and expand $X^2$ into pairs $X_i X_j$.',
      '$\\mathbb{E}[X_i] = 1/n$, and for $i \\ne j$, $\\mathbb{E}[X_i X_j] = \\frac{1}{n(n-1)}$.',
    ],
    solution: `$X^2 = \\sum_i X_i^2 + \\sum_{i \\ne j} X_iX_j = \\sum_i X_i + \\sum_{i \\ne j} X_i X_j$, since the indicators are 0/1. Taking expectations,
$$\\mathbb{E}[X^2] = n\\cdot\\frac1n + n(n-1)\\cdot\\frac{1}{n(n-1)} = 1 + 1 = 2,$$
independently of $n \\ge 2$. Since $\\mathbb{E}[X] = 1$, the variance is also $1$ (the number of fixed points is close to a Poisson variable with mean 1).`,
  },
  {
    id: 'envelopes-three-correct',
    title: 'Exactly Three Letters Delivered',
    topic: 'Derangements · Counting',
    difficulty: 'Intermediate',
    statement: `Eight letters are put at random into eight addressed envelopes, one per envelope. In how many of the $8!$ equally likely ways do **exactly three** letters end up in the correct envelope?`,
    answerFormat: 'a positive integer',
    answer: 2464,
    tolerance: 0,
    answerDisplay: '2464',
    hints: [
      'Choose which three letters are correct, then arrange the remaining five so that **none** of them is correct.',
      'The number of derangements of 5 objects is $D_5 = 44$.',
    ],
    solution: `There are $\\binom{8}{3} = 56$ ways to choose the correctly delivered letters, and the other five must form a derangement, in $D_5 = 5!\\left(1 - 1 + \\tfrac12 - \\tfrac16 + \\tfrac1{24} - \\tfrac1{120}\\right) = 44$ ways. The total is $56 \\cdot 44 = 2464$.`,
  },
  {
    id: 'draws-to-exceed-one',
    title: 'How Many Draws to Pass One?',
    topic: 'Expectation · Continuous probability',
    difficulty: 'Advanced',
    statement: `Numbers are drawn independently and uniformly from $[0, 1]$ and added up one by one. Let $N$ be the number of draws needed until the running total **first exceeds 1**. What is $\\mathbb{E}[N]$? (Give a decimal; three digits after the point are enough.)`,
    answerFormat: 'a decimal number',
    answer: Math.E,
    tolerance: 1e-3,
    answerDisplay: 'e ≈ 2.71828',
    hints: [
      'Compute $\\Pr[N > n]$, which is the probability that the sum of the first $n$ draws is at most 1.',
      'The volume of the simplex $\\{x_i \\ge 0, \\sum x_i \\le 1\\}$ in $n$ dimensions is $1/n!$. Use $\\mathbb{E}[N] = \\sum_{n \\ge 0} \\Pr[N > n]$.',
    ],
    solution: `$N > n$ means $U_1 + \\dots + U_n \\le 1$, whose probability equals the volume of the simplex, $\\frac{1}{n!}$. Therefore
$$\\mathbb{E}[N] = \\sum_{n=0}^{\\infty}\\Pr[N > n] = \\sum_{n=0}^{\\infty}\\frac{1}{n!} = e \\approx 2.71828.$$`,
  },
];
