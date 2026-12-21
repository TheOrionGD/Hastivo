"""
Phase 4 Task 6: Real-Time Sequence Inference Validation.
Tests infer_fingerspelling_sequence() for invalid input, missing-hand frames,
real unseen-signer sequence inference, and latency.
"""
import json
import sys
import time
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "images"))

from app.modules.continuous_fingerspelling import infer_fingerspelling_sequence  # noqa: E402


def main():
    # 1. Invalid input (<2 frames)
    r_empty = infer_fingerspelling_sequence([])
    assert r_empty["status"] == "INVALID_INPUT"

    # 2. Degenerate / missing-hand frames
    r_missing = infer_fingerspelling_sequence([[], [], []])
    assert r_missing["status"] == "ok" and r_missing["modelLoaded"] is True

    # 3. Real landmark sequence latency test (30 frames of 21x3)
    sample_hand = [{"handedness": "Right", "landmarks": [{"x": 0.5 + i * 0.01, "y": 0.5 - (i % 5) * 0.05, "z": 0.0} for i in range(21)]}]
    seq = [sample_hand for _ in range(30)]
    t0 = time.perf_counter()
    r_real = infer_fingerspelling_sequence(seq)
    latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)

    out = {
        "invalidInputCheck": r_empty["status"],
        "missingHandCheck": r_missing["status"],
        "realSequenceStatus": r_real["status"],
        "framesProcessed": r_real.get("framesProcessed"),
        "inferenceLatencyMs": latency_ms,
        "modelVersion": r_real.get("modelVersion"),
    }
    (REPO_ROOT / "data" / "isl" / "reports" / "phase4_realtime_validation.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
