# HASTIVO — Anatomical Rig Specification (Phase 2)

- **Hierarchy:** `HandRoot -> ElbowPivot -> Forearm -> WristPivot -> Palm -> [ThumbBase, IndexBase, MiddleBase, RingBase, LittleBase]`, each finger with `proximal -> middle -> distal` pivots.
- **Visual Treatment:** Grey surface (`#6b7280`), black joints (`#111827`), blue forearm band (`#3b82f6`), violet knuckle trim (`#8b5cf6`), and orange fingertips (`#f97316`).
- **Mirroring:** `left` uses `mirrorSign = -1`, `right` uses `mirrorSign = +1`.
