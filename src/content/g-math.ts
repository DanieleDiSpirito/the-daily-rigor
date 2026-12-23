import type { MathPuzzle } from '../types';

/* Interview classics: the puzzles and probability questions that big-tech interviews keep coming back to (24 December 2026 – 10 January 2027).
   Each one asks for a single number and explains the reasoning that an interviewer wants to hear. */

const all: MathPuzzle[] = [
  {
    id: 'night-bridge',
    title: 'Crossing the Bridge at Night',
    topic: 'Interview classics · Greedy vs optimal',
    difficulty: 'Introductory',
    statement: `Four people must cross a narrow bridge at night with a single torch. The bridge holds at most **two** people at a time, and anyone on it needs the torch. The four need 1, 2, 5 and 10 minutes to cross; a pair walks at the pace of the slower person. The torch has to be carried back by hand, it cannot be thrown.

What is the **minimum total time**, in minutes, for all four to get across?`,
    answerFormat: 'an integer number of minutes',
    answer: 17,
    tolerance: 0,
    answerDisplay: '17',
    hints: [
      'The obvious plan (the fastest person escorts everyone) is not optimal. The two slowest people should cross **together**, so that their long times are paid once.',
      'Send the 1 and the 2 first, bring the torch back with one of them, send the 5 and the 10 together, and bring the torch back with the other one.',
    ],
    solution: `The plan: (1, 2) cross: **2** min; 1 returns: **1**; (5, 10) cross: **10**; 2 returns: **2**; (1, 2) cross: **2**. Total $2 + 1 + 10 + 2 + 2 = 17$.

The "escort" plan, where the 1 takes each person over and comes back, costs $2 + 1 + 5 + 1 + 10 = 19$. In general, with times $a \\le b \\le c \\le d$ there are two ways to move the two slowest across, and the best total is the cheaper of the two patterns, $a + 3b + d$ (the plan above, $1 + 6 + 10 = 17$) and $2a + b + c + d$ (the escort, $2 + 2 + 5 + 10 = 19$). The lesson that interviewers want to hear is that a greedy choice ("always the fastest") has to be checked against an exchange argument.`,
  },
  {
    id: 'thousand-doors',
    title: 'One Thousand Lockers',
    topic: 'Interview classics · Number theory',
    difficulty: 'Introductory',
    statement: `A corridor has 1000 lockers, all closed. A student walks along it and toggles (opens if closed, closes if open) **every** locker; a second student toggles every 2nd locker, a third one every 3rd, and so on, up to the 1000th student, who toggles only locker 1000.

How many lockers are open at the end?`,
    answerFormat: 'an integer',
    answer: 31,
    tolerance: 0,
    answerDisplay: '31',
    hints: [
      'Locker $n$ is toggled once by every student whose number divides $n$. When is the number of divisors odd?',
      'Divisors come in pairs $d, n/d$, except when $d = n/d$.',
    ],
    solution: `Locker $n$ ends open exactly when it is toggled an **odd** number of times, that is, when $n$ has an odd number of divisors. Divisors pair up as $(d, n/d)$, so the count is odd only when one divisor is paired with itself: $n$ is a **perfect square**.

The squares up to 1000 are $1^2, 2^2, \\dots, 31^2 = 961$ ($32^2 = 1024$ is too large), so **31** lockers are open.`,
  },
  {
    id: 'pirate-coins',
    title: 'The Pirates and the Gold',
    topic: 'Interview classics · Backward induction',
    difficulty: 'Advanced',
    statement: `Five perfectly rational pirates, ranked 1 (the most senior) to 5, have to split 100 gold coins. The most senior pirate proposes a split; then **all** the pirates, proposer included, vote. If **at least half** of them accept, the split is adopted; otherwise the proposer is thrown overboard and the next in rank proposes, with the same rules.

Each pirate wants, in this order: to survive; to get as many coins as possible; and, other things being equal, to see others thrown overboard. Nobody makes promises or deals: only the proposed split matters.

How many coins does pirate 1 keep in the best split they can propose?`,
    answerFormat: 'an integer',
    answer: 98,
    tolerance: 0,
    answerDisplay: '98',
    hints: [
      'Work backwards. With only pirates 4 and 5 left, what happens?',
      'With 3 pirates left, the proposer needs 2 votes out of 3: their own and one more. Whose vote is cheapest? Someone who would get 0 in the next round.',
    ],
    solution: `Solve it from the end, assuming that each pirate accepts a split only if it gives them strictly more than what they would get once the proposer is thrown overboard.

- **Pirates 4, 5.** Pirate 4 proposes $(100, 0)$; his own vote is half of the votes, enough to pass.
- **Pirates 3, 4, 5.** Pirate 3 needs 2 votes: his own and one more. If he is thrown overboard, pirate 5 gets 0, so one coin buys his vote: $(99, 0, 1)$.
- **Pirates 2 to 5.** Pirate 2 needs 2 votes out of 4. If he is thrown overboard, pirate 4 gets 0, so one coin buys him: $(99, 0, 1, 0)$ for pirates 2, 3, 4, 5.
- **All five.** Pirate 1 needs 3 votes: his own and two more. If he is thrown overboard, pirates 3 and 5 would get 0 (pirate 2 would get 99 and pirate 4 one coin), so one coin each buys them: $(98, 0, 1, 0, 1)$.

Pirate 1 keeps **98** coins.`,
  },
  {
    id: 'two-jugs',
    title: 'Measuring with Two Jugs',
    topic: 'Interview classics · Search',
    difficulty: 'Intermediate',
    statement: `You have an unlimited supply of water, a jug of capacity 8 litres and a jug of capacity 5 litres, both with no markings. One **step** is one of: fill a jug completely from the tap; empty a jug completely; pour one jug into the other until the source is empty or the destination is full.

What is the smallest number of steps needed to have exactly **4 litres** in one of the jugs?`,
    answerFormat: 'an integer number of steps',
    answer: 10,
    tolerance: 0,
    answerDisplay: '10',
    hints: [
      'The states are the pairs (litres in the big jug, litres in the small jug). From each state there are at most six moves: a breadth-first search over a small graph.',
      'Think of repeatedly filling the 5-litre jug and pouring it into the 8-litre one. The amounts you can reach are the multiples of 5 modulo 8.',
    ],
    solution: `A possible sequence of states $(8\\text{-jug}, 5\\text{-jug})$: fill the 5 → (0,5); pour → (5,0); fill the 5 → (5,5); pour → (8,2); empty the 8 → (0,2); pour → (2,0); fill the 5 → (2,5); pour → (7,0); fill the 5 → (7,5); pour → (8,4). That is **10** steps, and a breadth-first search over the pairs of levels shows that there is no shorter one.

Number-theoretically, the quantities that can be measured are the multiples of $\\gcd(8,5) = 1$ (so every integer up to 8 is possible); the multiple of 5 that is $\\equiv 4 \\pmod 8$ is $20 = 4\\cdot 5$, which explains why the 5-litre jug has to be filled four times.`,
  },
  {
    id: 'clock-perpendicular',
    title: 'Right Angles on the Clock',
    topic: 'Interview classics · Relative motion',
    difficulty: 'Intermediate',
    statement: `On an analog clock the hour hand and the minute hand move continuously at constant speeds.

How many times in one full day (24 hours, from 00:00 inclusive to the next 00:00 exclusive) are the two hands **exactly perpendicular**?`,
    answerFormat: 'an integer',
    answer: 44,
    tolerance: 0,
    answerDisplay: '44',
    hints: [
      'Look at the angle of the minute hand measured from the hour hand: it grows steadily, by $360° - 30° = 330°$ every hour.',
      'In 12 hours the minute hand gains 11 full turns on the hour hand. In each relative turn the angle passes through 90° and through 270° once.',
    ],
    solution: `The minute hand turns 12 times faster than the hour hand, so in 12 hours it gains $12 - 1 = 11$ full turns over the hour hand. During each relative turn the angle between the hands takes the value $90°$ once and the value $270°$ once, and both count as perpendicular. So there are $2 \\times 11 = 22$ right angles in 12 hours and **44** in a day.

(For comparison, the hands overlap 11 times in 12 hours, 22 times a day, and are opposite 22 times.)`,
  },
  {
    id: 'hexagon-ants',
    title: 'Six Ants on a Hexagon',
    topic: 'Interview classics · Probability',
    difficulty: 'Intermediate',
    statement: `An ant sits on each vertex of a regular hexagon. At the same moment every ant independently picks one of the two edges at its vertex, with probability $\\tfrac12$ each, and walks along it to the other end at the same speed.

What is the probability that **no two ants ever meet** (neither head-on along an edge nor at a vertex)?`,
    answerFormat: 'an exact fraction (e.g. 1/9) or a decimal',
    answer: 1 / 32,
    tolerance: 1e-6,
    answerDisplay: '1/32',
    hints: [
      'Look at what happens to two neighbouring ants: when do they collide?',
      'Two ants meet on an edge when they walk towards each other. If the ants do not all choose the same direction around the hexagon, there is a place where one goes clockwise and the next one goes counter-clockwise.',
    ],
    solution: `Call a choice *clockwise* or *counter-clockwise*. If all six ants go the same way, they chase each other around the hexagon and never meet. If the directions are mixed, going around the hexagon then going around the hexagon there is somewhere an ant moving clockwise whose clockwise neighbour moves counter-clockwise; these two walk towards each other on the same edge and meet.

So only 2 of the $2^6 = 64$ equally likely choices are safe: the probability is $\\tfrac{2}{64} = \\tfrac{1}{32}$. For $n$ ants it is $2/2^n = 1/2^{n-1}$; the version with 3 ants on a triangle has answer $\\tfrac14$.`,
  },
  {
    id: 'monty-hundred',
    title: 'Monty Hall with a Hundred Doors',
    topic: 'Interview classics · Conditional probability',
    difficulty: 'Intermediate',
    statement: `A prize is behind one of 100 doors, uniformly at random; the other 99 hide nothing. You choose a door. The host, who knows where the prize is, then opens **98** of the other doors, all empty, leaving only one other door closed (if you chose the right door, he leaves a random one of the others). You are offered the chance to switch to that remaining closed door.

What is the probability of winning the prize if you **switch**?`,
    answerFormat: 'an exact fraction (e.g. 9/10) or a decimal',
    answer: 0.99,
    tolerance: 1e-6,
    answerDisplay: '99/100',
    hints: [
      'When is switching a mistake? Only if your first choice was already right.',
      'Your first pick is correct with probability $\\tfrac1{100}$, and nothing that the host does changes that: he is forced to open empty doors.',
    ],
    solution: `Switching wins **unless** your first choice was the prize, which happens with probability $\\tfrac{1}{100}$. Since the host's action carries no information about your own door (he can always open 98 empty doors), your door keeps its prior probability $\\tfrac1{100}$, and the remaining closed door carries all the rest: $\\tfrac{99}{100}$. The 3-door version is the same argument with $\\tfrac23$. The exaggeration makes the intuition easier to see: the host has *pointed at* the single door, out of 99, that he could not open.`,
  },
  {
    id: 'twelve-coins',
    title: 'The Heavy-or-Light Coin',
    topic: 'Interview classics · Information theory',
    difficulty: 'Advanced',
    statement: `Among $n$ coins that look identical, exactly one is counterfeit and has a different weight (**heavier or lighter**, you do not know which). You only have a balance scale, with no reference weights and no extra genuine coin, and you are allowed **3 weighings**. Your goal is to find the counterfeit coin and also to tell whether it is heavier or lighter.

What is the **largest** $n$ for which this is always possible?`,
    answerFormat: 'an integer',
    answer: 12,
    tolerance: 0,
    answerDisplay: '12',
    hints: [
      'Count the possibilities: each coin can be counterfeit in two ways. How many different outcomes can three weighings have?',
      'Every pair (coin, heavier or lighter) must lead to its own outcome. Study the first weighing, with $m$ coins on each pan: what must hold after it balances, and after it tips?',
    ],
    solution: `There are $2n$ possible situations (which coin, heavier or lighter) and three weighings have $3^3 = 27$ outcomes, so a rough bound is $n \\le 13$. A closer look at the first weighing, with $m$ coins on each pan, gives the exact answer.

- If the pans **tip**, say the left one is heavier, there are $2m$ candidates (the $m$ coins on the left may be heavy, the $m$ on the right may be light). Two weighings have only $3^2 = 9$ outcomes, so $2m \\le 9$ and $m \\le 4$.
- If the pans **balance**, the $n - 2m$ coins left aside are still unknown (heavier or lighter), but the $2m$ weighed coins are now known to be genuine. Two weighings can then handle at most $(3^2 - 1)/2 = 4$ such coins, so $n - 2m \\le 4$.

Hence $n \\le 2 \\cdot 4 + 4 = \\mathbf{12}$, and 12 is achievable: weigh coins 1–4 against 5–8 and continue as the two cases above prescribe (we also checked it exhaustively). For $k$ weighings the maximum is $(3^k - 3)/2$, which is 39 for $k = 4$.`,
  },
  {
    id: 'fair-from-biased',
    title: 'A Fair Coin from a Biased One',
    topic: 'Interview classics · Expected value',
    difficulty: 'Intermediate',
    statement: `You only have a coin that lands heads with probability $\\tfrac13$. To produce one fair random bit, you flip it **twice**: if you see HT you output 0, if you see TH you output 1, and in the other cases (HH or TT) you throw the pair away and start again.

What is the **expected number of coin flips** needed to produce one fair bit?`,
    answerFormat: 'an exact fraction (e.g. 7/3) or a decimal',
    answer: 4.5,
    tolerance: 1e-6,
    answerDisplay: '9/2',
    hints: [
      'First compute the probability that one attempt (a pair of flips) is successful.',
      'The number of attempts is geometric. Each attempt costs 2 flips.',
    ],
    solution: `With $p = \\tfrac13$ and $q = \\tfrac23$, the pairs HT and TH both have probability $pq = \\tfrac29$, so a pair succeeds with probability $2pq = \\tfrac49$, and the two successful outcomes are equally likely: the bit is **fair whatever** $p$ is (this is von Neumann's trick). The number of pairs needed is geometric with mean $\\tfrac{1}{2pq} = \\tfrac94$, each pair costing 2 flips: $\\tfrac{9}{4}\\cdot 2 = \\tfrac{9}{2}$ flips.

In general the cost is $\\tfrac{1}{pq}$ flips per bit; it is wasteful (information theory allows about $1/H(p)$), and the classic follow-up is how to recycle the discarded HH and TT pairs.`,
  },
  {
    id: 'staircase-ten',
    title: 'Climbing the Stairs',
    topic: 'Interview classics · Dynamic programming',
    difficulty: 'Introductory',
    statement: `A staircase has 10 steps. You climb it taking 1, 2 or 3 steps at a time.

In how many different **sequences of moves** can you reach the top?`,
    answerFormat: 'an integer',
    answer: 274,
    tolerance: 0,
    answerDisplay: '274',
    hints: [
      'Look at the last move: it was a 1, a 2 or a 3. How many ways are there to reach the step before?',
      'Let $f(n)$ be the number of ways: $f(0) = 1$ and $f(n) = f(n-1) + f(n-2) + f(n-3)$.',
    ],
    solution: `Let $f(n)$ count the ways to reach step $n$. The last move was 1, 2 or 3 steps, so $f(n) = f(n-1) + f(n-2) + f(n-3)$, with $f(0) = 1$ and $f(k) = 0$ for $k < 0$. The values are
$$1, 1, 2, 4, 7, 13, 24, 44, 81, 149, 274,$$
so $f(10) = \\mathbf{274}$. This is the **tribonacci** sequence; with steps of 1 and 2 only it would be Fibonacci. The same recurrence, in code, is the warm-up of many interviews, and the follow-up is to compute $f(n)$ for a huge $n$ with matrix exponentiation.`,
  },
  {
    id: 'lost-boarding-pass',
    title: 'The Passenger with No Ticket',
    topic: 'Interview classics · Symmetry',
    difficulty: 'Advanced',
    statement: `One hundred passengers board a plane with 100 seats, in order, each holding a ticket with an assigned seat. The first passenger has lost the ticket and sits in a seat chosen **uniformly at random**. Every following passenger sits in their own seat if it is free; otherwise they choose uniformly at random among the free seats.

What is the probability that the **last** passenger gets their own seat?`,
    answerFormat: 'an exact fraction (e.g. 2/5) or a decimal',
    answer: 0.5,
    tolerance: 1e-6,
    answerDisplay: '1/2',
    hints: [
      'Consider only two seats: seat 1 (the first passenger\'s own) and seat 100 (the last one\'s). Which of the two is taken first by someone sitting at random?',
      'Whenever a displaced passenger has to choose at random, seat 1 and seat 100 are equally likely to be picked, as long as both are free. And once either of them is taken, the story is decided.',
    ],
    solution: `The key observation: the process ends in one of two ways. Either seat 1 is taken by a random-choosing passenger before seat 100 is, and then every later passenger finds their seat free (including the last one, who gets seat 100), or seat 100 is taken before seat 1, and then the last passenger finds it occupied. Each time a passenger chooses at random among free seats, seats 1 and 100 are both free and equally likely, so by **symmetry** the first one of the two to be chosen is seat 1 or seat 100 with probability $\\tfrac12$ each. The answer is $\\tfrac12$, for any number of passengers.`,
  },
  {
    id: 'count-ones-thousand',
    title: 'Counting the Ones',
    topic: 'Interview classics · Counting',
    difficulty: 'Introductory',
    statement: `You write down all the integers from 1 to 1000 in decimal, one after the other.

How many times does the **digit 1** appear in total?`,
    answerFormat: 'an integer',
    answer: 301,
    tolerance: 0,
    answerDisplay: '301',
    hints: [
      'Count position by position. Write the numbers from 000 to 999 with three digits (a leading 0 does not matter for counting ones).',
      'Each of the 3 positions shows a 1 in exactly $\\tfrac1{10}$ of the 1000 numbers. Don\'t forget the number 1000.',
    ],
    solution: `Among the numbers $000, \\dots, 999$, each of the three positions holds a given digit in exactly $100$ of the 1000 numbers, so there are $3 \\times 100 = 300$ ones. Leading zeros contain no ones, so the numbers 1 to 999 contribute the same 300, and the number $1000$ adds one more: $\\mathbf{301}$.`,
  },
  {
    id: 'cake-cuts',
    title: 'Slicing the Cake',
    topic: 'Interview classics · Recurrences',
    difficulty: 'Intermediate',
    statement: `A round cake is cut with **5 straight planar cuts** (each cut is a plane through the whole cake, and the pieces are not moved between cuts).

What is the **maximum number of pieces** that you can get?`,
    answerFormat: 'an integer',
    answer: 26,
    tolerance: 0,
    answerDisplay: '26',
    hints: [
      'Solve the same problem in the plane first: the maximum number of regions cut by $n$ lines is $1 + n(n+1)/2$.',
      'The $n$-th plane meets the previous $n-1$ planes in $n-1$ lines, which cut it into regions; each region splits one piece of the cake in two.',
    ],
    solution: `Let $P(n)$ be the maximum number of pieces with $n$ cuts. The $n$-th plane, in the best case, intersects each of the previous $n - 1$ planes in a different line inside the cake, and these lines cut the new plane into at most $1 + \\tfrac{(n-1)n}{2}$ regions; each region divides one existing piece into two, so
$$P(n) = P(n-1) + 1 + \\tfrac{n(n-1)}{2}.$$
With $P(0) = 1$: $2, 4, 8, 15, \\mathbf{26}$. The closed form is $P(n) = \\binom n0 + \\binom n1 + \\binom n2 + \\binom n3$, which gives $1 + 5 + 10 + 10 = 26$ for $n = 5$ (these are the "cake numbers").`,
  },
  {
    id: 'train-and-fly',
    title: 'The Fly Between the Trains',
    topic: 'Interview classics · Reframing',
    difficulty: 'Introductory',
    statement: `Two trains are 180 km apart on the same track and head towards each other, at 20 km/h and 40 km/h. A fly starts from the front of the slower train and flies towards the other train at 90 km/h; when it reaches it, it instantly turns back to the first train, then back again, and so on, until the trains meet and the fly is crushed.

What is the **total distance**, in km, flown by the fly?`,
    answerFormat: 'an integer number of km',
    answer: 270,
    tolerance: 0,
    answerDisplay: '270',
    hints: [
      'There is an infinite series of legs, but you do not need to sum it. How long does the fly fly for?',
      'The trains close the gap at $20 + 40 = 60$ km/h.',
    ],
    solution: `The trains approach each other at $60$ km/h, so they meet after $180/60 = 3$ hours. The fly flies for exactly that time at 90 km/h: $90 \\times 3 = \\mathbf{270}$ km. Summing the infinite series of legs gives the same value, but needs far more work: the lesson is to find the quantity that is easy to compute (here, the *time*) instead of tracking the process.`,
  },
  {
    id: 'squares-on-board',
    title: 'Squares on a Chessboard',
    topic: 'Interview classics · Counting',
    difficulty: 'Introductory',
    statement: `Count **all the squares** of every size, with sides along the grid lines, that can be found on a standard $8 \\times 8$ chessboard: the 64 small ones, the $2\\times 2$ ones made of four small squares, and so on, up to the whole board.

How many squares are there?`,
    answerFormat: 'an integer',
    answer: 204,
    tolerance: 0,
    answerDisplay: '204',
    hints: [
      'How many $k \\times k$ squares are there? Count the positions of the top-left corner.',
      'A $k\\times k$ square fits in $(9 - k)^2$ positions, for $k = 1, \\dots, 8$.',
    ],
    solution: `A $k \\times k$ square has its top-left corner in one of $(8 - k + 1)^2$ cells, so the total is
$$\\sum_{k=1}^{8} (9 - k)^2 = 8^2 + 7^2 + \\dots + 1^2 = \\frac{8\\cdot 9\\cdot 17}{6} = \\mathbf{204}.$$
In general an $n \\times n$ board holds $\\tfrac{n(n+1)(2n+1)}{6}$ squares. (Counting all rectangles instead gives $\\binom92^2 = 1296$.)`,
  },
  {
    id: 'semicircle-points',
    title: 'Three Points on a Circle',
    topic: 'Interview classics · Geometric probability',
    difficulty: 'Advanced',
    statement: `Three points are chosen independently and uniformly at random on a circle.

What is the probability that all three lie on some **semicircle** (a half of the circle, bounded by a diameter)?`,
    answerFormat: 'an exact fraction (e.g. 2/5) or a decimal',
    answer: 3 / 4,
    tolerance: 1e-6,
    answerDisplay: '3/4',
    hints: [
      'Split the event into three cases, one for each point being the "first" point going clockwise, and show that they are disjoint with equal probability.',
      'Fix one point $A$. The other two lie in the semicircle that starts at $A$ going clockwise with probability $\\tfrac14$.',
    ],
    solution: `Say that point $A$ is the **first** of the three if the other two lie within the half circle that starts at $A$ and extends clockwise. Given $A$, each other point lies in that half circle with probability $\\tfrac12$, independently, so $\\Pr[A \\text{ is first}] = \\tfrac14$. These three events are mutually exclusive, and their union is exactly the event that the points fit in a semicircle: when they do, exactly one of them is the first in the clockwise order. So the total is $3 \\cdot \\tfrac14 = \\tfrac34$. In general, $n$ points lie in a semicircle with probability $n/2^{n-1}$.`,
  },
  {
    id: 'noncrossing-handshakes',
    title: 'Handshakes Across the Table',
    topic: 'Interview classics · Catalan numbers',
    difficulty: 'Advanced',
    statement: `Twelve people sit around a round table. They shake hands in pairs, all at the same time, so that everyone shakes exactly one hand, and **no two handshakes cross** (the arms would cross over the table).

In how many different ways can this happen? (The seats are distinguishable.)`,
    answerFormat: 'an integer',
    answer: 132,
    tolerance: 0,
    answerDisplay: '132',
    hints: [
      'Take person 1. Who can they shake hands with, if the handshakes cannot cross? The people between them and their partner must pair up among themselves.',
      'If $C_n$ counts the ways for $2n$ people, then $C_n = \\sum_{i=0}^{n-1} C_i\\, C_{n-1-i}$, the Catalan recurrence.',
    ],
    solution: `Person 1 shakes hands with someone in an even position, leaving an even number $2i$ of people on one side and $2(n-1-i)$ on the other, who cannot interact with each other. So $C_n = \\sum_{i=0}^{n-1} C_i C_{n-1-i}$, with $C_0 = 1$: $1, 1, 2, 5, 14, 42, \\mathbf{132}$. For $n = 6$ pairs (12 people) the answer is the Catalan number $C_6 = \\tfrac{1}{7}\\binom{12}{6} = 132$.

The same count appears as the number of balanced bracket sequences, of binary trees and of triangulations of a polygon: recognising a Catalan structure is a classic interview insight.`,
  },
  {
    id: 'first-six-wins',
    title: 'First to Roll a Six',
    topic: 'Interview classics · Geometric series',
    difficulty: 'Introductory',
    statement: `Alice and Bob take turns rolling a fair six-sided die, Alice first. The first one to roll a **six** wins.

What is the probability that **Alice** wins?`,
    answerFormat: 'an exact fraction (e.g. 3/7) or a decimal',
    answer: 6 / 11,
    tolerance: 1e-6,
    answerDisplay: '6/11',
    hints: [
      'Alice wins at her $k$-th roll if the previous $2(k-1)$ rolls were all non-sixes and she then rolls a six.',
      'Or use a first-step argument: let $p$ be the probability that the player who rolls first wins. If the first roll is not a six, the roles are swapped.',
    ],
    solution: `Let $p$ be the winning probability of the player who rolls first. They win immediately with probability $\\tfrac16$; with probability $\\tfrac56$ they miss, and then the opponent becomes the first roller, who wins with probability $p$, so
$$p = \\tfrac16 + \\tfrac56\\,(1 - p) \\quad\\Rightarrow\\quad p = \\tfrac{6}{11}.$$
Equivalently, the geometric series $\\tfrac16 \\sum_{k \\ge 0} (\\tfrac56)^{2k} = \\tfrac16 \\cdot \\tfrac{1}{1 - 25/36} = \\tfrac{6}{11}$. The advantage of rolling first is small but real.`,
  },
];

/** The order of the days, 24 December to 10 January: gentle counting problems first, the long reasoning chains towards the end. */
const ORDER = [
  'night-bridge', 'thousand-doors', 'squares-on-board', 'staircase-ten', 'count-ones-thousand', 'train-and-fly', 'first-six-wins', 'two-jugs',
  'clock-perpendicular', 'hexagon-ants', 'monty-hundred', 'lost-boarding-pass', 'fair-from-biased', 'cake-cuts', 'semicircle-points', 'noncrossing-handshakes', 'pirate-coins', 'twelve-coins',
];

export const googleMath: MathPuzzle[] = ORDER.map((id) => { const p = all.find((x) => x.id === id); if (!p) throw new Error(`unknown interview puzzle ${id}`); return p; });
