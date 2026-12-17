import { motion } from "framer-motion";

/** Editorial chapter heading: index, divider, pop-up headline. */
export function StoryHeading({ index, kicker, lines, id, size = "text-giant", accent = "coral" }) {
  const dot = { coral: "bg-coral", blue: "bg-blue", yellow: "bg-yellow" }[accent];
  return (
    <div>
      <div className="mb-10 flex items-center gap-4 text-text-3">
        <span className="font-display text-lg tabular-nums">{index}</span>
        <span className="hairline w-16" />
        <span className="eyebrow flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
          {kicker}
        </span>
      </div>
      <h2 id={id} className={`font-display font-medium ${size}`}>
        {lines.map((l, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ type: "spring", stiffness: 320, damping: 18, delay: i * 0.1 }}
            className={`block pb-[0.08em] pr-1 ${i % 2 ? "text-text-3" : ""}`}
          >
            {l}
          </motion.span>
        ))}
      </h2>
    </div>
  );
}
