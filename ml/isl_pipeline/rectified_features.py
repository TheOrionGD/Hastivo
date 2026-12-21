"""
Rectified Preprocessing, Feature Engineering, Sentence Segmentation, and Temporal Models
for HASTIVO Continuous ISL Sentence Recognition (Phase 2).

Addresses Phase 2 root causes:
  1. Missing-hand dropout (26% mean): linear interpolation of interior gaps (<= 8 frames) + presence masks.
  2. Loss of handshape & spatial body context: rotation-invariant handshape descriptors (28d) +
     shoulder-normalized upper-body pose, bone vectors, wrist-to-face vectors, and distances (101d).
  3. Temporal dynamics & ordering: first-order velocity features + TemporalPyramidPool (attention + 3 segments).
  4. Overfitting on 512 samples / 99 classes: training-only StandardScaler, CosineClassifier, SpecAugment.
  5. Continuous sentence segmentation: hysteresis-based motion-energy segmentation avoiding false pause splits.
"""
from typing import Dict, List, Tuple
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F


def trim_active_segment(hf: np.ndarray, pf: np.ndarray, pad: int = 3) -> Tuple[np.ndarray, np.ndarray]:
    """Trim leading and trailing inactive frames where both hands are absent."""
    active = np.where(np.abs(hf).max(axis=1) > 1e-6)[0]
    if len(active) == 0:
        return hf, pf
    start = max(0, int(active[0]) - pad)
    end = min(len(hf), int(active[-1]) + 1 + pad)
    if end - start < 4:
        return hf, pf
    return hf[start:end], pf[start:end]


def segment_continuous_signing(
    hf: np.ndarray,
    motion_threshold: float = 0.015,
    min_segment_frames: int = 10,
    pause_hysteresis_frames: int = 6,
) -> List[Tuple[int, int]]:
    """
    Segment a continuous landmark stream into active signing intervals (start, end).
    Uses pause hysteresis so brief mid-sign transitions or tracking dropouts do not
    falsely split a single sentence into fragments.
    """
    T = len(hf)
    if T < min_segment_frames:
        return [(0, T)] if T > 0 and float(np.max(np.abs(hf))) > 1e-6 else []

    vel = np.zeros(T, dtype=np.float32)
    vel[1:] = np.linalg.norm(hf[1:] - hf[:-1], axis=-1)
    has_hand = np.abs(hf).max(axis=1) > 1e-6

    segments: List[Tuple[int, int]] = []
    in_seg = False
    seg_start = 0
    pause_run = 0

    for t in range(T):
        active = bool(has_hand[t]) and (vel[t] >= motion_threshold or t == 0 or (t > 0 and has_hand[t - 1]))
        if not in_seg:
            if active:
                in_seg = True
                seg_start = max(0, t - 1)
                pause_run = 0
        else:
            if not has_hand[t] or vel[t] < motion_threshold:
                pause_run += 1
                if pause_run >= pause_hysteresis_frames:
                    seg_end = t - pause_run + 1
                    if seg_end - seg_start >= min_segment_frames:
                        segments.append((seg_start, seg_end))
                    in_seg = False
                    pause_run = 0
            else:
                pause_run = 0

    if in_seg:
        seg_end = T - pause_run if pause_run >= pause_hysteresis_frames else T
        if seg_end - seg_start >= min_segment_frames:
            segments.append((seg_start, seg_end))

    return segments


def interpolate_missing_hands(
    hf: np.ndarray, threshold: float = 1e-6, max_gap: int = 8
) -> Tuple[np.ndarray, np.ndarray]:
    """Linearly interpolate short interior hand-detection dropouts (<= max_gap frames)."""
    out = hf.copy().astype(np.float32)
    l_present = (np.abs(hf[:, :63]).max(axis=1) > threshold).astype(np.float32)
    r_present = (np.abs(hf[:, 63:]).max(axis=1) > threshold).astype(np.float32)
    for start, end, mask in [(0, 63, l_present), (63, 126, r_present)]:
        valid_idx = np.where(mask > 0.5)[0]
        if len(valid_idx) >= 2:
            for k in range(len(valid_idx) - 1):
                a, b = int(valid_idx[k]), int(valid_idx[k + 1])
                gap = b - a - 1
                if 0 < gap <= max_gap:
                    for t in range(a + 1, b):
                        alpha = (t - a) / (b - a)
                        out[t, start:end] = (1.0 - alpha) * out[a, start:end] + alpha * out[b, start:end]
    return out, np.stack([l_present, r_present], axis=-1).astype(np.float32)


