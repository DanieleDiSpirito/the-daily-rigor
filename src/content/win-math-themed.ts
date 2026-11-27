import type { MathPuzzle } from '../types';

/* Themed puzzles: the second reinforcement-learning stretch (12 – 16 Dec and 27 – 30 Dec 2026)
   and the contest-essentials days (17 – 19 Dec 2026, before the SWERC). */

export const winRl1Math: MathPuzzle[] = [
  {
    id: 'cycle-policy-evaluation',
    title: 'Evaluating a Cyclic Policy',
    topic: 'Reinforcement learning · Bellman equations',
    difficulty: 'Introductory',
    statement: `An agent moves deterministically around a cycle of three states $s_0 \\to s_1 \\to s_2 \\to s_0 \\to \\cdots$, one step at a time. Leaving $s_0$ pays reward 1, leaving $s_1$ pays 2, and leaving $s_2$ pays 4. The discount factor is $\\gamma = \\tfrac12$.

What is the value $V(s_0)$, the expected discounted return when starting in $s_0$ and following the cycle forever?`,
    answerFormat: 'an exact fraction (e.g. 5/3) or a decimal',
    answer: 24 / 7,
    tolerance: 1e-6,
    answerDisplay: '24/7',
    hints: [
      'Write the Bellman equation for each state: the value of a state is its reward plus $\\gamma$ times the value of its successor.',
      'You get three linear equations $V_0 = 1 + \\tfrac12 V_1$, $V_1 = 2 + \\tfrac12 V_2$, $V_2 = 4 + \\tfrac12 V_0$. Substitute them into each other.',
    ],
    solution: `Substituting the equations into one another,
$$V_0 = 1 + \\tfrac12\\left(2 + \\tfrac12\\left(4 + \\tfrac12 V_0\\right)\\right) = 1 + 1 + 1 + \\tfrac18 V_0,$$
so $\\tfrac78 V_0 = 3$ and $V_0 = \\tfrac{24}{7} \\approx 3.43$. Equivalently, the return is the periodic series $\\frac{1 + 2\\gamma + 4\\gamma^2}{1 - \\gamma^3} = \\frac{3}{7/8}$.`,
  },
  {
    id: 'greedy-lock-in',
    title: 'The Greedy Trap',
    topic: 'Reinforcement learning · Bandits',
    difficulty: 'Intermediate',
    statement: `A two-armed bandit has arms with success probabilities $p_A = \\tfrac34$ and $p_B = \\tfrac12$, unknown to the player. A purely greedy player pulls each arm **once**, then pulls forever the arm that gave the better result (a success beats a failure), breaking a tie with a fair coin.

What is the probability that the player locks on to the **worse** arm $B$?`,
    answerFormat: 'an exact fraction (e.g. 2/5) or a decimal',
    answer: 3 / 8,
    tolerance: 1e-6,
    answerDisplay: '3/8',
    hints: [
      'List the outcomes of the two pulls: both succeed, both fail, one each. In which of them does the player choose $B$?',
      '$\\Pr[\\text{pick } B] = \\Pr[B \\text{ wins}] + \\tfrac12\\Pr[\\text{tie}]$.',
    ],
    solution: `$B$ is chosen when $B$ succeeds and $A$ fails: $\\tfrac12\\cdot\\tfrac14 = \\tfrac18$; or on a tie (both succeed, $\\tfrac34\\cdot\\tfrac12 = \\tfrac38$, or both fail, $\\tfrac14\\cdot\\tfrac12 = \\tfrac18$) with probability $\\tfrac12$ each: $\\tfrac12(\\tfrac38 + \\tfrac18) = \\tfrac14$. The total is $\\tfrac18 + \\tfrac14 = \\tfrac38$. In general $\\Pr = \\tfrac12(1 + p_B - p_A)$: even a very small amount of exploration can trap a greedy agent on a bad arm for ever, which is why exploration is needed.`,
  },
  {
    id: 'average-reward-chain',
    title: 'Reward per Step in the Long Run',
    topic: 'Reinforcement learning · Markov chains',
    difficulty: 'Intermediate',
    statement: `A Markov chain has three states with these transitions: from $A$ it always goes to $B$; from $B$ it goes to $A$ or to $C$ with probability $\\tfrac12$ each; from $C$ it always goes to $A$. Each visit to $A$, $B$, $C$ pays reward $3$, $1$, $6$ respectively.

What is the **average reward per step** in the long run?`,
    answerFormat: 'an exact fraction (e.g. 5/3) or a decimal',
    answer: 14 / 5,
    tolerance: 1e-6,
    answerDisplay: '14/5',
    hints: [
      'In the long run the fraction of time spent in each state is given by the stationary distribution $\\pi$, with $\\pi P = \\pi$.',
      'Express $\\pi_A$ and $\\pi_C$ in terms of $\\pi_B$: all of the visits to $A$ come from $B$ (half of the time) and from $C$.',
    ],
    solution: `The stationary equations are $\\pi_B = \\pi_A$, $\\pi_C = \\tfrac12\\pi_B$ and $\\pi_A = \\tfrac12\\pi_B + \\pi_C$, with $\\pi_A + \\pi_B + \\pi_C = 1$. Hence $\\pi = \\left(\\tfrac25, \\tfrac25, \\tfrac15\\right)$ and the average reward is $\\tfrac25\\cdot 3 + \\tfrac25\\cdot 1 + \\tfrac15 \\cdot 6 = \\tfrac{14}{5} = 2.8$. This is the "average-reward" criterion, an alternative to discounting.`,
  },
  {
    id: 'gae-constant-errors',
    title: 'Advantage with Constant Surprise',
    topic: 'Reinforcement learning · Advantage estimation',
    difficulty: 'Introductory',
    statement: `Generalised advantage estimation defines the advantage at time $t$ as $\\hat A_t = \\sum_{k \\ge 0} (\\gamma\\lambda)^k \\delta_{t+k}$, where $\\delta_s$ are the one-step temporal-difference errors.

In a very long episode every TD error equals 1. For $\\gamma = 0.9$ and $\\lambda = 0.8$, what is $\\hat A_t$ far from the end of the episode?`,
    answerFormat: 'an exact fraction or a decimal',
    answer: 25 / 7,
    tolerance: 1e-6,
    answerDisplay: '25/7',
    hints: [
      'Far from the end, the sum behaves like an infinite geometric series.',
      'The ratio of the series is $\\gamma\\lambda = 0.72$.',
    ],
    solution: `$\\hat A_t = \\sum_{k\\ge0}(0.72)^k\\cdot 1 = \\dfrac{1}{1 - 0.72} = \\dfrac{1}{0.28} = \\dfrac{25}{7} \\approx 3.57$. With $\\lambda = 0$ the advantage would be just $\\delta_t = 1$ (low variance, more bias), and with $\\lambda = 1$ it would be $1/(1-\\gamma) = 10$ (the full Monte Carlo return minus the baseline).`,
  },
  {
    id: 'dash-or-walk',
    title: 'Walk or Dash',
    topic: 'Reinforcement learning · Optimal control',
    difficulty: 'Advanced',
    statement: `A robot is 10 cells from a charging station. At each step it chooses one of two actions:
- **walk**: move exactly one cell closer;
- **dash**: with probability $\\tfrac23$ move two cells closer, and with probability $\\tfrac13$ stay where it is.

Reaching or passing the station ends the episode. Following the best policy, what is the **expected number of steps** to finish from distance 10?`,
    answerFormat: 'an exact fraction (e.g. 7/2) or a decimal',
    answer: 7.5,
    tolerance: 1e-6,
    answerDisplay: '15/2',
    hints: [
      'Let $E(d)$ be the optimal expected number of steps from distance $d$, with $E(0) = 0$, and write the Bellman optimality equation: $E(d) = \\min(\\text{walk}, \\text{dash})$.',
      'For the dash action the equation involves $E(d)$ itself: $E = 1 + \\tfrac23 E(d-2) + \\tfrac13 E$, which solves to $\\tfrac32 + E(d - 2)$.',
    ],
    solution: `Walking gives $1 + E(d-1)$. Dashing gives $\\tfrac32 + E(\\max(d-2, 0))$ after solving the self-referential equation. Computing from $d = 1$: $E(1) = 1$ (walk; a dash would cost 1.5), $E(2) = \\min(2, 1.5) = 1.5$, $E(3) = \\min(2.5, 2.5) = 2.5$, $E(4) = \\min(3.5, 3) = 3$, and so on up to $E(10) = 7.5$: for even distances it is optimal to dash all the way, five times $\\tfrac32$ steps. A dash is worth $\\tfrac43$ cells per step, better than a walk's single cell.`,
  },
];

