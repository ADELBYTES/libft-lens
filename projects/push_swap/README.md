# push_swap: a reference implementation (subject v1.2)

A complete push_swap for subject v1.2, written for libft Lens: four strategies, the disorder metric, `--bench`, the subject's errors, a Makefile that does not relink, and code that follows the Norm. Read it after you have built your own, or to see one way to meet each rule.

```sh
make
./push_swap 2 1 3 6 5 8
./push_swap --bench --medium $(shuf -i 0-9999 -n 100) | wc -l
```

In libft Lens, push_swap is a guided project built from these files, one exercise per file. Its simulator's **Your push_swap** runs your own files (using these for the ones you have not finished), animates the operations and shows the `--bench` output.

## Usage

```
./push_swap [--simple | --medium | --complex | --adaptive] [--bench] numbers...
```

- Numbers can be separate arguments or one quoted argument (`"3 2 1"`). The first number is the top of stack a.
- `--adaptive` is the default. At most one strategy flag is allowed.
- `--bench` prints, on standard error, the disorder (two decimals), the strategy and its complexity class, the total number of operations and the count of each one.
- Nothing is printed when there are no numbers or they are already sorted.
- `Error` and a newline go to standard error for a word that is not an integer, a number outside the int range, a duplicate, an empty argument, an unknown flag or two strategy flags.

## How it works

- **Ranks.** The numbers are replaced by their ranks (0 to n − 1) before sorting. The order is the same, so the operations are the same, and every strategy can reason about positions instead of values.
- **Disorder.** A merge sort of the input both finds the ranks and counts the pairs in the wrong order (each time it takes a number from the right half first, every number left in the left half was bigger). So the disorder costs O(n log n) instead of O(n²). Thresholds are compared without floats: disorder < 0.2 when `mistakes × 5 < pairs`, < 0.5 when `mistakes × 2 < pairs`.
- **Stacks.** Each stack is a ring buffer of n integers, so every operation costs O(1) whatever the stack size.
- **Output.** Operations are written through a 4 KB buffer, so 6,000 lines take a handful of `write` calls.

## The four strategies

| Strategy | Class (operations) | How | 100 numbers | 500 numbers |
|---|---|---|---|---|
| `--simple`: selection | O(n²) | Bring the smallest number of a to the top by the shorter rotation, push it to b, repeat; sort the last three in at most two moves; push everything back. | ~1,450 | ~32,700 |
| `--medium`: chunk | O(n√n) | A window of about 1.5 √n ranks slides up as numbers leave a: ranks inside it go to b, and the lowest of them sink to b's bottom (so b ends up as a valley). Then the largest of b comes back each time, by the shorter rotation. | ~580, **excellent** | ~5,100, **excellent** |
| `--complex`: binary radix | O(n log n) | Least significant bit first, on the ranks: per bit, zeros go to b and come back on top, ones stay in a. ⌈log₂ n⌉ passes of n moves, plus the returns. | 1,084, good | 6,784, good |
| `--adaptive` | by regime | disorder < 0.2: simple · < 0.5: medium · otherwise: complex. Five numbers or fewer always take the simple path. | ≤ 1,084 | ≤ 6,784 |

(Measured over random inputs; three numbers take at most 2 operations and five at most 10.)

**Why these thresholds.** Selection sort is O(n²) in general, but on an almost sorted input the smallest number is usually near the top, so it costs barely more than the 2n pushes. That is why low disorder (< 0.2) is the cheapest regime for it. Chunk sorting does not care much about order and has the best constant at medium disorder. Radix does the same number of passes on any input, which suits the most scrambled ones (≥ 0.5), where nothing else has an advantage.

**Upper bounds** (n numbers, in operations):
- **Simple:** each of the n − 3 extractions rotates at most n/2 times, so at most n²/2 + 2n.
- **Medium:** with a window of k ≈ 1.5√n, a number is passed over by `ra` while fewer than k smaller numbers remain unpushed: at most about n·(n/k) = O(n√n) rotations in the first phase. The return phase rotates b at most half its size per number, but the valley shape keeps the next largest near an end. The whole is O(n√n).
- **Complex:** ⌈log₂ n⌉ passes, each with n `ra`/`pb` and at most n `pa`, so at most 2n⌈log₂ n⌉.

**Space** is O(n) for each strategy: the two ring buffers, plus a temporary array for the merge sort.

## Files

| File | What it holds |
|---|---|
| `push_swap.h` | the stacks, the operation codes, the prototypes |
| `main.c` | arguments in, operations out, errors |
| `parse.c`, `parse_utils.c` | flags, numbers in one or several arguments, the int range |
| `setup.c`, `msort.c` | ranks, duplicates, the disorder count |
| `stack.c`, `output.c` | the ring buffers, the eleven operations, buffered output |
| `helpers.c` | sorted?, where is the min or max, the shorter rotation, three numbers |
| `strategies.c`, `medium.c` | the four strategies |
| `bench.c` | `--bench` |

Checked by libft Lens's tests on every push: it compiles with `cc -Wall -Wextra -Werror`, every strategy sorts random inputs (checked like the checker), the default stays under the subject's limits, the errors and `--bench` behave as described, and every file passes the app's (partial) Norm check.
