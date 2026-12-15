/**
 * Shared SmoothUI motion & spring transition presets for Hastivo.
 * Tuned for tactile, organic physics while respecting `prefers-reduced-motion`
 * via <MotionConfig reducedMotion="user"> at the application root.
 */

export const SMOOTHUI_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 28,
  mass: 0.9,
};

export const SMOOTHUI_SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 240,
  damping: 26,
  mass: 1,
};

export const SMOOTHUI_SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
  mass: 0.8,
};

export const SMOOTHUI_EASE = [0.22, 1, 0.36, 1] as const;

export const smoothModalVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SMOOTHUI_SPRING,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 10,
    transition: { duration: 0.18, ease: SMOOTHUI_EASE },
  },
};

export const smoothBackdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.16 } },
};

export const smoothStaggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.03,
    },
  },
};

export const smoothStaggerItem = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SMOOTHUI_SPRING_GENTLE,
  },
};

export const smoothTactileTap = {
  whileHover: { scale: 1.015, y: -1 },
  whileTap: { scale: 0.985 },
  transition: SMOOTHUI_SPRING_SNAPPY,
};
