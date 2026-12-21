"""
Real-Time Continuous ISL Fingerspelling Inference Module.
Loads the trained CTC checkpoint (images/app/models/continuous_fs_ctc.pt)
and decodes variable-length pose/hand landmark sequences using greedy CTC.
"""
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import torch

_REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
_ML_PIPELINE = _REPO_ROOT / "ml" / "isl_pipeline"
_ML_ROOT = _REPO_ROOT / "ml"
for p in (str(_ML_PIPELINE), str(_ML_ROOT)):
    if p not in sys.path:
        sys.path.insert(0, p)

from preprocessing import extract_two_hand_features  # noqa: E402
from train_continuous import BiLSTMCTC, TransformerCTC, greedy_ctc_decode  # noqa: E402

_CKPT_PATH = Path(__file__).resolve().parent.parent / "models" / "continuous_fs_ctc.pt"
_META_PATH = Path(__file__).resolve().parent.parent / "models" / "continuous_fs_metadata.json"

_FS_MODEL = None
_FS_VOCAB: List[str] = []
_FS_INPUT_DIM = 258
_FS_META: Dict[str, Any] = {}


def load_fingerspelling_model() -> bool:
    global _FS_MODEL, _FS_VOCAB, _FS_INPUT_DIM, _FS_META
    if not _CKPT_PATH.exists():
        _FS_MODEL = None
        return False
    ckpt = torch.load(_CKPT_PATH, map_location="cpu", weights_only=False)
    _FS_VOCAB = ckpt["vocab"]
    _FS_INPUT_DIM = int(ckpt["input_dim"])
    arch = ckpt.get("arch", "bilstm_ctc")
    model = BiLSTMCTC(_FS_INPUT_DIM, len(_FS_VOCAB)) if arch == "bilstm_ctc" else TransformerCTC(_FS_INPUT_DIM, len(_FS_VOCAB))
    model.load_state_dict(ckpt["state_dict"])
    model.eval()
    _FS_MODEL = model
    _FS_META = json.loads(_META_PATH.read_text(encoding="utf-8")) if _META_PATH.exists() else {}
    return True


load_fingerspelling_model()


def infer_fingerspelling_sequence(frame_hands_list: List[List[Dict[str, Any]]]) -> Dict[str, Any]:
    if _FS_MODEL is None:
        return {"status": "MODEL_UNAVAILABLE", "modelLoaded": False, "text": "", "modelVersion": "unavailable"}
    if not frame_hands_list or len(frame_hands_list) < 2:
        return {"status": "INVALID_INPUT", "modelLoaded": True, "text": "", "modelVersion": _FS_META.get("modelVersion", "unknown")}

    seq = []
    for hands in frame_hands_list:
        feat126, _ = extract_two_hand_features(hands)
        if _FS_INPUT_DIM > 126:
            pad = np.zeros(_FS_INPUT_DIM - 126, dtype=np.float32)
            feat = np.concatenate([feat126, pad])
        else:
            feat = feat126[:_FS_INPUT_DIM]
        seq.append(feat)

    x = torch.from_numpy(np.stack(seq).astype(np.float32)).unsqueeze(0)
    idx_to_char = {i: c for i, c in enumerate(_FS_VOCAB)}
    with torch.no_grad():
        logits = _FS_MODEL(x)
        decoded = greedy_ctc_decode(logits, torch.tensor([len(seq)]), idx_to_char)[0]

    return {
        "status": "ok",
        "modelLoaded": True,
        "text": decoded,
        "framesProcessed": len(seq),
        "modelVersion": _FS_META.get("modelVersion", "unknown"),
    }
