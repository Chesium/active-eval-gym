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
environment (numpy, scipy, matplotlib). The Makefile runs `pdflatex` twice;
`latexmk -pdf -outdir=build main.tex` works as well.

## Where the numbers come from

- `numbers.tex` is written by `make_figures.py`; do not edit it. It holds
  - the two-plant example of slides 2-3, from the closed form of the one-step
    model (`Report_Sections/08_one_step_contraction.tex`). Its plants are set
    at the top of `make_figures.py`. Both closed loops contract in every
    direction before and after either step, and the script asserts this. The
    example's guaranteed step size, on the backup frame of that name, is
    rounded down. The third panel of slide 3 draws the same lead and bound at
    small steps, with no numbers on its axes;
  - a numerical check of that model on 300 random families, seed 0, with the
    protocol stated at the top of the script;
  - a check of the same gradient formula for other start laws (Gaussian in 2, 4
    and 6 dimensions, uniform on a disk, uniform in a box), 50 random families
    each, seed 0, and the acceptance rates at which those weights peak. This
    backs the backup frame "other start distributions"; the algebra is in the
    [pair-reweighting note](../../discussions/2026-11-30-why-reweight-pairs.md);
  - the CartPole counts (accepted cells, and starting cells kept, for every arm
    and seed), from the two PPO records below.
- `quoted.tex` is written by hand. It holds the counts quoted from the linear
  archive, with their source. Nothing in this folder recomputes them.

`make_figures.py` trains nothing and collects no rollouts.

## Words and symbols in the model

- A **condition** is a plant and a start state. It is **accepted** when $J\le h$
  and rejected otherwise. The slides and the script say "accepted", not
  "success"; accepted means "counts toward coverage".
- A **pair** $z$ is a plant and a start direction; only the start radius varies
  inside it, so it is a ray of conditions. Its **acceptance rate** $p_z$ is the
  probability over that radius (the report's "success probability"), and
  coverage is the mean of the $p_z$. In CartPole the matching unit is a
  **cell**: an episode recovers or not, and the cell is accepted when its
  recovery rate is at least 0.9.
- **Targeted** (or reweighted) sampling draws pairs in proportion to the weight
  $\omega(p_z)$.
- The start is $N(0,\sigma^2I)$ in the plane, so the start radius is Rayleigh.
  The report assumes the Rayleigh radius directly, in any dimension. The 86% peak
  belongs to that radius law, not to Gaussian starts in general.
- The slides write $p_z=1-e^{-h/\bar J_z}$ with the pair's mean cost
  $\bar J_z$. The report writes the same rate as $1-e^{-c/g^2}$ with the squared
  one-step gain $g^2$ and $c=\rho^2/(2\sigma^2)$. Since $\bar J_z=2\sigma^2g^2$
  and $h=\rho^2$, the two agree, and so does every gradient direction.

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
| coverage, accepted | magenta `#C2188B` | `\cov{...}` | $C(K)$, $\nabla_K C$, acceptance ring, accepted cells |
| cost | green `#168A16` | `\cost{...}` | the word and $J$ |
| frontier and its weight | orange `#C8501E` in text | `\wt{...}` | $\omega(p)$, frontier cells |
| uniform sampling | blue `#2A78D6` | `\uni`, `\Uni` | a dot beside the name; bars, lines, arrows |
| targeted sampling | orange `#EB6834` | `\tar`, `\Tar` | a dot beside the name; bars, lines, arrows |

Frame 2 has two encodings of its own. The dots are coloured by the cost of each
start on a green, yellow, red ramp (low, at the threshold, high), which is
S-shaped in the log cost so that the hue changes fastest at the threshold. The
weight of a ray is drawn in black: each ray from the origin to its arrowhead,
and the dashed outline through the arrowheads. The rays continue in grey to a
common radius, to show the starts split into directions. The figure shows plant
A only and has no key; the speaker introduces it. Red against green is hard to tell apart for red-green
colour-blind viewers; the shaded accepted region carries the same split.

The backup frame on other start distributions draws the weight in the targeted
orange, darker as the dimension of the Gaussian start grows, and the uniform
start in grey. The legend names every curve.

The frontier weight shares the targeted colour on purpose: targeted sampling is
sampling by that weight. The four hues stay distinguishable under the common
forms of colour blindness (checked with the dataviz palette validator).

## Style

The beamer style follows the ESE3990 intermediate deck
(`sailgym/docs/intermediate-presentation`): the frame-title bar with its rule,
the footline, rounded blocks, `\refnote` citations and the generated
`numbers.tex`. Additions for this talk: the rounded cards on frame 1 (the
intuition and the CartPole example), the `\rung` headers on frames 3 and 4, and a
footline that shows `backup` on the backup frames so that the count stays at
five.
