import json
import sys
from pathlib import Path

import numpy as np
import pytest
import torch

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))
sys.path.insert(0, str(REPO_ROOT / "testing"))

from rectified_features import (  # noqa: E402
    MultiScaleTCNCosine,
    TransformerPyramidCosine,
    apply_scaler,
    build_rectified_512d_features,
    build_rectified_hand_310d_features,
    extract_handshape_descriptors,
    extract_rich_pose_features,
    fit_scaler,
    interpolate_missing_hands,
    segment_continuous_signing,
    trim_active_segment,
)
from production_release_gates import evaluate_hst001  # noqa: E402


def test_manifests_integrity_and_no_split_leakage():
    manifests_dir = REPO_ROOT / "data" / "isl" / "sentence" / "manifests"
    hashes = {}
    all_labels = set()
    for split in ("train", "validation", "test"):
        rows = [json.loads(l) for l in (manifests_dir / f"{split}.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
        assert len(rows) > 0
        hashes[split] = {r["video_sha256"] for r in rows}
        all_labels.update(r["label"] for r in rows)

    assert len(all_labels) == 99
    assert not (hashes["train"] & hashes["validation"])
    assert not (hashes["train"] & hashes["test"])
    assert not (hashes["validation"] & hashes["test"])


def test_missing_hand_interpolation_and_handshape_features():
    hf = np.zeros((20, 126), dtype=np.float32)
    hf[2, :63] = 0.5
    hf[6, :63] = 0.9
    interp, pres = interpolate_missing_hands(hf, max_gap=8)
    assert np.allclose(interp[4, :63], 0.7, atol=1e-5)
    assert pres[2, 0] == 1.0 and pres[4, 0] == 0.0
    desc = extract_handshape_descriptors(interp)
    assert desc.shape == (20, 28)
    assert np.isfinite(desc).all()


def test_feature_extraction_512d_and_310d_and_scaler():
    hf = np.random.randn(30, 126).astype(np.float32) * 0.2
    pf = np.random.randn(30, 132).astype(np.float32) * 0.2
    pf[:, 11 * 4 : 11 * 4 + 3] = [-0.2, 0.0, 0.0]
    pf[:, 12 * 4 : 12 * 4 + 3] = [0.2, 0.0, 0.0]

    f512 = build_rectified_512d_features(hf, pf, target_len=48)
    f310 = build_rectified_hand_310d_features(hf, target_len=48)
    assert f512.shape == (48, 512)
    assert f310.shape == (48, 310)
    assert np.isfinite(f512).all() and np.isfinite(f310).all()

    batch = np.stack([f512, f512 * 1.1])
    mean, std = fit_scaler(batch)
    scaled = apply_scaler(batch, mean, std)
    assert scaled.shape == batch.shape
    assert np.isfinite(scaled).all()


def test_continuous_signing_segmentation_hysteresis():
    hf = np.zeros((60, 126), dtype=np.float32)
    # Segment 1: frames 5..24 with a 2-frame brief pause at 14..15 (must NOT split)
    for t in range(5, 25):
        hf[t, :63] = 0.1 * (t - 4)
    hf[14:16, :] = 0.0
    # Real pause: 25..39 zeros (15 frames >= hysteresis 6)
    # Segment 2: frames 40..55
    for t in range(40, 56):
        hf[t, 63:] = 0.1 * (t - 39)

    segs = segment_continuous_signing(hf, motion_threshold=0.015, min_segment_frames=10, pause_hysteresis_frames=6)
    assert len(segs) == 2
    assert segs[0][0] <= 5 and segs[0][1] >= 23
    assert segs[1][0] <= 40 and segs[1][1] >= 54


def test_rectified_models_forward_99_classes():
    x512 = torch.randn(2, 48, 512)
    m_tcn = MultiScaleTCNCosine(512, channels=128, num_classes=99)
    m_trf = TransformerPyramidCosine(512, d_model=128, num_classes=99, max_len=48)
    out_tcn = m_tcn(x512)
    out_trf = m_trf(x512)
    assert out_tcn.shape == (2, 99)
    assert out_trf.shape == (2, 99)
    assert torch.isfinite(out_tcn).all() and torch.isfinite(out_trf).all()


def test_release_gate_blocks_below_70_and_authorizes_at_70(tmp_path: Path):
    meta = tmp_path / "images" / "app" / "models" / "continuous_metadata.json"
    weights = tmp_path / "images" / "app" / "models" / "continuous_bilstm.pt"
    meta.parent.mkdir(parents=True, exist_ok=True)
    weights.write_bytes(b"pt")

    meta.write_text(json.dumps({"weights_path": "images/app/models/continuous_bilstm.pt", "test_accuracy": 0.6999, "signer_independent": False}))
    g_low = evaluate_hst001(tmp_path)
    assert g_low["offline_accuracy_gate"] == "BLOCKED"
    assert g_low["webcam_testing_authorized"] is False
    assert g_low["status"] == "EXPERIMENTAL"

    meta.write_text(json.dumps({"weights_path": "images/app/models/continuous_bilstm.pt", "test_accuracy": 0.70, "signer_independent": False}))
    g_pass_offline = evaluate_hst001(tmp_path)
    assert g_pass_offline["offline_accuracy_gate"] == "PASS"
    assert g_pass_offline["webcam_testing_authorized"] is True
    assert g_pass_offline["status"] == "EXPERIMENTAL"
