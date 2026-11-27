"""Shared helpers for Auditor A's numerical checks (links 1-4 of the Stage 3 chain).

Written independently of scripts/t3_targeting_*.py. Everything is batched over a
leading axis so that a whole quadrature grid in theta (and Monte Carlo samples) can be
processed at once.

Conventions follow 02_problem_formulation.tex:
    G = A(theta) - B(theta) K,  W = Q + K^T R K,
    S_0 = 0,  S_{j+1} = W + G^T S_j G,  P_H = S_H,
    J(theta, x) = x^T P_H x,  g_z = grad_K J.
"""

from __future__ import annotations

import numpy as np

T = lambda M: np.swapaxes(M, -1, -2)  # noqa: E731


def cost_matrix_and_derivs(A, B, K, Q, R, H, deltas=(), dA=None, dB=None):
    """Return P_H and its directional derivatives.

    A: (..., n, n), B: (..., n, m), K: (m, n).
    deltas: list of (m, n) gain directions; returns dP_H/dK[Delta] for each.
    dA, dB: optional d/dtheta of A and B (same shapes); returns dP_H/dtheta too.
    """
    G = A - B @ K
    W = Q + K.T @ R @ K
    S = np.zeros(G.shape)
    dS = [np.zeros(G.shape) for _ in deltas]
    dG = [-(B @ D) for D in deltas]
    dW = [D.T @ R @ K + K.T @ R @ D for D in deltas]
    use_theta = dA is not None
    if use_theta:
        Gth = dA - dB @ K
        Sth = np.zeros(G.shape)
    for _ in range(H):
        new_dS = [
            dW[k] + T(dG[k]) @ S @ G + T(G) @ dS[k] @ G + T(G) @ S @ dG[k]
            for k in range(len(deltas))
        ]
        if use_theta:
            Sth = T(Gth) @ S @ G + T(G) @ Sth @ G + T(G) @ S @ Gth
        S = W + T(G) @ S @ G
        dS = new_dS
    out = {"P": S, "dP": dS}
    if use_theta:
        out["dP_theta"] = Sth
    return out


def basis(m, n):
    """Standard basis E_ab of R^{m x n}, in row-major order."""
    out = []
    for a in range(m):
        for b in range(n):
            E = np.zeros((m, n))
            E[a, b] = 1.0
            out.append(E)
    return out


def quad_form(M, x):
    """x^T M x with broadcasting: M (..., n, n), x (..., n)."""
    return np.einsum("...i,...ij,...j->...", x, M, x)


def gauss_legendre(n, a=-1.0, b=1.0):
    t, w = np.polynomial.legendre.leggauss(n)
    return 0.5 * (b - a) * t + 0.5 * (b + a), 0.5 * (b - a) * w


def beta33_on_pm1(theta):
    """Beta(3,3) density mapped to [-1, 1]; vanishes with its derivative at +-1."""
    return 15.0 / 16.0 * (1.0 - theta**2) ** 2


class AffineFamily:
    """2-state (n), m-input family A(theta) = A0 + theta A1, B(theta) = B0 + theta B1."""

    def __init__(self, A0, A1, B0, B1, K, Q, R, H):
        self.A0, self.A1, self.B0, self.B1 = A0, A1, B0, B1
        self.K, self.Q, self.R, self.H = K, Q, R, H
        self.n = A0.shape[0]
        self.m = B0.shape[1]

    def mats(self, theta):
        theta = np.asarray(theta, dtype=float)
        A = self.A0 + theta[..., None, None] * self.A1
        B = self.B0 + theta[..., None, None] * self.B1
        return A, B

    def model(self, theta, K=None, Q=None, want_theta=False):
        A, B = self.mats(theta)
        K = self.K if K is None else K
        Q = self.Q if Q is None else Q
        dA = np.broadcast_to(self.A1, A.shape) if want_theta else None
        dB = np.broadcast_to(self.B1, B.shape) if want_theta else None
        return cost_matrix_and_derivs(
            A, B, K, Q, self.R, self.H, deltas=basis(self.m, self.n), dA=dA, dB=dB
        )


def random_affine_family(rng, n=2, m=1, H=6, scale=0.25):
    """A random scalar-parameter family with a stabilizing-ish parent gain."""
    while True:
        A0 = rng.normal(size=(n, n)) * 0.6
        A1 = rng.normal(size=(n, n)) * scale
        B0 = rng.normal(size=(n, m))
        B1 = rng.normal(size=(n, m)) * scale
        K = rng.normal(size=(m, n)) * 0.5
        L = rng.normal(size=(n, n))
        Q = L @ L.T / n + 0.3 * np.eye(n)
        R = np.eye(m) * rng.uniform(0.2, 1.0)
        fam = AffineFamily(A0, A1, B0, B1, K, Q, R, H)
        th = np.linspace(-1, 1, 41)
        A, B = fam.mats(th)
        rho = np.max(np.abs(np.linalg.eigvals(A - B @ K)), axis=-1)
        if rho.max() < 1.3:
            return fam


def unit_vector_grid(N):
    """N equally spaced directions on the unit circle (periodic trapezoid nodes)."""
    alpha = 2 * np.pi * np.arange(N) / N
    return alpha, np.stack([np.cos(alpha), np.sin(alpha)], axis=-1)


def gain_grad_from_dP(dP_list, x, m, n):
    """g = grad_K (x^T P x) as an (..., m, n) matrix from the basis derivatives."""
    vals = [quad_form(d, x) for d in dP_list]
    return np.stack(vals, axis=-1).reshape(*vals[0].shape, m, n)


def fro(X):
    return float(np.sqrt(np.sum(np.asarray(X) ** 2)))


def inner(X, Y):
    return float(np.sum(np.asarray(X) * np.asarray(Y)))
