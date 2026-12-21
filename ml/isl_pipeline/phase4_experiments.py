"""
Phase 4 Task 4 & 5: Controlled Model & Decoding Experiments.
Uses validation CER for model selection; evaluates best model on unseen signer_02 test split.
"""
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))
from train_continuous import (  # noqa: E402
    BiLSTMCTC,
    ContinuousPoseDataset,
    collate_ctc,
    compute_cer,
    evaluate_model,
    greedy_ctc_decode,
)

DATA_ISL = REPO_ROOT / "data" / "isl"
MODELS_OUT = REPO_ROOT / "images" / "app" / "models"


def ctc_beam_decode_single(log_probs: np.ndarray, idx_to_char: dict, beam_width: int = 5) -> str:
    """Prefix-preserving CTC beam search on log_probs (T, C)."""
    beams = {(): (0.0, float("-inf"))}  # prefix -> (p_blank, p_non_blank)
    for t in range(log_probs.shape[0]):
        next_beams = {}
        top_c = np.argsort(log_probs[t])[-min(beam_width + 3, log_probs.shape[1]):]
        for prefix, (pb, pnb) in beams.items():
            p_total = np.logaddexp(pb, pnb)
            # Blank
            nb_pb, nb_pnb = next_beams.get(prefix, (float("-inf"), float("-inf")))
            next_beams[prefix] = (np.logaddexp(nb_pb, p_total + log_probs[t, 0]), nb_pnb)
            for c in top_c:
                if c == 0:
                    continue
                p_c = float(log_probs[t, c])
                if prefix and prefix[-1] == c:
                    # Same char: only from blank
                    np_pb, np_pnb = next_beams.get(prefix + (c,), (float("-inf"), float("-inf")))
                    next_beams[prefix + (c,)] = (np_pb, np.logaddexp(np_pnb, pb + p_c))
                    # Or extend same prefix from non-blank
                    sp_pb, sp_pnb = next_beams.get(prefix, (float("-inf"), float("-inf")))
                    next_beams[prefix] = (sp_pb, np.logaddexp(sp_pnb, pnb + p_c))
                else:
                    np_pb, np_pnb = next_beams.get(prefix + (c,), (float("-inf"), float("-inf")))
                    next_beams[prefix + (c,)] = (np_pb, np.logaddexp(np_pnb, p_total + p_c))
        sorted_b = sorted(next_beams.items(), key=lambda kv: np.logaddexp(kv[1][0], kv[1][1]), reverse=True)
        beams = dict(sorted_b[:beam_width])
    best_prefix = max(beams.items(), key=lambda kv: np.logaddexp(kv[1][0], kv[1][1]))[0]
    return "".join(idx_to_char.get(int(c), "") for c in best_prefix)


def run_experiment(name: str, train_recs, val_recs, char_to_idx, idx_to_char, use_pose: bool, hidden_dim: int, augment: bool, epochs: int = 70):
    torch.manual_seed(42)
    train_ds = ContinuousPoseDataset(train_recs, char_to_idx, use_pose=use_pose)
    val_ds = ContinuousPoseDataset(val_recs, char_to_idx, use_pose=use_pose)
    train_loader = DataLoader(train_ds, batch_size=16, shuffle=True, collate_fn=collate_ctc)
    val_loader = DataLoader(val_ds, batch_size=16, collate_fn=collate_ctc)
    input_dim = train_ds[0][0].shape[1]

    model = BiLSTMCTC(input_dim, len(char_to_idx), hidden_dim=hidden_dim)
    opt = torch.optim.AdamW(model.parameters(), lr=2e-3, weight_decay=1e-4)
    sched = torch.optim.lr_scheduler.ReduceLROnPlateau(opt, mode="min", factor=0.5, patience=6)
    ctc = nn.CTCLoss(blank=0, zero_infinity=True)

    best_val_cer = 1e9
    best_state = None
    for ep in range(1, epochs + 1):
        model.train()
        tot = 0.0
        for x, mask, in_lens, tgts, tgt_lens, _, _, _ in train_loader:
            if augment:
                x = x + torch.randn_like(x) * 0.015
            opt.zero_grad()
            logits = model(x, mask)
            loss = ctc(F.log_softmax(logits, dim=-1).transpose(0, 1), tgts, in_lens, tgt_lens)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 2.0)
            opt.step()
            tot += float(loss.item())
        sched.step(tot / max(1, len(train_loader)))
        val_m = evaluate_model(model, val_loader, idx_to_char, torch.device("cpu"))
        if val_m["cer"] < best_val_cer:
            best_val_cer = val_m["cer"]
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
    if best_state is not None:
        model.load_state_dict(best_state)
    print(f"[EXP {name}] input_dim={input_dim} best_val_CER={best_val_cer:.4f}", flush=True)
    return model, input_dim, best_val_cer


