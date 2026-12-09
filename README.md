# How Should We Domain Randomize for Robust Control?

Code and data for the ESE 6180 final report of that title.

Domain randomization usually samples training conditions uniformly. The report asks which sampling
law raises *coverage* fastest: the share of conditions (a plant and an initial state) whose
closed-loop cost meets a threshold. In a one-step linear model, it proves that weighting each
condition by its closeness to the acceptance boundary gives the exact coverage gradient, and that
one such update beats an equal-length uniform update below an explicit step size. It extends the
gradient identity to other start laws, then tests the idea in a multi-step LQ simulation and a
CartPole PPO pilot.

## Setup

Python 3.12 with [uv](https://docs.astral.sh/uv/). Building the PDF also needs `pdflatex` and
`bibtex` (TeX Live, including `texlive-publishers` for the PMLR class).

```bash
uv sync --locked --group dev
uv run pytest
```

## Build the report

```bash
python3 ese6180/build_report.py --target final                 # PDF in ese6180/Evaluation_Guided_Domain_Randomization/build/
python3 ese6180/build_report.py --target final --overleaf-zip  # also packs the sources for Overleaf
```

The build fails if the main text exceeds 10 pages. Figures, tables and number macros are committed.
To regenerate them from the committed data:

```bash
R=ese6180/Evaluation_Guided_Domain_Randomization
uv run python $R/final_presentation/make_figures.py
uv run python $R/final_report/make_report_figures.py
uv run python $R/final_report/make_recipe_table.py
```

## Where each result comes from

Paths under `R/` are relative to
[`ese6180/Evaluation_Guided_Domain_Randomization/`](ese6180/Evaluation_Guided_Domain_Randomization/).

| Report | Code | Data |
|---|---|---|
| §4–5, App. A, C: coverage gradient, finite-step guarantee, two-plant example, 300-family check | [`R/final_presentation/make_figures.py`](ese6180/Evaluation_Guided_Domain_Randomization/final_presentation/make_figures.py) | computed by the script; written to `R/final_presentation/numbers.tex` |
| §6, App. B: other start laws | same script | same |
| §7.1, App. D: multi-step LQ simulation | [`scripts/linear_family_study.py`](scripts/linear_family_study.py), [`scripts/linear_crossed_study.py`](scripts/linear_crossed_study.py), [`scripts/t3_targeting_certificate_audit.py`](scripts/t3_targeting_certificate_audit.py); guides in [`docs/linear-family-study.md`](docs/linear-family-study.md) and [`docs/linear-crossed-study.md`](docs/linear-crossed-study.md) | `R/midterm_assets/figure_provenance.json`; counts in `R/final_presentation/quoted.tex` |
| §7.2, App. E: CartPole PPO | `src/active_eval_gym/ppo_*.py` and the runners below | per-cell results in `R/final_presentation/data/`, `R/final_report/data/`, `R/midterm_assets/ppo_loop_data.json` |

## CartPole PPO studies

Every study continues the frozen nominal PPO policy built from
[`configs/policies/cartpole_ppo_nominal_v1.toml`](configs/policies/cartpole_ppo_nominal_v1.toml),
whose SHA-256 each config pins. The studies run in order, and each reuses the artifacts of the
studies it builds on, which its config names (`base_config`, `baseline_study`). Outputs go to the
git-ignored `artifacts/` folder (several GB).

| Report name | Config (`configs/experiments/`) | Runner (`scripts/`) |
|---|---|---|
| Main comparison: uniform, fixed frontier, intermediate band | `cartpole_ppo_boundary_v4.toml` | `run_ppo_transition_balanced_pilot.py` |
| Fixed frontier, continued | `cartpole_ppo_boundary_v4_long.toml` | `run_ppo_transition_balanced_pilot.py --long` |
| Uniform, continued (main control) | `cartpole_ppo_boundary_v4_uniform_long.toml` | `run_ppo_transition_balanced_pilot.py --uniform-long` |
| Refreshed frontier (main targeted) | `cartpole_ppo_boundary_v5_adaptive.toml` | `run_ppo_adaptive_curriculum.py --config …` |
| Retention frontier | `cartpole_ppo_boundary_v6_retention.toml` | `run_ppo_adaptive_curriculum.py --config …` |
| Deficit sampler: refreshed frontier, retention frontier, phased returns, + KL limit | `…_v6_deficit.toml`, `…_v6_deficit_retention.toml`, `…_v7_phased.toml`, `…_v8_kl.toml` | `run_ppo_adaptive_curriculum.py --config …` |
| Uniform, phased returns (shares held on target) | `cartpole_ppo_boundary_v7_uniform.toml` | `run_ppo_adaptive_curriculum.py --config …` |

The two uniform controls were pre-registered before training. Their protocols and results are in
[`ese6180/discussions/`](ese6180/discussions/) (`2026-12-08-ppo-uniform-*`), and the other studies'
notes are in [`docs/handoffs/`](docs/handoffs/). To rebuild the report's data files from
`artifacts/`, run `R/final_report/extract_ppo_uniform_long.py`,
`R/final_report/extract_ppo_uniform_deficit.py` and
`R/final_report/make_report_figures.py --extract-later`.

The sandbox's earlier perturbation-evaluation work is described in [`docs/sandbox.md`](docs/sandbox.md).
