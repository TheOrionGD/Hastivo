import React from "react";
import { motion } from "framer-motion";
import { ShineText } from "@/components/ui/smoothui";

/** Editorial chapter heading with SmoothUI animation & transitions: index, divider, masked headline. */
export function StoryHeading({ index, kicker, lines, id, size = "text-giant", accent = "coral" }) {
  const dot = { coral: "bg-coral", blue: "bg-blue", yellow: "bg-yellow" }[accent];
  const accentHex = { coral: "#ff6f61", blue: "#6fa3ef", yellow: "#ffc107" }[accent] || "#ff6f61";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-10 flex items-center gap-4 text-text-3">
        <span className="font-display text-lg tabular-nums text-white/90 font-semibold">{index}</span>
        <span className="hairline w-16 bg-white/20" />
        <span className="eyebrow flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${dot} shadow-[0_0_8px_${accentHex}] animate-pulse`} />
          <span className="tracking-widest uppercase font-mono text-xs">{kicker}</span>
        </span>
      </div>

      <h2 id={id} className={`font-display font-medium ${size}`}>
        {lines.map((l, i) => (
          <span key={i} className="block overflow-hidden pb-[0.08em]">
            {i === 0 ? (
              <span data-line className="block text-white">
                <ShineText
                  baseColor="#ffffff"
                  shineColor={accentHex}
                  duration={3.5}
                  className="font-display"
                >
                  {l}
                </ShineText>
              </span>
            ) : (
              <span
                data-line
                className={`block ${i % 2 ? "text-text-3" : "text-white/90"}`}
              >
                {l}
              </span>
            )}
          </span>
        ))}
      </h2>
    </motion.div>
  );
}

export default StoryHeading;
