import { useRouterState } from "@tanstack/react-router";

const EFFECT_CLASS_MAP = {
  "focus-stack": "hst-fx-focus-stack",
  stack: "hst-fx-stack",
  "cover-stack": "hst-fx-cover-stack",
  "fade-cover": "hst-fx-fade-cover",
  "fading-stack": "hst-fx-fading-stack",
  cover: "hst-fx-cover",
  "cover-inverted": "hst-fx-cover-inverted",
  "cover-zoom": "hst-fx-cover-zoom",
  "cover-zoom-inverted": "hst-fx-cover-zoom-inverted",
  zoom: "hst-fx-zoom",
  "zoom-out-in": "hst-fx-zoom-out-in",
  "zoom-stack": "hst-fx-zoom-stack",
  vortex: "hst-fx-vortex",
  elastic: "hst-fx-elastic",
  "inertia-push": "hst-fx-inertia-push",
  push: "hst-fx-push",
  "scale-fade": "hst-fx-scale-fade",
  carousel: "hst-fx-carousel",
  "cube-3d": "hst-fx-cube-3d",
  "inner-cube": "hst-fx-inner-cube",
  door: "hst-fx-door",
};

export function TransitionEffect({ effect = "scale-fade", className = "", children }) {
  const fxClass = EFFECT_CLASS_MAP[effect] || EFFECT_CLASS_MAP["scale-fade"];
  return <div className={`${fxClass} ${className}`.trim()}>{children}</div>;
}

export function RouteTransition({ effect = "scale-fade", children }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const fxClass = EFFECT_CLASS_MAP[effect] || EFFECT_CLASS_MAP["scale-fade"];
  return (
    <div key={pathname} className={fxClass}>
      {children}
    </div>
  );
}