def main():
    ann_path = DATA_ISL / "annotations" / "isl_fingerspelling_normalized.jsonl"
    records = [json.loads(line) for line in ann_path.open("r", encoding="utf-8")]
    all_chars = sorted({c for r in records for c in r.get("translated_sentence", "")})
    vocab = ["<BLANK>"] + all_chars
    char_to_idx = {c: i for i, c in enumerate(vocab)}
    idx_to_char = {i: c for i, c in enumerate(vocab)}

    train_recs = [r for r in records if r["split"] == "train"]
    val_recs = [r for r in records if r["split"] == "val"]
    test_recs = [r for r in records if r["split"] == "test"]

    exps = [
        ("D_hand_only_wide256_aug", False, 256, True),
    ]

    results = []
    best_exp = None
    for name, use_pose, hdim, aug in exps:
        model, idim, val_cer = run_experiment(name, train_recs, val_recs, char_to_idx, idx_to_char, use_pose, hdim, aug)
        results.append({"name": name, "usePose": use_pose, "hiddenDim": hdim, "augment": aug, "inputDim": idim, "valCER": round(val_cer, 4)})
        if best_exp is None or val_cer < best_exp["valCER"]:
            best_exp = {"name": name, "model": model, "usePose": use_pose, "hiddenDim": hdim, "inputDim": idim, "valCER": val_cer}

    # Final evaluation of best validation model on unseen signer_02 test split (greedy vs beam search)
    test_ds = ContinuousPoseDataset(test_recs, char_to_idx, use_pose=best_exp["usePose"])
    test_loader = DataLoader(test_ds, batch_size=16, collate_fn=collate_ctc)
    greedy_test = evaluate_model(best_exp["model"], test_loader, idx_to_char, torch.device("cpu"))

    # Beam search evaluation
    best_exp["model"].eval()
    beam_refs, beam_hyps = [], []
    with torch.no_grad():
        for x, mask, in_lens, _, _, texts, _, _ in test_loader:
            lp = F.log_softmax(best_exp["model"](x, mask), dim=-1).numpy()
            for i, tlen in enumerate(in_lens.tolist()):
                beam_hyps.append(ctc_beam_decode_single(lp[i, :tlen], idx_to_char, beam_width=5))
            beam_refs.extend(texts)
    beam_cer, beam_edits, beam_chars = compute_cer(beam_refs, beam_hyps)

    report = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "experiments": results,
        "selectedBest": best_exp["name"],
        "unseenSignerTestGreedy": greedy_test,
        "unseenSignerTestBeam5": {"cer": round(beam_cer, 4), "totalEdits": beam_edits, "totalChars": beam_chars},
    }
    (DATA_ISL / "reports" / "phase4_experiments_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    if beam_cer < 0.2785:
        torch.save({
            "state_dict": best_exp["model"].state_dict(),
            "vocab": vocab,
            "input_dim": best_exp["inputDim"],
            "hidden_dim": best_exp["hiddenDim"],
            "num_classes": len(vocab),
            "val_cer": round(best_exp["valCER"], 4),
            "test_beam5_cer": round(beam_cer, 4),
            "trained_at": datetime.now(timezone.utc).isoformat(),
        }, MODELS_OUT / "continuous_fs_ctc.pt")
        print(f"Updated {MODELS_OUT / 'continuous_fs_ctc.pt'} (test_beam5_CER={beam_cer:.4f})", flush=True)
    print(f"Best={best_exp['name']} | val_CER={best_exp['valCER']:.4f} | test_greedy_CER={greedy_test['cer']} | test_beam5_CER={beam_cer:.4f}")


if __name__ == "__main__":
    main()
