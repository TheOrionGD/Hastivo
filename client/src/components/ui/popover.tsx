import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import {
  DURATION_INSTANT,
  OVERLAY_ENTER,
  OVERLAY_ENTER_INITIAL,
  OVERLAY_TRANSITION,
} from "@/components/ui/smoothui/lib/animation";

const Popover = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverAnchor = PopoverPrimitive.Anchor;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 4, children, ...props }, ref) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        asChild
        {...props}
      >
        <motion.div
          initial={shouldReduceMotion ? false : OVERLAY_ENTER_INITIAL}
          animate={OVERLAY_ENTER}
          transition={shouldReduceMotion ? DURATION_INSTANT : OVERLAY_TRANSITION}
          className={cn(
            "z-50 w-72 rounded-xl border border-border/60 bg-popover/90 backdrop-blur-xl p-4 text-popover-foreground shadow-xl outline-none origin-(--radix-popover-content-transform-origin)",
            className,
          )}
        >
          {children}
        </motion.div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
});
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
