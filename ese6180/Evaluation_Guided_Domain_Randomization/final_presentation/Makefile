# Rebuild the slides (see README.md).
REPO := $(abspath ../../..)
HERE := ese6180/Evaluation_Guided_Domain_Randomization/final_presentation
PY := cd $(REPO) && env -u PYTHONPATH uv run --frozen --no-sync python
FIGS := figs/cartpole_sketch.pdf figs/ppo_grid.pdf figs/pair_weight.pdf figs/step_ray.pdf \
	figs/step_tug.pdf figs/step_curve.pdf figs/step_weight.pdf figs/step_guarantee.pdf \
	figs/cartpole.pdf figs/ppo_run.pdf figs/angles.pdf figs/start_laws.pdf \
	figs/step_bound.pdf
TEX := pdflatex -interaction=nonstopmode -halt-on-error -output-directory=build

# Two passes: the frame count and the footline citations need the .aux file.
build/main.pdf: main.tex numbers.tex quoted.tex $(FIGS)
	mkdir -p build
	$(TEX) main.tex >/dev/null || (tail -n 30 build/main.log; false)
	$(TEX) main.tex >/dev/null || (tail -n 30 build/main.log; false)

# Figures and numbers.tex, from closed forms, one seeded check and the saved PPO record.
numbers.tex $(FIGS) &: make_figures.py ../midterm_assets/ppo_loop_data.json data/ppo_v4_pilot.json
	$(PY) $(HERE)/make_figures.py

.PHONY: data clean
data:
	$(PY) $(HERE)/make_figures.py
	$(MAKE) build/main.pdf

clean:
	rm -rf build
