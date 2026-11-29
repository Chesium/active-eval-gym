# ESE 6180 final presentation

Five-minute talk (then two minutes of questions): beamer slides in `main.tex`,
five numbered frames, then backup frames and references. The narration, timing
and cut order are in [`script.md`](script.md). The reasoning behind the
structure is in the
[outline note](../../discussions/2026-11-28-final-presentation-outline.md).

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
  - the parent PPO policy's map, from `../midterm_assets/ppo_loop_data.json`.
- `quoted.tex` is written by hand. It holds the counts quoted from earlier
  studies (the linear archive and the CartPole PPO comparison), each with its
  source. Nothing in this folder recomputes them.

`make_figures.py` trains nothing and collects no rollouts. Its figures use one
colour per training arm (blue for uniform, orange for targeted) and one green
ramp for success rate; `main.tex` defines the same colours.

## Style

The beamer style follows the ESE3990 intermediate deck
(`sailgym/docs/intermediate-presentation`): the frame-title bar with its rule,
the footline, rounded blocks, `\refnote` citations and the generated
`numbers.tex`. Additions for this talk: the `\strip` at the bottom of a frame
("In the model" beside "In practice"), and a footline that shows `backup` on
the backup frames so that the count stays at five.
