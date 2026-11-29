"use client";
import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

export function JobListingComponent({
  role = "Sign Language Dataset Annotator",
  department = "Research",
  type = "Full-time",
  location = "Remote / India",
  className,
}: {
  role?: string;
  department?: string;
  type?: string;
  location?: string;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={cn(
        "p-5 rounded-2xl bg-surface/60 border border-border hover:border-coral transition-colors shadow-sm flex items-center justify-between",
        className,
      )}
    >
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Briefcase className="w-3.5 h-3.5 text-coral" />
          <span className="text-xs font-mono text-text-3 uppercase">
            {department} • {type}
          </span>
        </div>
        <h4 className="font-heading font-bold text-foreground text-base">{role}</h4>
        <p className="text-xs text-text-2 mt-1">{location}</p>
      </div>
      <motion.button
        whileHover={{ x: 3 }}
        className="p-2.5 rounded-xl bg-surface border border-border text-foreground hover:text-coral transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}
export default JobListingComponent;
