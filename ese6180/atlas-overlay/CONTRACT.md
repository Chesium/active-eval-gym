# Stage 3 walkthrough overlay: working contract

Every agent working on the Stage 3 walkthrough reads this file first. The plan is
[2026-11-23-stage3-walkthrough-plan.md](../discussions/2026-11-23-stage3-walkthrough-plan.md).

## Decisions (confirmed by the author, 2026-11-23)

- The walkthrough is a **private overlay** for the ESE6180 course build of RL Atlas, not public atlas content.
- The overlay lives here, in `active-eval-gym/ese6180/atlas-overlay/`, which is version-controlled.
- RL Atlas (`/mnt/c/C/rl_atlas`, Windows `C:\C\rl_atlas`) gets only a **generic, public** overlay mechanism, tested
  with invented fixtures. The public `rl_atlas.html` must never contain overlay content.
- Reader: the author. Weak probability, statistics and linear algebra. No result is assumed known (plan §0).

## Hard rules

- **No git commits, pushes, resets, stashes or checkouts** in either repository. The author commits.
- RL Atlas has **uncommitted M17 work** (PLAN.md, build.py, app/js/course.js, app/css/course.css,
  docs/course-packs.md, tests/course_check.py, tools/course-import.py, docs/m17-review.md,
  tests/course-pack/practice.toml, tools/revision-check.js). Never revert or reformat it. Add to those files only
  where your task requires it, in separable hunks.
- **Build RL Atlas with Windows Python**, so generated files keep their CRLF endings and git stays clean:
  `powershell.exe -NoProfile -Command "Set-Location C:\C\rl_atlas; python build.py"`. Building from WSL Python
  rewrites every generated file with LF endings. If that happens, rebuild with Windows Python.
- From Windows, this folder is `\\wsl.localhost\U24A\home\chesi\active-eval-gym\ese6180\atlas-overlay`.
- **Keep the shared build green.** Every agent's checks depend on one course build. Never leave a file under
  `content/`, `figures/` or `scenes/` that fails the build. Draft outside those folders, or keep partial drafts
  compilable. If your file breaks the build, fixing it comes before anything else.
- Never hand-edit generated files (`rl_atlas.html`, `app/content.js`, `app/*-worker.js`, `app/recordings.js`,
  `app/story-curves.js`, course HTML).
- Do not edit the report (`Evaluation_Guided_Domain_Randomization/`) or the discussion notes. Audit findings go
  into `audit/`. The author decides on report changes.
- Write only files you own (below). If you need a change elsewhere, say so in your final report.
- Follow `active-eval-gym/AGENTS.md` reproducibility rules: declared seeds, no selecting seeds by outcome without
  declaring the criterion, no overwriting earlier results.

## Layout and ownership

| Path (relative to this folder) | Content | Owner, wave 1 |
|---|---|---|
| `overlay.toml` | Manifest: parts, lines, row title, script/style order, frozen source hashes | Coordinator |
| `CONTRACT.md` | This file | Coordinator |
| `audit/links-1-4.md`, `audit/checks/a/` | Audit of Lemma `stage3_turn`, Lemma `stage3_band`, Theorem `stage3_edge`, Corollary `stage3_rate` and the domain definition | Auditor A |
| `audit/links-5-7.md`, `audit/checks/b/` | Audit of Lemma `stage3_intervals`, the per-direction constants, Theorem `stage3_radius`, Corollary `stage3_structural` and Remark `stage3_scope` | Auditor B |
| `lab/coverage.js`, `lab/API.md`, `tests/`, `tools/`, `examples/` | DOM-free engine, its Node tests, Python cross-checks, pinned-example search and fingerprints | Engine engineer |
| `routes.toml`, `notation.toml`, `content/<part folder>/<id>.md`, `figures/`, `scenes/`, `css/` | Stations, routes, symbols, figures and the story scene | Later waves |
| `review/` | Review reports and acceptance evidence | Later waves |

In RL Atlas, the mechanism engineer owns: the overlay additions to `build.py`, `app/js/map.js` (only if a fourth
row needs it), the invented fixture `tests/course-pack/overlay/`, its tests, a short overlay section in
`docs/course-packs.md`, and the `overlay = …` line in the ignored `course/ese6180/course.toml`.

