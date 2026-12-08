#!/usr/bin/env python3
"""Build the ESE6180 report with pdflatex and BibTeX (Python standard library only).

Usage from the repository root:
    python3 ese6180/build_report.py
    python3 ese6180/build_report.py --target midterm
    python3 ese6180/build_report.py --target final
    python3 ese6180/build_report.py --output-dir /tmp/ese6180-report
    python3 ese6180/build_report.py --target final --overleaf-zip

The script can run from any working directory. By default, the PDF and build
logs go in Evaluation_Guided_Domain_Randomization/build/ beside this script.
Requires pdflatex, bibtex, and the report's JMLR/PMLR LaTeX dependencies.

With --overleaf-zip, the script also writes a zip for Overleaf ("New Project" ->
"Upload Project"). It holds every file the build actually read from the report
directory (recorded by pdflatex -recorder: the .tex sources, generated numbers and
tables, and figures) plus the bibliography, at the same relative paths, with the
report's .tex file at the top. Classes and packages from the TeX distribution, such
as jmlr.cls, are not included: Overleaf's TeX Live provides them.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import zipfile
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


def recorded_inputs(fls_path: Path, output_dir: Path) -> list[Path]:
    """Files under REPORT_DIR that pdflatex read, from its -recorder (.fls) file, minus
    anything in the build directory (.aux, .bbl, ...)."""
    cwd, inputs = REPORT_DIR, set()
    for line in fls_path.read_text(errors="replace").splitlines():
        kind, _, name = line.partition(" ")
        if kind == "PWD":
            cwd = Path(name)
        elif kind == "INPUT":
            path = (cwd / name).resolve()
            if path.is_relative_to(REPORT_DIR) and not path.is_relative_to(output_dir):
                inputs.add(path)
    return sorted(inputs)


def bibliography_files(aux_text: str) -> list[Path]:
    """The .bib files named by \\bibdata and a local .bst, if any, all in REPORT_DIR."""
    files = []
    for names in re.findall(r"\\bibdata\{([^}]*)\}", aux_text):
        for name in names.split(","):
            files.append(REPORT_DIR / f"{name.strip().removesuffix('.bib')}.bib")
    for name in re.findall(r"\\bibstyle\{([^}]*)\}", aux_text):
        local = REPORT_DIR / f"{name.strip()}.bst"
        if local.is_file():
            files.append(local)
    missing = [str(path) for path in files if not path.is_file()]
    if missing:
        raise RuntimeError(f"Bibliography files not found: {', '.join(missing)}")
    return files


def write_overleaf_zip(zip_path: Path, report_name: str, output_dir: Path) -> int:
    files = recorded_inputs(output_dir / f"{report_name}.fls", output_dir)
    files += bibliography_files((output_dir / f"{report_name}.aux").read_text())
    if REPORT_DIR / f"{report_name}.tex" not in files:
        raise RuntimeError("The recorder did not list the main .tex file.")
    zip_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(set(files)):
            # Fixed timestamps, so that the same sources give the same zip.
            info = zipfile.ZipInfo(path.relative_to(REPORT_DIR).as_posix(), (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, path.read_bytes())
    return len(set(files))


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
    parser.add_argument(
        "--overleaf-zip",
        nargs="?",
        type=Path,
        const=Path(),
        metavar="ZIP",
        help="Also write a zip of the sources and figures for Overleaf "
        "(default: <output-dir>/<report>-overleaf.zip).",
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
            "-recorder",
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
        if args.overleaf_zip is not None:
            zip_path = (
                output_dir / f"{report_name}-overleaf.zip"
                if args.overleaf_zip == Path()
                else args.overleaf_zip.expanduser().resolve()
            )
            count = write_overleaf_zip(zip_path, report_name, output_dir)
    except (OSError, RuntimeError) as error:
        print(error, file=sys.stderr)
        return 1

    print(f"Built: {pdf_path}")
    if args.overleaf_zip is not None:
        print(f"Overleaf zip ({count} files, main document {report_name}.tex): {zip_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
