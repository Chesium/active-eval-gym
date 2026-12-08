#!/usr/bin/env python3
"""Build the ESE6180 report with pdflatex and BibTeX (Python standard library only).

Usage from the repository root:
    python3 ese6180/build_report.py
    python3 ese6180/build_report.py --target midterm
    python3 ese6180/build_report.py --target final
    python3 ese6180/build_report.py --output-dir /tmp/ese6180-report

The script can run from any working directory. By default, the PDF and build
logs go in Evaluation_Guided_Domain_Randomization/build/ beside this script.
Requires pdflatex, bibtex, and the report's JMLR/PMLR LaTeX dependencies.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

REPORT_DIR = Path(__file__).resolve().parent / "Evaluation_Guided_Domain_Randomization"
REPORT_TARGETS = {
    "research": "main_report",
    "midterm": "midterm_report",
    "final": "final_report",
}
# Targets with a main-text page limit: (label prefix in the .tex, page limit).
PAGE_LIMITS = {"midterm": ("midterm", 4), "final": ("final", 10)}


def run_step(
    command: list[str],
    *,
    description: str,
    cwd: Path,
    log_path: Path,
    env: dict[str, str],
) -> None:
    print(description, flush=True)
    with log_path.open("w", encoding="utf-8") as log:
        result = subprocess.run(
            command, cwd=cwd, env=env, stdout=log, stderr=subprocess.STDOUT
        )
    if result.returncode:
        tail = "\n".join(log_path.read_text(errors="replace").splitlines()[-30:])
        raise RuntimeError(
            f"{description} failed (exit {result.returncode}).\n{tail}\n"
            f"Full output: {log_path}"
        )


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument(
        "--target",
        choices=REPORT_TARGETS,
        default="research",
        help="Build the research note, the four-page midterm or the ten-page final report.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=REPORT_DIR / "build",
        help="Directory for the PDF and auxiliary files (default: report's build/).",
    )
    args = parser.parse_args()
    report_name = REPORT_TARGETS[args.target]
    missing = [tool for tool in ("pdflatex", "bibtex") if shutil.which(tool) is None]
    if missing:
        parser.exit(1, f"Missing required executables on PATH: {', '.join(missing)}\n")

    try:
        output_dir = args.output_dir.expanduser().resolve()
        output_dir.mkdir(parents=True, exist_ok=True)
        env = os.environ.copy()
        # Run BibTeX inside the output directory: TeX Live disallows absolute
        # output filenames by default. Keep its default bibliography search too.
        env["BIBINPUTS"] = str(REPORT_DIR) + os.pathsep + env.get("BIBINPUTS", "")
        latex_command = [
            "pdflatex",
            "-interaction=nonstopmode",
            "-halt-on-error",
            "-file-line-error",
            f"-output-directory={output_dir}",
            f"{report_name}.tex",
        ]
        for pass_number in range(1, 4):
            run_step(
                latex_command,
                description=f"pdflatex ({pass_number}/3)",
                cwd=REPORT_DIR,
                log_path=output_dir / f"pdflatex-{pass_number}.log",
                env=env,
            )
            if pass_number == 1:
                run_step(
                    ["bibtex", report_name],
                    description="BibTeX",
                    cwd=output_dir,
                    log_path=output_dir / "bibtex.log",
                    env=env,
                )
        pdf_path = output_dir / f"{report_name}.pdf"
        if not pdf_path.is_file():
            raise RuntimeError(f"Build completed without the expected PDF: {pdf_path}")
        if args.target in PAGE_LIMITS:
            prefix, limit = PAGE_LIMITS[args.target]
            auxiliary = (output_dir / f"{report_name}.aux").read_text()
            match = re.search(
                rf"\\newlabel\{{{prefix}_body_end\}}\{{\{{[^}}]*\}}\{{(\d+)\}}", auxiliary
            )
            if match is None:
                raise RuntimeError(f"Missing {prefix} main-text page-count label.")
            pages = int(match.group(1))
            reference_start = re.search(
                rf"\\newlabel\{{{prefix}_references_start\}}\{{\{{[^}}]*\}}\{{(\d+)\}}",
                auxiliary,
            )
            if reference_start is None:
                raise RuntimeError(f"Missing {prefix} references page-count label.")
            # Include any figures flushed by the page break before references.
            pages = max(pages, int(reference_start.group(1)) - 1)
            if pages > limit:
                raise RuntimeError(
                    f"{args.target.capitalize()} main text is {pages} pages; limit is {limit}."
                )
            print(
                f"{args.target.capitalize()} main text: {pages} pages (references separate)"
            )
    except (OSError, RuntimeError) as error:
        print(error, file=sys.stderr)
        return 1

    print(f"Built: {pdf_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
