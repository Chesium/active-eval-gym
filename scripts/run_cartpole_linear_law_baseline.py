"""Record the fixed length-blind linear-law baseline."""

import argparse
import json
from pathlib import Path

from active_eval_gym.linear_law_baseline import (
    load_linear_law_spec,
    run_linear_law_baseline,
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--config",
        type=Path,
        default=Path("configs/experiments/cartpole_linear_law_baseline_v1.toml"),
    )
    args = parser.parse_args()
    spec = load_linear_law_spec(args.config)
    study = Path("artifacts/experiments") / spec.study_id
    result = run_linear_law_baseline(args.config, study)
    print(json.dumps({k: v for k, v in result["laws"].items()}, indent=2)[:1500])


if __name__ == "__main__":
    main()
