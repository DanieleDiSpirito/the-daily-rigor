import type { MathPuzzle } from '../types';

/* Winter puzzles for the ordinary days between 1 December 2026 and 10 January 2027.
   Seven of them are variations of earlier puzzles (ids ending in a twist), to see whether the method has stuck. */

export const winFreeMath: MathPuzzle[] = [
  {
    id: 'cask-quaternary',
    title: 'The Poisoned Cask, Faster Poison',
    topic: 'Information theory · Number bases',
    difficulty: 'Intermediate',
    statement: `A king holds 1000 casks of wine, exactly one of which is poisoned. This time the poison acts **exactly 12 hours** after the first sip, with no earlier symptoms. The banquet begins in **48 hours**.

Tasters may sip from any number of casks at any moment, and surviving tasters may drink again. A taster who dies is unavailable afterwards. The poisoned cask must be identified **before the banquet begins**, so a sip at hour 36 or earlier can be observed in time.

What is the **minimum number of tasters** that guarantees to find the poisoned cask?`,
    answerFormat: 'a positive integer',
    answer: 5,
    tolerance: 0,
    answerDisplay: '5',
    hints: [
      'Remember the original puzzle: with two rounds a taster has three possible outcomes. How many rounds can you run now, and what outcomes does a single taster have?',
      'Sips can be made at hours 0, 12, 24 and 36. A taster may die after 12, 24, 36 or 48 hours, or survive.',
    ],
    solution: `Each taster has one of **five** outcomes: dies after the sip made in round 1, 2, 3 or 4 (at hours 0, 12, 24, 36), or never dies. A taster who survives can keep drinking, and one who dies cannot, so the round of death identifies the digit.

With $n$ tasters there are at most $5^n$ distinguishable results. Writing the cask number in base 5, taster $i$ sips from every cask whose $i$-th digit is $d \\ne 0$ in round $d$; his death reveals the digit, survival means 0. Since $5^4 = 625 < 1000 \\le 3125 = 5^5$, five tasters are necessary and sufficient.`,
  },
  {
    id: 'trailing-zeros-2026',
    title: 'Zeros at the End of 2026!',
    topic: 'Number theory · Factorials',
    difficulty: 'Introductory',
    statement: `How many **trailing zeros** does the number $2026!$ have in its decimal representation?`,
    answerFormat: 'a non-negative integer',
    answer: 505,
    tolerance: 0,
    answerDisplay: '505',
    hints: [
      'Each trailing zero comes from a factor $10 = 2 \\cdot 5$. Which prime is scarcer in $n!$?',
      'Count multiples of 5, then multiples of 25 (an extra factor), then of 125, and so on.',
    ],
    solution: `Factors of 2 are far more plentiful than factors of 5, so the number of zeros equals the exponent of 5 in $2026!$ (Legendre's formula):
$$\\left\\lfloor \\tfrac{2026}{5} \\right\\rfloor + \\left\\lfloor \\tfrac{2026}{25} \\right\\rfloor + \\left\\lfloor \\tfrac{2026}{125} \\right\\rfloor + \\left\\lfloor \\tfrac{2026}{625} \\right\\rfloor = 405 + 81 + 16 + 3 = 505.$$`,
  },
  {
    id: 'three-eggs',
    title: 'Three Eggs, One Hundred Floors',
    topic: 'Optimisation · Worst-case analysis',
    difficulty: 'Advanced',
    statement: `You have **three** identical eggs and a building with 100 floors. There is an unknown floor $f$ such that an egg survives a drop from any floor up to $f$ and breaks from any higher floor ($f$ may be 0 or 100). A surviving egg can be reused; a broken egg cannot.

What is the **minimum number of drops** that guarantees to determine $f$, in the worst case?`,
    answerFormat: 'a positive integer',
    answer: 9,
    tolerance: 0,
    answerDisplay: '9',
    hints: [
      'Let $F(k, e)$ be the number of floors that can be resolved with $k$ drops and $e$ eggs. Consider what the first drop tells you in either outcome.',
      '$F(k, e) = F(k-1, e-1) + F(k-1, e) + 1$. Equivalently $F(k, e) = \\binom{k}{1} + \\binom{k}{2} + \\dots + \\binom{k}{e}$.',
    ],
    solution: `If the first drop is from floor $x$, a broken egg leaves $x - 1$ floors with one egg fewer, a surviving egg leaves the floors above with the same number of eggs. So $F(k, e) = F(k-1, e-1) + F(k-1, e) + 1$, which solves to $F(k,e) = \\sum_{i=1}^{e}\\binom{k}{i}$.

For three eggs: $F(8, 3) = 8 + 28 + 56 = 92 < 100$, while $F(9, 3) = 9 + 36 + 84 = 129 \\ge 100$. Nine drops are needed and enough.`,
  },
  {
    id: 'nim-winning-moves',
    title: 'Winning Moves in Nim',
    topic: 'Combinatorial games · Nim',
    difficulty: 'Introductory',
    statement: `Four heaps of 12, 21, 30 and 17 stones are on the table. Two players alternately remove any positive number of stones from **one** heap; whoever takes the last stone wins.

The first player is to move. In how many different ways can they move so as to leave a **losing** position for the opponent (that is, how many winning first moves are there)?`,
    answerFormat: 'a non-negative integer',
    answer: 3,
    tolerance: 0,
    answerDisplay: '3',
    hints: [
      'By Bouton\'s theorem a position is losing for the player to move exactly when the XOR of the heap sizes (the nim-sum) is 0.',
      'Compute the nim-sum $s$. A heap of size $a$ can be moved to a position with nim-sum 0 only if $a \\oplus s < a$, and then there is exactly one way.',
    ],
    solution: `The nim-sum is $12 \\oplus 21 \\oplus 30 \\oplus 17 = 22 \\ne 0$, so the first player wins. For each heap $a$ the only move to nim-sum 0 would shrink it to $a \\oplus 22$, which is possible only if $a \\oplus 22 < a$, i.e. if $a$ has the highest set bit of 22 (the bit worth 16):
- $12 \\oplus 22 = 26 > 12$, no;
- $21 \\oplus 22 = 3 < 21$, yes;
- $30 \\oplus 22 = 8 < 30$, yes;
- $17 \\oplus 22 = 7 < 17$, yes.

There are **3** winning moves.`,
  },
  {
    id: 'divisors-of-factorial',
    title: 'Divisors of Ten Factorial',
    topic: 'Number theory · Divisors',
    difficulty: 'Introductory',
    statement: `How many positive divisors does $10! = 3628800$ have?`,
    answerFormat: 'a positive integer',
    answer: 270,
    tolerance: 0,
    answerDisplay: '270',
    hints: [
      'Factor $10!$ into primes. The prime $p$ appears with exponent $\\lfloor 10/p \\rfloor + \\lfloor 10/p^2 \\rfloor + \\dots$',
      'If $n = \\prod p_i^{a_i}$ then $n$ has $\\prod (a_i + 1)$ divisors.',
    ],
    solution: `The exponents in $10!$ are: $2$: $5+2+1 = 8$; $3$: $3+1 = 4$; $5$: $2$; $7$: $1$. So $10! = 2^8\\cdot 3^4 \\cdot 5^2 \\cdot 7$, and the number of divisors is $(8+1)(4+1)(2+1)(1+1) = 9\\cdot5\\cdot3\\cdot2 = 270$.`,
  },
  {
    id: 'expected-max-dice',
    title: 'The Better of Two Dice',
    topic: 'Expectation · Order statistics',
    difficulty: 'Introductory',
    statement: `Two fair six-sided dice are rolled and you keep the **larger** of the two values. What is its expected value?`,
    answerFormat: 'an exact fraction (e.g. 7/2) or a decimal',
    answer: 161 / 36,
    tolerance: 1e-6,
    answerDisplay: '161/36',
    hints: [
      'Compute $\\Pr[\\max \\le k]$ for each $k$.',
      '$\\mathbb{E}[M] = \\sum_{k \\ge 1} \\Pr[M \\ge k]$, or just count the 36 outcomes by their maximum.',
    ],
    solution: `The maximum equals $k$ in $2k - 1$ of the 36 equally likely outcomes. Hence
$$\\mathbb{E}[M] = \\frac{1}{36}\\sum_{k=1}^{6} k(2k-1) = \\frac{1 + 6 + 15 + 28 + 45 + 66}{36} = \\frac{161}{36} \\approx 4.472.$$`,
  },
  {
    id: 'coupon-eight-sided',
    title: 'Every Face of the Octahedron',
    topic: 'Expectation · Coupon collector',
    difficulty: 'Introductory',
    statement: `A fair **eight-sided** die is rolled repeatedly. What is the **expected number of rolls** until every face has appeared at least once?`,
    answerFormat: 'an exact fraction or a decimal',
    answer: 761 / 35,
    tolerance: 1e-6,
    answerDisplay: '761/35',
    hints: [
      'Split the process into stages: stage $i$ starts when $i - 1$ distinct faces have been seen and ends when a new one appears.',
      'In stage $i$ the success probability of a roll is $(8 - i + 1)/8$, so the stage lasts $8/(8-i+1)$ rolls on average.',
    ],
    solution: `The expected waiting time of stage $i$ is $\\dfrac{8}{9-i}$ (geometric distribution), and by linearity
$$\\mathbb{E} = 8\\sum_{j=1}^{8}\\frac{1}{j} = 8 H_8 = 8 \\cdot \\frac{761}{280} = \\frac{761}{35} \\approx 21.74.$$`,
  },
  {
    id: 'coprime-to-thirty',
    title: 'Strangers to 30',
    topic: 'Inclusion–exclusion · Number theory',
    difficulty: 'Introductory',
    statement: `How many integers between 1 and 1000 (inclusive) are **coprime to 30**?`,
    answerFormat: 'a non-negative integer',
    answer: 266,
    tolerance: 0,
    answerDisplay: '266',
    hints: [
      'An integer is coprime to 30 if it is divisible by none of 2, 3, 5.',
      'Use inclusion–exclusion on the three events, or use the period 30 in which exactly $\\varphi(30) = 8$ residues are coprime.',
    ],
    solution: `Inclusion–exclusion on the multiples of 2, 3, 5:
$$1000 - (500 + 333 + 200) + (166 + 100 + 66) - 33 = 1000 - 1033 + 332 - 33 = 266.$$
Check with periodicity: $1000 = 33\\cdot 30 + 10$, and each block of 30 holds $\\varphi(30) = 8$ coprime numbers, giving $264$, plus those among $991, \\dots, 1000$, namely $991$ and $997$: total $266$.`,
  },
  {
    id: 'sum-of-gcds',
    title: 'Common Factors with a Hundred',
    topic: 'Number theory · Arithmetic functions',
    difficulty: 'Intermediate',
    statement: `Compute $\\displaystyle \\sum_{k=1}^{100} \\gcd(k, 100)$.`,
    answerFormat: 'a positive integer',
    answer: 520,
    tolerance: 0,
    answerDisplay: '520',
    hints: [
      'Group the values of $k$ by the value $d = \\gcd(k, 100)$, which is always a divisor of 100.',
      'For each divisor $d$ of 100, exactly $\\varphi(100/d)$ values of $k$ have $\\gcd(k, 100) = d$.',
    ],
    solution: `The number of $k \\in [1, 100]$ with $\\gcd(k,100) = d$ is $\\varphi(100/d)$. So the sum is the multiplicative function (Pillai's function)
$$P(100) = \\sum_{d \\mid 100} d\\,\\varphi(100/d) = P(4)\\,P(25),$$
with $P(4) = 1\\cdot\\varphi(4) + 2\\cdot\\varphi(2) + 4\\cdot\\varphi(1) = 2 + 2 + 4 = 8$ and $P(25) = 1\\cdot\\varphi(25) + 5\\cdot\\varphi(5) + 25\\cdot\\varphi(1) = 20 + 20 + 25 = 65$. The product is $8 \\cdot 65 = 520$.`,
  },
  {
    id: 'th-before-hh',
    title: 'TH Before HH',
    topic: 'Markov chains · Pattern races',
    difficulty: 'Intermediate',
    statement: `A fair coin is tossed repeatedly. What is the probability that the pattern **TH** appears (as two consecutive tosses) **before** the pattern **HH**?`,
    answerFormat: 'an exact fraction (e.g. 2/3) or a decimal',
    answer: 0.75,
    tolerance: 1e-6,
    answerDisplay: '3/4',
    hints: [
      'Think about how HH can possibly come first. What must the beginning of the sequence look like?',
      'If a tail appears before two consecutive heads, the first head after that tail completes TH.',
    ],
    solution: `Look at the first tail. If it is tossed before two heads in a row have appeared, then the first head after it completes **TH**: every toss between that tail and that head is a tail, so the head is preceded by a T. And HH cannot have come first, by assumption.

So HH wins only when **no tail precedes the first HH**, that is, when the sequence **begins with HH**. This has probability $\\tfrac14$, and in every other case TH comes first. The answer is $1 - \\tfrac14 = \\tfrac34$.

This is a small instance of Penney's game: the second player can always choose a pattern that beats the first player's.`,
  },
];
