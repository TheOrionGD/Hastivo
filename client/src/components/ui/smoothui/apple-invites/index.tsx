"use client";
import React from "react";
import { motion } from "framer-motion";
import { Calendar, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppleInvites({
  title = "Hastivo ISL Symposium",
  date = "Tomorrow, 10:00 AM",
  attendees = 42,
  className,
}: {
  title?: string;
  date?: string;
  attendees?: number;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      className={cn(
        "p-5 rounded-3xl bg-surface/80 border border-border shadow-xl backdrop-blur-xl relative overflow-hidden",
        className,
      )}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-coral/10 rounded-full blur-2xl pointer-events-none" />
      <div className="flex items-center gap-2 mb-2 text-coral text-xs font-bold uppercase tracking-wider">
        <Calendar className="w-3.5 h-3.5" />
        <span>Official Community Session</span>
      </div>
      <h3 className="font-heading text-lg font-bold text-foreground mb-1">{title}</h3>
      <p className="text-xs text-text-3 mb-4">{date}</p>
      <div className="flex items-center gap-2 text-xs text-text-2">
        <Users className="w-3.5 h-3.5 text-blue" />
        <span>{attendees} attendees joining live</span>
      </div>
    </motion.div>
  );
}
export default AppleInvites;
