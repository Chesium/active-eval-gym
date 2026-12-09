"""Pre-registered analysis of the dense replay. Artifact-only and descriptive.

Refuses to read recordings unless every seed's replay verified exact.
"""

import argparse
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import torch
from plot_ppo_boundary_shift import (
    INK,
    INK_MUTED,
    INK_SECONDARY,
    SURFACE,
    save,
    style_axis,
)
from stable_baselines3 import PPO

from active_eval_gym.ppo_adaptive_curriculum import read
from active_eval_gym.serialization import (
    read_transition_shard,
    to_jsonable,
    write_json_new,
)

ROOT = Path("artifacts/experiments")
REPLAY = ROOT / "cartpole-ppo-boundary-v7-phased-replay"
SOURCE = ROOT / "cartpole-ppo-boundary-v7-phased"
V5 = ROOT / "cartpole-ppo-boundary-v5-adaptive"
PROBE_STEP = np.array([0.05, 0.05, 0.005, 0.05])
OFF_CENTRE = np.r_[np.linspace(-2.2, -0.2, 11), np.linspace(0.2, 2.2, 11)]
ROLLOUTS_PER_ROUND = 100
COLLAPSES = {0: 9, 2: 10}
CONTROL = (1, (9, 10))
MIN_SIDE = 20
SEED_COLORS = {0: "#2a78d6", 1: "#eb6834", 2: "#1baf7a"}
STATISTICS = (
    "approx_kl",
    "clip_fraction",
    "centring_advantage",
    "cart_failures",
    "far_share",
)


def probe_all(model, layout, parameters):
    """Return bias, gains, x*, and off-centre correctness for every snapshot."""

    names = [name for name, _ in layout]
    sizes = [int(np.prod(shape)) for _, shape in layout]
    steps = np.diag(PROBE_STEP)
    probes = np.vstack(
        [np.zeros((1, 4)), steps, -steps, np.c_[OFF_CENTRE, np.zeros((22, 3))]]
    ).astype(np.float32)
    rows = []
    for vector in parameters:
        state, start = {}, 0
        for name, size, (_, shape) in zip(names, sizes, layout, strict=True):
            state[name] = torch.as_tensor(vector[start : start + size].reshape(shape))
            start += size
        model.policy.load_state_dict(state)
        with torch.no_grad():
            logits = model.policy.get_distribution(
                torch.as_tensor(probes)
            ).distribution.logits
        gap = (logits[:, 1] - logits[:, 0]).numpy()
        k = (gap[1:5] - gap[5:9]) / (2 * PROBE_STEP)
        pushes_back = np.sign(gap[9:]) == -np.sign(OFF_CENTRE)
        rows.append(
            {
                "bias": float(gap[0]),
                "k": k,
                "x_star": float(-gap[0] / k[0]),
                "pushes_back_share": float(pushes_back.mean()),
            }
        )
    return rows


def centring_advantage(batch_obs, batch_actions, batch_adv):
    x, theta = batch_obs[..., 0], batch_obs[..., 2]
    action = batch_actions.reshape(x.shape)
    upright_far = (np.abs(x) > 1.0) & (np.abs(theta) < 0.05)
    toward = upright_far & (((x > 0) & (action == 0)) | ((x < 0) & (action == 1)))
    away = upright_far & ~toward
    if toward.sum() < MIN_SIDE or away.sum() < MIN_SIDE:
        return None
    return float(batch_adv[toward].mean() - batch_adv[away].mean())


def batch_composition(raw, rollouts, parent_mask):
    rollout = raw["rollout"]
    far = np.abs(raw["state"][:, 0]) > 1.5
    cart = raw["terminated"] & (np.abs(raw["next_state"][:, 0]) > 2.4)
    a0 = parent_mask[raw["condition_index"].astype(int)]
    rows = []
    for index in range(rollouts):
        m = rollout == index
        rows.append(
            {
                "cart_failures": int(cart[m].sum()),
                "far_share": float(far[m].mean()),
                "truncations": int(raw["truncated"][m].sum()),
                "a0_share": float(a0[m].mean()),
            }
        )
    return rows


def smallest_window(deltas, fraction=0.5):
    """Fewest consecutive updates whose summed change reaches fraction of the net."""

    net = float(np.sum(deltas))
    if net >= 0:
        return None
    goal = fraction * net
    prefix = np.r_[0.0, np.cumsum(deltas)]
    best = None
    for length in range(1, len(deltas) + 1):
        sums = prefix[length:] - prefix[:-length]
        hit = np.flatnonzero(sums <= goal)
        if hit.size:
            start = int(hit[np.argmin(sums[hit])])
            best = (start, length, float(sums[start]))
            break
    start, length, achieved = best
    kind = "abrupt" if length <= 3 else "gradual" if length > 20 else "intermediate"
    return {"net": net, "start": start, "length": length, "sum": achieved, "kind": kind}


def percentile(value, others):
    others = np.array([v for v in others if v is not None and np.isfinite(v)])
    if value is None or not np.isfinite(value) or not others.size:
        return None
    return float((others < value).mean() * 100)