def extract_handshape_descriptors(hf: np.ndarray) -> np.ndarray:
    """Compute 28-dim rotation-invariant handshape features (14 per hand)."""
    T = hf.shape[0]
    feats = []
    tips = [4, 8, 12, 16, 20]
    mcps = [2, 5, 9, 13, 17]
    for offset in (0, 63):
        pts = hf[:, offset : offset + 63].reshape(T, 21, 3)
        wrist = pts[:, 0:1, :]
        tip_w = np.linalg.norm(pts[:, tips, :] - wrist, axis=-1)
        thumb = pts[:, 4:5, :]
        pinch = np.linalg.norm(pts[:, [8, 12, 16, 20], :] - thumb, axis=-1)
        mcp_w = np.linalg.norm(pts[:, mcps, :] - wrist, axis=-1) + 1e-4
        curl = np.clip(tip_w / mcp_w, 0.0, 3.0)
        feats.extend([tip_w, pinch, curl])
    return np.concatenate(feats, axis=-1).astype(np.float32)


def extract_rich_pose_features(pf: np.ndarray) -> np.ndarray:
    """Compute 101-dim shoulder-normalized upper-body pose, bone vectors, and key distances."""
    T = pf.shape[0]
    pts = pf.reshape(T, 33, 4)[:, :23, :3].copy()
    l_sh, r_sh = pts[:, 11, :], pts[:, 12, :]
    center = 0.5 * (l_sh + r_sh)
    scale = np.maximum(np.linalg.norm(l_sh - r_sh, axis=-1, keepdims=True), 1e-3)
    normed = np.clip((pts - center[:, None, :]) / scale[:, None, :], -5.0, 5.0)

    nose = normed[:, 0, :]
    l_elb, r_elb = normed[:, 13, :], normed[:, 14, :]
    l_wri, r_wri = normed[:, 15, :], normed[:, 16, :]
    l_idx, r_idx = normed[:, 19, :], normed[:, 20, :]

    bones = np.concatenate([
        l_elb - normed[:, 11, :],
        r_elb - normed[:, 12, :],
        l_wri - l_elb,
        r_wri - r_elb,
        l_idx - l_wri,
        r_idx - r_wri,
        l_wri - nose,
        r_wri - nose,
        l_wri - r_wri,
    ], axis=-1)

    dists = np.stack([
        np.linalg.norm(l_wri - nose, axis=-1),
        np.linalg.norm(r_wri - nose, axis=-1),
        np.linalg.norm(l_wri - r_wri, axis=-1),
        np.linalg.norm(l_wri - normed[:, 11, :], axis=-1),
        np.linalg.norm(r_wri - normed[:, 12, :], axis=-1),
    ], axis=-1)
    return np.concatenate([normed.reshape(T, 69), bones, dists], axis=-1).astype(np.float32)


def resample_sequence(seq: np.ndarray, target_len: int = 48) -> np.ndarray:
    T = seq.shape[0]
    if T == target_len or T < 2:
        return seq.astype(np.float32)
    idx = np.linspace(0, T - 1, num=target_len)
    lo = np.floor(idx).astype(int)
    hi = np.minimum(lo + 1, T - 1)
    alpha = (idx - lo)[:, None]
    return ((1.0 - alpha) * seq[lo] + alpha * seq[hi]).astype(np.float32)


def build_rectified_512d_features(hf: np.ndarray, pf: np.ndarray, target_len: int = 48) -> np.ndarray:
    """Build 512-dim temporal feature sequence from hand (126d) + pose (132d)."""
    hf_t, pf_t = trim_active_segment(hf, pf, pad=3)
    hf_i, pres = interpolate_missing_hands(hf_t)
    h_desc = extract_handshape_descriptors(hf_i)
    pose_rich = extract_rich_pose_features(pf_t)
    base = np.concatenate([hf_i, h_desc, pose_rich, pres], axis=-1)  # 257d
    base_r = resample_sequence(base, target_len)
    vel = np.zeros_like(base_r[:, :-2])
    vel[1:] = base_r[1:, :-2] - base_r[:-1, :-2]
    return np.concatenate([base_r, vel], axis=-1).astype(np.float32)  # 512d


def build_rectified_hand_310d_features(hf: np.ndarray, target_len: int = 48) -> np.ndarray:
    """Build 310-dim temporal feature sequence from 126d hand landmarks alone (for live webcam inference)."""
    active = np.where(np.abs(hf).max(axis=1) > 1e-6)[0]
    if len(active) > 0:
        s = max(0, int(active[0]) - 3)
        e = min(len(hf), int(active[-1]) + 4)
        if e - s >= 4:
            hf = hf[s:e]
    hf_i, pres = interpolate_missing_hands(hf)
    h_desc = extract_handshape_descriptors(hf_i)
    base = np.concatenate([hf_i, h_desc, pres], axis=-1)  # 156d
    base_r = resample_sequence(base, target_len)
    vel = np.zeros_like(base_r[:, :-2])  # 154d
    vel[1:] = base_r[1:, :-2] - base_r[:-1, :-2]
    return np.concatenate([base_r, vel], axis=-1).astype(np.float32)  # 310d


