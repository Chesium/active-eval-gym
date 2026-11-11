"""Replay an adaptive study's training exactly, recording every PPO update."""

import argparse
import json
import multiprocessing
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from active_eval_gym.ppo_adaptive_replay import (
    load_replay_spec,
    prepare_replay,
    replay_seed,
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--config",
        type=Path,
        default=Path("configs/experiments/cartpole_ppo_boundary_v7_phased_replay.toml"),
    )
    args = parser.parse_args()
    spec = load_replay_spec(args.config)
    output = Path("artifacts/experiments") / spec.study_id
    prepare_replay(args.config, output)
    with ProcessPoolExecutor(
        max_workers=len(spec.replicate_ids),
        mp_context=multiprocessing.get_context("spawn"),
    ) as pool:
        futures = [
            pool.submit(
                replay_seed, str(args.config.resolve()), str(output.resolve()), r
            )
            for r in spec.replicate_ids
        ]
        results = [future.result() for future in futures]
    for result in results:
        print(
            json.dumps(
                {
                    k: result[k]
                    for k in (
                        "replicate_id",
                        "exact",
                        "rollout_hashes_checked",
                        "rollout_hashes_match",
                        "elapsed_seconds",
                    )
                }
            ),
            flush=True,
        )
    if not all(r["exact"] for r in results):
        raise SystemExit("Replay is not exact; do not interpret its recordings.")


if __name__ == "__main__":
    main()
