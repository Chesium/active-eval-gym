# ESE 6180 final presentation

Five-minute talk (then two minutes of questions): beamer slides in `main.tex`,
five numbered frames, then backup frames and references. The narration, timing
and cut order are in [`script.md`](script.md). The reasoning behind the
structure is in the
[outline note](../../discussions/2026-11-28-final-presentation-outline.md);
where the two differ, this folder is current.

```bash
make          # build/main.pdf (reruns make_figures.py first if it changed)
make data     # regenerate figures and numbers.tex, then rebuild
make clean    # remove build/
```

Needs `pdflatex` with beamer, TikZ and booktabs, and the repository's uv
environment (numpy, matplotlib). The Makefile runs `pdflatex` twice;
`latexmk -pdf -outdir=build main.tex` works as well.

## Where the numbers come from

- `numbers.tex` is written by `make_figures.py`; do not edit it. It holds
  - the two-plant example, from the closed form of the one-step model
    (`Report_Sections/08_one_step_contraction.tex`);
  - a numerical check of that model on 300 random families, seed 0, with the
    protocol stated at the top of the script;
  - the CartPole counts (accepted cells, and starting cells kept, for every arm
    and seed), from the two PPO records below.
- `quoted.tex` is written by hand. It holds the counts quoted from the linear
  archive, with their source. Nothing in this folder recomputes them.

`make_figures.py` trains nothing and collects no rollouts.

## The two PPO records

Both are development pilots with three seeds. They share the parent policy, the
seeds, the PPO settings, the reward and the 273-cell reference grid; the script
checks that the parent's evaluation is identical in the two files.

- `../midterm_assets/ppo_loop_data.json`: the refreshed-frontier curriculum
  (study v5), every 25,600 transitions up to 256,000. This is the "targeted"
  arm on slide 4.
- `data/ppo_v4_pilot.json`: the fixed-frontier study (v4), which has the only
  uniform arm, run to 102,400 transitions. It is a read-only copy of derived
  summaries from the PPO machine, taken on 29 November 2026; the file records
  the two source files with their SHA-256 hashes. It keeps every arm and seed:
  the per-cell recovery counts of the final checkpoints, and the accepted,
  gained, lost and retained counts at each of the four budgets.

The uniform arm was not declared in advance as a control for the refreshed
frontier, and it stops at 102,400 transitions. The slides say so.

## Colours

One colour per idea, in the text, the formulas and the figures. `main.tex` and
`make_figures.py` define the same values.

| Idea | Colour | LaTeX | Where |
|---|---|---|---|
| coverage, success | magenta `#C2188B` | `\cov{...}` | $C(K)$, $\nabla_K C$, acceptance ring, accepted cells |
| cost | green `#1F9D1F` (`#168A16` in text) | `\cost{...}` | $J$, $F_q$, $\nabla_K J$, the dots on frame 1 |
| frontier and its weight | orange `#C8501E` in text | `\wt{...}` | $\omega(p)$, the hump, frontier cells |
| uniform sampling | blue `#2A78D6` | `\uni`, `\Uni` | a dot beside the name; bars, lines, arrows |
| targeted sampling | orange `#EB6834` | `\tar`, `\Tar` | a dot beside the name; bars, lines, arrows |

The frontier weight shares the targeted colour on purpose: targeted sampling is
sampling by that weight. The four hues stay distinguishable under the common
forms of colour blindness (checked with the dataviz palette validator).

## Style

The beamer style follows the ESE3990 intermediate deck
(`sailgym/docs/intermediate-presentation`): the frame-title bar with its rule,
the footline, rounded blocks, `\refnote` citations and the generated
`numbers.tex`. Additions for this talk: the `\strip` at the bottom of a frame
("In the model" beside "In practice"), the `\rung` headers on frame 4, and a
footline that shows `backup` on the backup frames so that the count stays at
five.