export const winSwercMath: MathPuzzle[] = [
  {
    id: 'last-two-digits-power',
    title: 'The Last Two Digits',
    topic: 'Number theory · Modular arithmetic',
    difficulty: 'Introductory',
    statement: `What are the last two digits of $7^{2026}$? Give the answer as the number formed by them (for instance 07 would be 7).`,
    answerFormat: 'an integer from 0 to 99',
    answer: 49,
    tolerance: 0,
    answerDisplay: '49',
    hints: [
      'Last two digits means the remainder modulo 100. Powers of 7 are periodic modulo 100: look for the first power congruent to 1.',
      '$7^2 = 49$ and $7^4 = 2401$.',
    ],
    solution: `$7^4 = 2401 \\equiv 1 \\pmod{100}$, so the powers of 7 repeat with period 4. Since $2026 = 4\\cdot 506 + 2$, we have $7^{2026} \\equiv 7^2 = 49 \\pmod{100}$. In a contest this is "fast modular exponentiation", or Euler's theorem when the modulus is coprime to the base: $7^{\\varphi(100)} = 7^{40} \\equiv 1$.`,
  },
  {
    id: 'lattice-triangle-interior',
    title: 'Points Inside a Lattice Triangle',
    topic: 'Geometry · Pick\'s theorem',
    difficulty: 'Intermediate',
    statement: `A triangle has vertices $(0, 0)$, $(9, 4)$ and $(4, 11)$. How many points with integer coordinates lie **strictly inside** it?`,
    answerFormat: 'a non-negative integer',
    answer: 41,
    tolerance: 0,
    answerDisplay: '41',
    hints: [
      'Pick\'s theorem relates the area of a lattice polygon to its interior points $I$ and boundary points $B$: $A = I + B/2 - 1$.',
      'The area comes from the cross product, and the number of lattice points on a segment from $(0,0)$ to $(a, b)$, endpoint included, is $\\gcd(|a|, |b|) + 1$.',
    ],
    solution: `The area is $\\tfrac12\\lvert 9\\cdot 11 - 4\\cdot 4 \\rvert = \\tfrac{83}{2}$. Each side has no lattice point other than its endpoints, since $\\gcd(9,4) = \\gcd(5,7) = \\gcd(4,11) = 1$, so $B = 3$. Pick's theorem gives $I = A - \\tfrac B2 + 1 = \\tfrac{83}{2} - \\tfrac32 + 1 = 41$.`,
  },
  {
    id: 'spanning-trees-grid',
    title: 'Spanning Trees of a Small Grid',
    topic: 'Graph theory · Matrix-tree theorem',
    difficulty: 'Advanced',
    statement: `The $3 \\times 3$ grid graph has 9 vertices (the cells of a tic-tac-toe board) and 12 edges, joining horizontally and vertically adjacent cells. How many **spanning trees** does it have, that is, how many ways are there of choosing 8 of the 12 edges so that all vertices are connected?`,
    answerFormat: 'a positive integer',
    answer: 192,
    tolerance: 0,
    answerDisplay: '192',
    hints: [
      'Kirchhoff\'s matrix-tree theorem: build the Laplacian matrix $L = D - A$; the number of spanning trees is any cofactor of $L$ (delete one row and one column, take the determinant).',
      'Use symmetry if you want a by-hand count: the centre vertex has degree 4, the corners degree 2 and the edge midpoints degree 3.',
    ],
    solution: `The Laplacian has diagonal entries $2, 3, 2, 3, 4, 3, 2, 3, 2$ and $-1$ for adjacent vertices. Deleting the row and column of one corner and evaluating the $8 \\times 8$ determinant (for instance by Gaussian elimination) gives **192**. In a contest the same result comes from a 20-line program that computes a determinant modulo a prime, which is the standard way of counting spanning trees.`,
  },
];