def fit_scaler(X_tr: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
    mean = X_tr.mean(axis=(0, 1), keepdims=True).astype(np.float32)
    std = np.maximum(X_tr.std(axis=(0, 1), keepdims=True), 1e-4).astype(np.float32)
    return mean, std


def apply_scaler(X: np.ndarray, mean: np.ndarray, std: np.ndarray) -> np.ndarray:
    return np.clip((X - mean) / std, -8.0, 8.0).astype(np.float32)


class CosineClassifier(nn.Module):
    def __init__(self, in_dim: int, num_classes: int, scale: float = 20.0):
        super().__init__()
        self.weight = nn.Parameter(torch.randn(num_classes, in_dim) * 0.05)
        self.scale = nn.Parameter(torch.tensor(scale))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.scale * (F.normalize(x, dim=-1) @ F.normalize(self.weight, dim=-1).t())


class TemporalPyramidPool(nn.Module):
    """Combines global attention pooling with 3 ordered temporal segments (start/mid/end)."""
    def __init__(self, dim: int):
        super().__init__()
        self.attn = nn.Sequential(nn.Linear(dim, dim // 2), nn.Tanh(), nn.Linear(dim // 2, 1))

    def forward(self, h: torch.Tensor) -> torch.Tensor:
        w = torch.softmax(self.attn(h), dim=1)
        g_attn = (h * w).sum(dim=1)
        T = h.size(1)
        t1, t2 = max(1, T // 3), max(2, (2 * T) // 3)
        return torch.cat([g_attn, h[:, :t1].mean(1), h[:, t1:t2].mean(1), h[:, t2:].mean(1)], dim=-1)


class MultiScaleTCNCosine(nn.Module):
    def __init__(self, input_dim: int = 512, channels: int = 128, num_classes: int = 99, drop: float = 0.35):
        super().__init__()
        self.proj = nn.Sequential(nn.Linear(input_dim, channels), nn.LayerNorm(channels), nn.GELU(), nn.Dropout(drop))
        self.b1 = self._block(channels, 1, drop)
        self.b2 = self._block(channels, 2, drop)
        self.b3 = self._block(channels, 4, drop)
        self.pool = TemporalPyramidPool(channels)
        self.out_proj = nn.Sequential(nn.Linear(channels * 4, channels), nn.LayerNorm(channels), nn.GELU(), nn.Dropout(drop))
        self.clf = CosineClassifier(channels, num_classes)

    def _block(self, c: int, dil: int, drop: float):
        return nn.Sequential(
            nn.Conv1d(c, c, 3, padding=dil, dilation=dil), nn.BatchNorm1d(c), nn.GELU(), nn.Dropout(drop),
            nn.Conv1d(c, c, 3, padding=dil, dilation=dil), nn.BatchNorm1d(c),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.proj(x).transpose(1, 2)
        h = F.gelu(h + self.b1(h))
        h = F.gelu(h + self.b2(h))
        h = F.gelu(h + self.b3(h))
        return self.clf(self.out_proj(self.pool(h.transpose(1, 2))))


class TransformerPyramidCosine(nn.Module):
    def __init__(self, input_dim: int = 512, d_model: int = 128, num_classes: int = 99, drop: float = 0.35, max_len: int = 48):
        super().__init__()
        self.proj = nn.Sequential(nn.Linear(input_dim, d_model), nn.LayerNorm(d_model), nn.GELU(), nn.Dropout(drop))
        self.pos = nn.Parameter(torch.zeros(1, max_len, d_model))
        enc = nn.TransformerEncoderLayer(d_model=d_model, nhead=4, dim_feedforward=d_model * 2, dropout=0.25, activation="gelu", batch_first=True)
        self.enc = nn.TransformerEncoder(enc, num_layers=2)
        self.pool = TemporalPyramidPool(d_model)
        self.out_proj = nn.Sequential(nn.Linear(d_model * 4, d_model), nn.LayerNorm(d_model), nn.GELU(), nn.Dropout(drop))
        self.clf = CosineClassifier(d_model, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.enc(self.proj(x) + self.pos[:, : x.size(1), :])
        return self.clf(self.out_proj(self.pool(h)))
