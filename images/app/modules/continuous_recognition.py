"""
Hastivo — Continuous Sign Language Recognition PyTorch Engine
Implements a Bidirectional LSTM (BiLSTM) sequence architecture with CTC / temporal classification
for word-level, phrase-level, and continuous sign recognition over landmark sequences.
"""
import os
import json
import sys
import time
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple
import numpy as np

_ML_DIR = Path(__file__).resolve().parent.parent.parent.parent / "ml"
if str(_ML_DIR) not in sys.path:
    sys.path.insert(0, str(_ML_DIR))

from preprocessing import extract_two_hand_features  # noqa: E402
from isl_pipeline.rectified_features import (  # noqa: E402
    MultiScaleTCNCosine,
    apply_scaler,
    build_rectified_hand_310d_features,
    segment_continuous_signing,
)

try:
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
    HAS_TORCH = True
except (ImportError, OSError):
    torch = None
    nn = None
    F = None
    HAS_TORCH = False

# Vocabulary mapping for continuous word & gesture recognition
CONTINUOUS_VOCAB = [
    "<PAD>",        # 0
    "<BLANK>",      # 1 (CTC blank token)
    "HELLO",        # 2
    "NAMASTE",      # 3
    "WATER",        # 4
    "HELP",         # 5
    "YES",          # 6
    "NO",           # 7
    "PLEASE",       # 8
    "THANK_YOU",    # 9
    "WANT",         # 10
    "EMERGENCY",    # 11
    "DOCTOR",       # 12
    "HOSPITAL",     # 13
    "FOOD",         # 14
    "TRAIN",        # 15
    "BUS",          # 16
    "STATION",      # 17
    "WHERE",        # 18
    "WHAT",         # 19
    "TIME",         # 20
    "TODAY",        # 21
    "UNDERSTAND",   # 22
    "ME",           # 23
    "YOU",          # 24
    "NAME",         # 25
    "LEARN",        # 26
    "SIGN",         # 27
    "LANGUAGE",     # 28
    "GOOD",         # 29
    "MORNING",      # 30
    "WELCOME",      # 31
    "FRIEND",       # 32
    "HOW",          # 33
    "FINE",         # 34
]

VOCAB_TO_IDX = {v: idx for idx, v in enumerate(CONTINUOUS_VOCAB)}
IDX_TO_VOCAB = {idx: v for idx, v in enumerate(CONTINUOUS_VOCAB)}