export const winRl2Math: MathPuzzle[] = [
  {
    id: 'return-variance',
    title: 'The Spread of a Return',
    topic: 'Reinforcement learning · Variance',
    difficulty: 'Introductory',
    statement: `An episode lasts two steps. The first reward is 1 or 3 with probability $\\tfrac12$ each, and the second reward is 0 or 4 with probability $\\tfrac12$ each, independently of the first. With discount $\\gamma = \\tfrac12$, the return is $G = R_1 + \\gamma R_2$.

What is the **variance** of $G$?`,
    answerFormat: 'a number',
    answer: 2,
    tolerance: 1e-9,
    answerDisplay: '2',
    hints: [
      'The two rewards are independent, so their variances add, after taking into account the factor applied to each.',
      '$\\mathrm{Var}(aX) = a^2\\mathrm{Var}(X)$. For a variable taking two equally likely values $u, v$ the variance is $\\left(\\tfrac{u-v}{2}\\right)^2$.',
    ],
    solution: `$\\mathrm{Var}(R_1) = 1$ (values 1 and 3, half-difference 1) and $\\mathrm{Var}(R_2) = 4$ (values 0 and 4, half-difference 2). Then $\\mathrm{Var}(G) = \\mathrm{Var}(R_1) + \\gamma^2\\mathrm{Var}(R_2) = 1 + \\tfrac14\\cdot 4 = 2$.`,
  },
  {
    id: 'effective-sample-size',
    title: 'How Many Samples Are Left?',
    topic: 'Reinforcement learning · Importance sampling',
    difficulty: 'Intermediate',
    statement: `Four trajectories collected with one policy are reweighted to evaluate another, with importance weights $1, 1, 2, 4$. The **effective sample size** of a weighted sample is $\\dfrac{\\left(\\sum_i w_i\\right)^2}{\\sum_i w_i^2}$.

What is the effective sample size here?`,
    answerFormat: 'an exact fraction (e.g. 7/3) or a decimal',
    answer: 32 / 11,
    tolerance: 1e-6,
    answerDisplay: '32/11',
    hints: [
      'Compute the sum of the weights and the sum of their squares.',
      'Equal weights would give an effective size equal to the number of samples; very unequal weights give less.',
    ],
    solution: `$\\sum w_i = 1 + 1 + 2 + 4 = 8$ and $\\sum w_i^2 = 1 + 1 + 4 + 16 = 22$. So $\\text{ESS} = \\dfrac{64}{22} = \\dfrac{32}{11} \\approx 2.91$: the four trajectories are worth fewer than three equally weighted ones, because one of them carries half of the total weight.`,
  },
  {
    id: 'epsilon-greedy-first-explore',
    title: 'Waiting for an Exploratory Action',
    topic: 'Reinforcement learning · Exploration',
    difficulty: 'Introductory',
    statement: `An agent with 5 actions is $\\varepsilon$-greedy with $\\varepsilon = 0.1$: with probability $0.9$ it takes the greedy action, and with probability $0.1$ it takes an action chosen **uniformly among all 5** (so the greedy one can be picked by chance too).

What is the expected number of steps until the first time the agent takes a **non-greedy** action?`,
    answerFormat: 'an exact fraction or a decimal',
    answer: 12.5,
    tolerance: 1e-6,
    answerDisplay: '25/2',
    hints: [
      'First find the probability that a single step is non-greedy.',
      'The waiting time for the first success of independent trials with success probability $q$ has expectation $1/q$.',
    ],
    solution: `A step is non-greedy with probability $q = 0.1\\cdot\\tfrac45 = 0.08$ (exploring, and then not hitting the greedy action). The number of steps until the first non-greedy one is geometric with mean $1/q = 12.5$.`,
  },
  {
    id: 'one-armed-bandit-three-pulls',
    title: 'Risk or the Sure Thing',
    topic: 'Reinforcement learning · Bayesian bandits',
    difficulty: 'Advanced',
    statement: `A player has exactly **three pulls**. Pulling the *safe* arm always pays 0.55. Pulling the *risky* arm pays 1 with probability $\\theta$ and 0 otherwise, where $\\theta$ is unknown and has a uniform prior on $[0, 1]$ (updated after each pull by Bayes' rule). The pulls are made one after another and the outcomes are observed.

What is the **expected total reward** of the best strategy?`,
    answerFormat: 'a decimal number (e.g. 1.5)',
    answer: 1.725,
    tolerance: 1e-6,
    answerDisplay: '69/40 = 1.725',
    hints: [
      'The state is the number of pulls left and the pair $(a, b)$ = (successes + 1, failures + 1) of the risky arm; the posterior mean of $\\theta$ is $a/(a+b)$. Work backwards from the last pull.',
      'With one pull left the best choice is $\\max(0.55, a/(a+b))$. Then use $v_n(a,b) = \\max\\left(0.55 + v_{n-1}(a,b),\\ p(1 + v_{n-1}(a+1,b)) + (1-p)v_{n-1}(a,b+1)\\right)$ with $p = a/(a+b)$.',
    ],
    solution: `Write $v_n(a, b)$ for the optimal expected reward with $n$ pulls left. With one pull left: $v_1(1,1) = 0.55$, $v_1(2,1) = \\tfrac23$, $v_1(1,2) = 0.55$, $v_1(3,1) = 0.75$, $v_1(2,2) = 0.55$, $v_1(1,3) = 0.55$.

With two left: $v_2(1,1) = 1.1083$ (safe then optimal gives $0.55 + 0.55 = 1.1$, risky gives $\\tfrac12(1 + \\tfrac23) + \\tfrac12 \\cdot 0.55 = 1.1083$), $v_2(2,1) = 1.35$ (risky) and $v_2(1,2) = 1.1$ (safe).

With three left, starting from $(1,1)$: the safe arm gives $0.55 + v_2(1,1) = 1.6583$, while the risky one gives $\\tfrac12(1 + v_2(2,1)) + \\tfrac12 v_2(1,2) = \\tfrac12(2.35) + \\tfrac12(1.1) = 1.725$. So the best first move is to **explore**, for an expected total of $1.725 = \\tfrac{69}{40}$, the value of information.`,
  },
];