def seed_analysis(replicate, model, parent_mask):
    directory = REPLAY / f"r{replicate:03d}"
    meta = read(directory / "updates.json")
    arrays = np.load(directory / "updates.npz")
    probes = probe_all(model, meta["parameter_layout"], arrays["parameters"])
    seed = next(
        s
        for s in read(SOURCE / "training-complete.json")["seeds"]
        if s["replicate_id"] == replicate
    )
    _, raw = read_transition_shard(
        SOURCE / seed["checkpoints"][-1] / "training-transitions.npz"
    )
    rollouts = len(arrays["advantages"])
    composition = batch_composition(raw, rollouts, parent_mask)
    updates = []
    for u in range(rollouts):
        stats = meta["snapshots"][u + 1]["train"]
        updates.append(
            {
                "update": u,
                "round": u // ROLLOUTS_PER_ROUND + 1,
                "kx_before": float(probes[u]["k"][0]),
                "dkx": float(probes[u + 1]["k"][0] - probes[u]["k"][0]),
                "dbias": probes[u + 1]["bias"] - probes[u]["bias"],
                "x_star_after": probes[u + 1]["x_star"],
                "kthd_after": float(probes[u + 1]["k"][3]),
                "pushes_back_after": probes[u + 1]["pushes_back_share"],
                "approx_kl": stats.get("train/approx_kl"),
                "clip_fraction": stats.get("train/clip_fraction"),
                "value_loss": stats.get("train/value_loss"),
                "entropy_loss": stats.get("train/entropy_loss"),
                "explained_variance": stats.get("train/explained_variance"),
                "centring_advantage": centring_advantage(
                    arrays["observations"][u],
                    arrays["actions"][u],
                    arrays["advantages"][u],
                ),
                **composition[u],
            }
        )
    return {"probes": probes, "updates": updates}


def window_report(updates, round_number):
    in_round = [u for u in updates if u["round"] == round_number]
    window = smallest_window(np.array([u["dkx"] for u in in_round]))
    if window is None:
        return {"round": round_number, "window": None}
    chosen = in_round[window["start"] : window["start"] + window["length"]]
    chosen_ids = {u["update"] for u in chosen}
    rest = [u for u in updates if u["update"] not in chosen_ids]
    ranks = {
        name: [percentile(u[name], [r[name] for r in rest]) for u in chosen]
        for name in STATISTICS
    }
    return {
        "round": round_number,
        "window": window,
        "updates": [u["update"] for u in chosen],
        "dkx": [u["dkx"] for u in chosen],
        "values": {name: [u[name] for u in chosen] for name in STATISTICS},
        "percentiles": ranks,
    }


def figure(results, output):
    figure, axes = plt.subplots(4, 1, figsize=(12, 12), sharex=True, facecolor=SURFACE)
    figure.suptitle(
        "Position gain and update statistics, every PPO update",
        x=0.06,
        ha="left",
        color=INK,
        fontsize=15,
    )
    panels = (
        ("kx", "Cart position gain kx (after update)"),
        ("x_star_after", "Implied resting point x* (m)"),
        ("approx_kl", "Approximate KL of the update"),
        ("centring_advantage", "Centring advantage of the batch"),
    )
    for axis, (key, title) in zip(axes, panels, strict=True):
        for replicate, result in results.items():
            updates = result["updates"]
            xs = [u["update"] for u in updates]
            if key == "kx":
                ys = [u["kx_before"] + u["dkx"] for u in updates]
            else:
                ys = [np.nan if u[key] is None else u[key] for u in updates]
            label = f"Seed {replicate}" + (" (survived)" if replicate == 1 else "")
            axis.plot(xs, ys, color=SEED_COLORS[replicate], linewidth=1.2, label=label)
        axis.set_title(title, loc="left", color=INK_SECONDARY, fontsize=11)
        style_axis(axis)
        for boundary in range(100, 1000, 100):
            axis.axvline(boundary, color=INK_MUTED, linewidth=0.4, alpha=0.4)
    axes[1].axhline(2.4, color=INK_MUTED, linestyle="--", linewidth=1)
    axes[1].set_ylim(0, 4)
    axes[3].axhline(0, color=INK_MUTED, linewidth=0.8)
    axes[0].legend(frameon=False, fontsize=9, labelcolor=INK_SECONDARY)
    axes[-1].set_xlabel(
        "PPO update (100 per round; faint lines mark rounds)", color=INK_SECONDARY
    )
    figure.tight_layout(rect=(0.03, 0, 1, 0.96))
    save(figure, output)


def analyze(output):
    for replicate in (0, 1, 2):
        verification = read(REPLAY / f"r{replicate:03d}/verification.json")
        if not verification["exact"]:
            raise SystemExit(f"Seed {replicate} replay is not exact; not interpreting.")
    torch.set_num_threads(1)
    seed = read(SOURCE / "training-complete.json")["seeds"][0]
    model = PPO.load(SOURCE / seed["checkpoints"][0] / "model.zip", device="cpu")
    parent_mask = np.array(read(V5 / "targets/r000/round-00.json")["accepted_mask"])
    results = {r: seed_analysis(r, model, parent_mask) for r in (0, 1, 2)}
    windows = {
        "collapse": {
            str(r): window_report(results[r]["updates"], rnd)
            for r, rnd in COLLAPSES.items()
        },
        "control": {
            str(rnd): window_report(results[CONTROL[0]]["updates"], rnd)
            for rnd in CONTROL[1]
        },
    }
    summary = to_jsonable(
        {
            "label": "pre-registered descriptive analysis of the dense replay",
            "windows": windows,
            "updates": {str(r): v["updates"] for r, v in results.items()},
        }
    )
    path = output / "summary.json"
    if path.exists():
        if read(path) != json.loads(json.dumps(summary)):
            raise ValueError("Saved replay analysis differs.")
    else:
        output.mkdir(parents=True, exist_ok=True)
        write_json_new(path, summary)
    figure(results, output / "figures/updates")
    for group, entries in windows.items():
        for key, report in entries.items():
            print(
                group,
                key,
                json.dumps(
                    {k: report.get(k) for k in ("round", "window", "updates", "dkx")}
                ),
            )
            if report.get("percentiles"):
                print("   values", json.dumps(report["values"]))
                print("   percentiles", json.dumps(report["percentiles"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=REPLAY / "analysis")
    analyze(parser.parse_args().output)


if __name__ == "__main__":
    main()