if HAS_TORCH and nn is not None:
    class BiLSTMSignSequenceModel(nn.Module):
        """
        Bidirectional LSTM with self-attention projection for sign feature sequences.
        Input dimension: 126 (2 hands * 21 keypoints * 3 coordinates [x, y, z])
        """
        def __init__(self, input_dim: int = 126, hidden_dim: int = 128, num_layers: int = 2, num_classes: int = len(CONTINUOUS_VOCAB)):
            super().__init__()
            self.input_dim = input_dim
            self.hidden_dim = hidden_dim
            self.num_layers = num_layers
            self.num_classes = num_classes

            # Spatial feature projection
            self.fc_in = nn.Sequential(
                nn.Linear(input_dim, hidden_dim),
                nn.LayerNorm(hidden_dim),
                nn.ReLU(),
                nn.Dropout(0.15)
            )

            # Temporal sequence modeling
            self.bilstm = nn.LSTM(
                input_size=hidden_dim,
                hidden_size=hidden_dim,
                num_layers=num_layers,
                batch_first=True,
                bidirectional=True,
                dropout=0.2 if num_layers > 1 else 0.0
            )

            # Output projection to class logits
            self.classifier = nn.Sequential(
                nn.Linear(hidden_dim * 2, hidden_dim),
                nn.ReLU(),
                nn.Linear(hidden_dim, num_classes)
            )

        def forward(self, x: Any) -> Any:
            """
            x: [batch_size, seq_len, input_dim]
            returns: [batch_size, seq_len, num_classes] (logits for CTC or sequence pooling)
            """
            features = self.fc_in(x)
            lstm_out, _ = self.bilstm(features)
            logits = self.classifier(lstm_out)
            return logits

    class AttentionPooling(nn.Module):
        def __init__(self, dim: int):
            super().__init__()
            self.attn = nn.Sequential(nn.Linear(dim, dim // 2), nn.Tanh(), nn.Linear(dim // 2, 1))

        def forward(self, x: Any) -> Any:
            w = torch.softmax(self.attn(x), dim=1)
            return (x * w).sum(dim=1)

    class TCNBlock(nn.Module):
        def __init__(self, channels: int, dilation: int, dropout: float = 0.2):
            super().__init__()
            pad = dilation
            self.net = nn.Sequential(
                nn.Conv1d(channels, channels, kernel_size=3, padding=pad, dilation=dilation),
                nn.BatchNorm1d(channels),
                nn.GELU(),
                nn.Dropout(dropout),
                nn.Conv1d(channels, channels, kernel_size=3, padding=pad, dilation=dilation),
                nn.BatchNorm1d(channels),
            )
            self.act = nn.GELU()

        def forward(self, x: Any) -> Any:
            return self.act(x + self.net(x))

    class TemporalConvSignModel(nn.Module):
        """
        Multi-scale Temporal Convolutional Network with Attention Pooling.
        Input: [batch_size, seq_len, input_dim] -> [batch_size, num_classes]
        """
        def __init__(self, input_dim: int = 126, channels: int = 192, num_classes: int = len(CONTINUOUS_VOCAB)):
            super().__init__()
            self.input_dim = input_dim
            self.channels = channels
            self.num_classes = num_classes
            self.proj = nn.Sequential(
                nn.Linear(input_dim, channels),
                nn.LayerNorm(channels),
                nn.GELU(),
                nn.Dropout(0.15),
            )
            self.tcn = nn.Sequential(TCNBlock(channels, 1), TCNBlock(channels, 2), TCNBlock(channels, 4))
            self.pool = AttentionPooling(channels)
            self.head = nn.Sequential(nn.Dropout(0.25), nn.Linear(channels, num_classes))

        def forward(self, x: Any) -> Any:
            h = self.proj(x).transpose(1, 2)
            h = self.tcn(h).transpose(1, 2)
            return self.head(self.pool(h))
else:
    class BiLSTMSignSequenceModel:
        def __init__(self, *args, **kwargs):
            pass
        def eval(self):
            pass
        def load_state_dict(self, *args, **kwargs):
            pass
        def __call__(self, x):
            return None

    class TemporalConvSignModel(BiLSTMSignSequenceModel):
        pass


class ContinuousSignRecognizer:
    """
    Continuous Sign Recognition Manager with Temporal Sliding Window,
    Dynamic Pause Detection, and Sub-sequence Token Consolidation.
    """
    def __init__(self, window_size: int = 30, stride: int = 10, confidence_threshold: float = 0.70):
        self.window_size = window_size
        self.stride = stride
        self.confidence_threshold = confidence_threshold
        self.buffer: List[np.ndarray] = []
        self.vocab = list(CONTINUOUS_VOCAB)
        self.idx_to_vocab = dict(IDX_TO_VOCAB)
        self.has_special_prefix = True
        self.input_dim = 126
        self.model_input_dim = 126
        self.target_len = 64
        self.temperature = 1.0
        self.scaler_mean = None
        self.scaler_std = None
        self.arch = "BiLSTMSignSequenceModel"
        self.last_emitted_label: Optional[str] = None
        self.model = BiLSTMSignSequenceModel()
        self.model.eval()

        # Model weights path
        self.weights_loaded = False
        weights_path = Path(__file__).resolve().parent.parent / "models" / "continuous_bilstm.pt"
        if HAS_TORCH and torch is not None and weights_path.exists():
            try:
                ckpt = torch.load(weights_path, map_location="cpu", weights_only=False)
                if isinstance(ckpt, dict) and "state_dict" in ckpt:
                    vocab = ckpt.get("vocab") or list(CONTINUOUS_VOCAB)
                    self.vocab = list(vocab)
                    self.idx_to_vocab = {i: v for i, v in enumerate(self.vocab)}
                    self.has_special_prefix = len(self.vocab) >= 2 and self.vocab[0] == "<PAD>"
                    self.input_dim = int(ckpt.get("raw_input_dim", ckpt.get("input_dim", 126)))
                    self.model_input_dim = int(ckpt.get("input_dim", self.input_dim))
                    self.target_len = int(ckpt.get("target_len", 64))
                    self.temperature = max(0.1, float(ckpt.get("temperature", 1.0)))
                    self.scaler_mean = ckpt.get("scaler_mean")
                    self.scaler_std = ckpt.get("scaler_std")
                    self.arch = str(ckpt.get("arch", "BiLSTMSignSequenceModel"))
                    if self.arch == "MultiScaleTCNCosineHand310":
                        self.model = MultiScaleTCNCosine(
                            input_dim=self.model_input_dim,
                            channels=int(ckpt.get("channels", 128)),
                            num_classes=len(self.vocab),
                        )
                    elif self.arch == "TemporalConvSignModel":
                        self.model = TemporalConvSignModel(
                            input_dim=self.model_input_dim,
                            channels=int(ckpt.get("channels", 192)),
                            num_classes=len(self.vocab),
                        )
                    else:
                        self.model = BiLSTMSignSequenceModel(
                            input_dim=self.model_input_dim,
                            hidden_dim=int(ckpt.get("hidden_dim", 128)),
                            num_layers=int(ckpt.get("num_layers", 2)),
                            num_classes=len(self.vocab),
                        )
                    self.model.load_state_dict(ckpt["state_dict"])
                    self.model.eval()
                else:
                    self.model.load_state_dict(ckpt)
                self.weights_loaded = True
                print(f"[+] Loaded trained continuous sign weights ({self.arch}) from {weights_path} ({len(self.vocab)} classes)")
            except Exception as e:
                print(f"[!] Warning: Could not load trained weights: {e}")
        else:
            print(f"[!] Continuous BiLSTM weights not found at {weights_path}; continuous inference will report MODEL_UNAVAILABLE.")

    def reset(self) -> None:
        """Clears the sliding frame buffer and duplicate-suppression state."""
        self.buffer.clear()
        self.last_emitted_label = None

    @staticmethod
    def extract_frame_feature(hands: List[Dict[str, Any]]) -> np.ndarray:
        """
        Extracts 126-dimensional wrist-relative, scale-invariant landmark feature vector.
        [Left Hand 21*3, Right Hand 21*3].
        """
        feat, _ = extract_two_hand_features(hands)
        return feat

    @staticmethod
    def _resample_window(window_arr: np.ndarray, target_len: int) -> np.ndarray:
        T = window_arr.shape[0]
        if T == target_len or T < 2:
            return window_arr.astype(np.float32)
        idx = np.linspace(0, T - 1, num=target_len)
        lo = np.floor(idx).astype(int)
        hi = np.minimum(lo + 1, T - 1)
        alpha = (idx - lo)[:, None]
        return ((1.0 - alpha) * window_arr[lo] + alpha * window_arr[hi]).astype(np.float32)

    def _prepare_window_tensor(self, window_arr: np.ndarray) -> Any:
        if self.arch == "MultiScaleTCNCosineHand310":
            feat = build_rectified_hand_310d_features(window_arr, target_len=self.target_len)
            if self.scaler_mean is not None and self.scaler_std is not None:
                feat = apply_scaler(feat[None, ...], self.scaler_mean, self.scaler_std)[0]
            return torch.from_numpy(feat).unsqueeze(0)
        resampled = self._resample_window(window_arr, self.target_len)
        return torch.from_numpy(resampled).unsqueeze(0)

    def add_frame(self, frame_features: np.ndarray) -> Optional[Dict[str, Any]]:
        """
        Appends frame feature vector to temporal buffer.
        When window is reached, runs inference and checks for continuous sign transition.
        """
        if frame_features is None:
            return {"detected": False, "status": "INVALID_FRAME_INPUT"}
        arr = np.asarray(frame_features, dtype=np.float32)
        if arr.ndim != 1 or arr.shape[0] != self.input_dim or not np.isfinite(arr).all():
            return {"detected": False, "status": "INVALID_FRAME_INPUT"}

        self.buffer.append(arr)
        if len(self.buffer) < self.window_size:
            return None

        # Take sliding window
        window_arr = np.array(self.buffer[-self.window_size:], dtype=np.float32)
        # Compute hand motion kinetic energy to detect pauses
        motion_energy = float(np.mean(np.std(window_arr, axis=0)))

        if not self.weights_loaded:
            if len(self.buffer) >= self.window_size + self.stride:
                self.buffer = self.buffer[self.stride:]
            return {
                "detected": False,
                "modelLoaded": False,
                "status": "MODEL_UNAVAILABLE",
                "motionEnergy": round(motion_energy, 4),
                "isPause": motion_energy < 0.015,
                "windowFrames": self.window_size,
            }

        if float(np.max(np.abs(window_arr))) < 1e-6:
            if len(self.buffer) >= self.window_size + self.stride:
                self.buffer = self.buffer[self.stride:]
            return {
                "detected": False,
                "status": "NO_HAND_LANDMARKS",
                "motionEnergy": 0.0,
                "isPause": True,
                "windowFrames": self.window_size,
            }

        # Infer with trained model (supports [B, T, C] or [B, C] logits + temperature scaling)
        t0 = time.perf_counter()
        if HAS_TORCH and torch is not None:
            with torch.no_grad():
                x_tensor = self._prepare_window_tensor(window_arr)
                logits = self.model(x_tensor)
                seq_logits = torch.mean(logits, dim=1)[0] if logits.ndim == 3 else logits[0]
                probs = F.softmax(seq_logits / self.temperature, dim=-1)
                best_idx = int(torch.argmax(probs))
                best_conf = float(probs[best_idx])
                best_label = self.idx_to_vocab.get(best_idx, "UNKNOWN")
        else:
            best_idx = 0
            best_conf = 0.0
            best_label = "UNKNOWN"
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 3)

        # Slide buffer
        if len(self.buffer) >= self.window_size + self.stride:
            self.buffer = self.buffer[self.stride:]

        valid_token = best_idx > 1 if self.has_special_prefix else best_idx >= 0
        if valid_token and best_conf >= self.confidence_threshold:
            is_repeat = self.last_emitted_label == best_label
            self.last_emitted_label = best_label
            return {
                "detected": not is_repeat,
                "isRepeat": is_repeat,
                "status": "DUPLICATE_SUPPRESSED" if is_repeat else "OK",
                "label": best_label,
                "confidence": round(best_conf, 3),
                "motionEnergy": round(motion_energy, 4),
                "isPause": motion_energy < 0.015,
                "windowFrames": self.window_size,
                "latencyMs": latency_ms,
                "arch": self.arch,
            }

        return {
            "detected": False,
            "status": "LOW_CONFIDENCE_UNKNOWN",
            "motionEnergy": round(motion_energy, 4),
            "isPause": motion_energy < 0.015,
            "windowFrames": self.window_size,
            "latencyMs": latency_ms,
            "arch": self.arch,
        }

    def process_continuous_sequence(self, sequence_features: List[List[float]]) -> List[Dict[str, Any]]:
        """
        Evaluates a complete recorded gesture sequence (multi-frame) and yields
        ordered recognized signs with timestamps, eliminating duplicate frame predictions.
        """
        if not self.weights_loaded:
            raise RuntimeError("MODEL_UNAVAILABLE: Continuous recognition weights are not loaded.")
        if not sequence_features:
            raise ValueError("INVALID_SEQUENCE_INPUT: Empty landmark sequence.")

        seq_arr = np.asarray(sequence_features, dtype=np.float32)
        if seq_arr.ndim != 2 or seq_arr.shape[1] != self.input_dim or not np.isfinite(seq_arr).all():
            raise ValueError(
                f"INVALID_SEQUENCE_INPUT: Expected finite (T, {self.input_dim}) array, got {seq_arr.shape}."
            )
        if len(seq_arr) < 10:
            return []

        total_frames = len(seq_arr)
        recognized_tokens = []

        # Use hysteresis-based continuous signing segmentation when active segments exist,
        # otherwise fall back to sliding windows.
        segments = segment_continuous_signing(seq_arr, motion_threshold=0.015, min_segment_frames=10, pause_hysteresis_frames=6)
        if not segments:
            step = max(5, self.window_size // 3)
            segments = [
                (s, min(s + self.window_size, total_frames))
                for s in range(0, total_frames - 10, step)
                if min(s + self.window_size, total_frames) - s >= 10
            ]

        for start_idx, end_idx in segments:
            window = seq_arr[start_idx:end_idx]
            if len(window) < 10:
                continue

            if float(np.max(np.abs(window))) < 1e-6:
                continue

            t0 = time.perf_counter()
            if HAS_TORCH and torch is not None:
                with torch.no_grad():
                    x_tensor = self._prepare_window_tensor(window)
                    logits = self.model(x_tensor)
                    seq_logits = torch.mean(logits, dim=1)[0] if logits.ndim == 3 else logits[0]
                    probs = F.softmax(seq_logits / self.temperature, dim=-1)
                    best_idx = int(torch.argmax(probs))
                    best_conf = float(probs[best_idx])
                    label = self.idx_to_vocab.get(best_idx, "")
            else:
                best_idx = 0
                best_conf = 0.0
                label = ""
            latency_ms = round((time.perf_counter() - t0) * 1000.0, 3)

            valid_token = best_idx > 1 if self.has_special_prefix else best_idx >= 0
            if valid_token and best_conf >= self.confidence_threshold:
                # Deduplicate consecutive tokens
                if not recognized_tokens or recognized_tokens[-1]["label"] != label:
                    recognized_tokens.append({
                        "label": label,
                        "confidence": round(best_conf, 3),
                        "startFrame": start_idx,
                        "endFrame": end_idx,
                        "latencyMs": latency_ms,
                    })

        return recognized_tokens