## Overlay format (mechanism contract)

The course build reads `overlay.toml` from the folder named by `overlay` in the pack's `course.toml` (relative to
the pack, or absolute), or from `--overlay PATH`. The overlay supplies:

- `[lines]`, `[[part]]` and `row_title`: extra lines, parts and one extra map row, with the public part schema;
- stations at `content/<part folder>/<id>.md`, compiled by the public entry compiler. Unwritten stations show as
  planned, as in the public map;
- optional `routes.toml` and `notation.toml`, with the public formats;
- `scripts` and `styles`, injected after the public scripts and styles **in the course bundle only**;
- `[[source]]` records, rehashed at build time. A mismatch is a warning.

Validation rules: no overlay ID may collide with a public station, part, line, route or symbol. Public content
must never reference overlay IDs. A public build never reads the overlay.

### As implemented (W1-M, 2026-11-23)

- **Build.** `python build.py --course course/ese6180` (Windows Python). The pack's `course.toml` names this
  folder by its UNC path; `--overlay PATH` overrides it. The build log reports parts, stations written, scripts,
  styles and changed sources.
- **Figures.** A station embeds a figure with `{{name}}` or `{{name arg}}`, never `{{demo name}}`.
- **Registration.** A figure registers as `RL.demos["name"] = (host, arg) => …`. A story scene registers as
  `RL.scenes.name = { create(host, config, states) }`; copy the public scenes' pattern.
- **Load order.** Overlay scripts load after every public script and before `js/app.js`, in manifest order with
  each glob sorted: `lab/` → `figures/` → `scenes/`.
- **Manifest and sources.** Unknown manifest keys are errors. Every overlay station source needs `kind`,
  `locator` and `review`.
- **Line colors.** Overlay CSS must define `--line-stage3` and `--line-prooftools` for both themes. Without them
  the lines fall back to the course pink, then gray.
- **Ribbon.** The optional manifest key `ribbon` labels the ribbon into the overlay row.
- **Story scenes.** An overlay station's `[story] scene` must be either a public scene or one listed in
  `overlay.toml`'s `scenes = [...]`; currently that list is `["coverage"]`. Add a new overlay scene there before using
  it (W1-M integration round).
- **Reserved attribute.** The page switches Textbook/Card on **any** `button[data-mode]`. Figure buttons must use
  another attribute, such as `data-view` (found by W3-T3).
- **Checks.** Mechanism tests: `tests/overlay.test.js` and `tests/overlay_check.py` in RL Atlas. Chrome and Edge
  screenshots: `browser-check-results/overlay/`.

## Engine conventions

- Plain JavaScript in the atlas's IIFE style: `(function (RL) { … RL.coverage = {…}; })(globalThis.RL = globalThis.RL || {});`.
  No DOM, no dependencies, deterministic. Use the atlas's seeded RNG style if randomness is needed.
- Load in Node for tests: `node --test ese6180/atlas-overlay/tests/`. Node 26 is installed in WSL and Windows.
- Python cross-checks: `uv run python …` from the repository root. The existing reference implementations are
  `scripts/t3_targeting_certificate_audit.py` (`quadratic_model`) and `scripts/t3_targeting_check.py`.
- Report numerical-integration error next to every "guaranteed" quantity.

## Content conventions (later waves)

- Atlas Markdown/TOML syntax: see RL Atlas `README.md` ("Writing an entry"), `docs/guarantees.md` and
  `.agents/skills/atlas-writing/SKILL.md`. Result stations need the Card sections `statement`, `intuition`,
  `assumptions`, `proof` and `uses`.
- Sources use `kind = "personal note"` and `review = "pending"`, with a locator naming the report label and the
  frozen hash prefix, for example `"05b_stage3_boundary_targeting.tex, Lemma stage3_turn (sha256 22ac7cc1)"`.
- Keep three kinds of evidence separate: "proved in the notes", "proof-checked" (only after an independent audit
  passes) and "checked numerically".
