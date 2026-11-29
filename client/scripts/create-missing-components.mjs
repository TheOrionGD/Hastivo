import fs from 'fs';
import path from 'path';

const baseDir = 'p:/Hastivo/client/src/components/ui/smoothui';

function makeComp(dirName, code) {
  const targetDir = path.join(baseDir, dirName);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.tsx'), code, 'utf8');
}

// 1. animated-list
makeComp('animated-list', `"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface AnimatedListProps {
  children?: React.ReactNode;
  className?: string;
  delay?: number;
}

export function AnimatedList({ children, className, delay = 1000 }: AnimatedListProps) {
  const items = React.Children.toArray(children);
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <AnimatePresence>
        {items.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, originY: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 25, delay: (idx * delay) / 1000 }}
            className="w-full"
          >
            {item}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
export default AnimatedList;
`);

// 2. file-tree
makeComp('file-tree', `"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, File, Folder } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FileTreeNode {
  id: string;
  name: string;
  isFolder?: boolean;
  children?: FileTreeNode[];
}

export function FileTreeItem({ node, level = 0, onSelect }: { node: FileTreeNode; level?: number; onSelect?: (node: FileTreeNode) => void }) {
  const [open, setOpen] = useState(false);
  const isDir = Boolean(node.isFolder || node.children);

  return (
    <div className="select-none">
      <motion.div
        whileHover={{ x: 2 }}
        onClick={() => {
          if (isDir) setOpen(!open);
          onSelect?.(node);
        }}
        className={cn(
          "flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer text-sm text-foreground hover:bg-surface/60 transition-colors",
          level > 0 && "ml-4"
        )}
      >
        {isDir ? (
          <>
            <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.15 }}>
              <ChevronRight className="w-4 h-4 text-text-3" />
            </motion.div>
            <Folder className="w-4 h-4 text-coral" />
          </>
        ) : (
          <>
            <span className="w-4" />
            <File className="w-4 h-4 text-blue" />
          </>
        )}
        <span className="truncate font-mono text-xs">{node.name}</span>
      </motion.div>
      <AnimatePresence>
        {open && node.children && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-l border-border/40 ml-4 pl-2"
          >
            {node.children.map((child) => (
              <FileTreeItem key={child.id} node={child} level={level + 1} onSelect={onSelect} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FileTree({ data, onSelect, className }: { data: FileTreeNode[]; onSelect?: (node: FileTreeNode) => void; className?: string }) {
  return (
    <div className={cn("p-3 rounded-2xl bg-surface/40 border border-border/60", className)}>
      {data.map((item) => (
        <FileTreeItem key={item.id} node={item} onSelect={onSelect} />
      ))}
    </div>
  );
}
export default FileTree;
`);

// 3. morph-toggle
makeComp('morph-toggle', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MorphToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  label?: string;
}

export function MorphToggle({ checked, onChange, className, label }: MorphToggleProps) {
  return (
    <label className={cn("inline-flex items-center gap-3 cursor-pointer select-none", className)}>
      <div
        onClick={() => onChange(!checked)}
        className={cn(
          "w-12 h-6 p-1 rounded-full transition-colors duration-300 relative flex items-center",
          checked ? "bg-coral" : "bg-surface border border-border"
        )}
      >
        <motion.div
          animate={{ x: checked ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={cn(
            "w-4 h-4 rounded-full shadow-md flex items-center justify-center",
            checked ? "bg-charcoal" : "bg-foreground"
          )}
        />
      </div>
      {label && <span className="text-xs font-medium text-foreground">{label}</span>}
    </label>
  );
}
export default MorphToggle;
`);

// 4. theme-toggle
makeComp('theme-toggle', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ThemeToggleProps {
  theme?: "light" | "dark";
  onToggle?: () => void;
  className?: string;
}

export function ThemeToggle({ theme = "dark", onToggle, className }: ThemeToggleProps) {
  const isDark = theme === "dark";
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onToggle}
      className={cn(
        "w-9 h-9 rounded-xl flex items-center justify-center bg-surface/60 border border-border/80 text-foreground shadow-sm hover:border-coral transition-colors",
        className
      )}
      aria-label="Toggle theme"
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {isDark ? <Sun className="w-4 h-4 text-coral" /> : <Moon className="w-4 h-4 text-blue" />}
      </motion.div>
    </motion.button>
  );
}
export default ThemeToggle;
`);

// 5. animated-tags
makeComp('animated-tags', `"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AnimatedTagsProps {
  tags: string[];
  onRemove?: (tag: string) => void;
  className?: string;
  accent?: "coral" | "blue" | "yellow";
}

export function AnimatedTags({ tags, onRemove, className, accent = "coral" }: AnimatedTagsProps) {
  const accentMap = {
    coral: "bg-coral/15 text-coral border-coral/30 hover:border-coral",
    blue: "bg-blue/15 text-blue border-blue/30 hover:border-blue",
    yellow: "bg-yellow/15 text-yellow border-yellow/30 hover:border-yellow"
  };

  return (
    <div className={cn("flex flex-wrap gap-2 items-center", className)}>
      <AnimatePresence>
        {tags.map((tag) => (
          <motion.span
            key={tag}
            layout
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all",
              accentMap[accent]
            )}
          >
            <span>{tag}</span>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(tag)}
                className="rounded-full p-0.5 hover:bg-black/20 text-current transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
export default AnimatedTags;
`);

// 6. breakpoint-indicator
makeComp('breakpoint-indicator', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function BreakpointIndicator({ className }: { className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "fixed bottom-4 right-4 z-50 flex items-center gap-2 px-2.5 py-1 rounded-full bg-surface/90 border border-border shadow-lg font-mono text-[11px] font-bold text-coral backdrop-blur-md",
        className
      )}
    >
      <span className="inline-block w-2 h-2 rounded-full bg-coral animate-ping" />
      <span className="sm:hidden">XS</span>
      <span className="hidden sm:inline md:hidden">SM</span>
      <span className="hidden md:inline lg:hidden">MD</span>
      <span className="hidden lg:inline xl:hidden">LG</span>
      <span className="hidden xl:inline 2xl:hidden">XL</span>
      <span className="hidden 2xl:inline">2XL</span>
    </motion.div>
  );
}
export default BreakpointIndicator;
`);

// 7. mac-terminal
makeComp('mac-terminal', `"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MacTerminalProps {
  commands?: string[];
  title?: string;
  className?: string;
}

export function MacTerminal({ commands = ["hastivo --status", "Neural models: active (98.4% conf)"], title = "Terminal", className }: MacTerminalProps) {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    let cur = 0;
    const interval = setInterval(() => {
      if (cur < commands.length) {
        setLines((prev) => [...prev, commands[cur]]);
        cur++;
      } else {
        clearInterval(interval);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [commands]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("rounded-2xl border border-border/80 bg-charcoal/90 text-white font-mono text-xs overflow-hidden shadow-2xl backdrop-blur-md", className)}
    >
      <div className="flex items-center px-4 py-2.5 bg-black/40 border-b border-white/10 gap-2 select-none">
        <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
        <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
        <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
        <span className="ml-2 text-text-3 font-sans text-xs">{title}</span>
      </div>
      <div className="p-4 space-y-2 min-h-[120px]">
        {lines.map((l, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
            <span className="text-coral select-none">❯</span>
            <span className="text-gray-200">{l}</span>
          </motion.div>
        ))}
        <span className="inline-block w-2 h-4 bg-coral animate-pulse align-middle" />
      </div>
    </motion.div>
  );
}
export default MacTerminal;
`);

// 8. social-selector
makeComp('social-selector', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function SocialSelector({ items = [], onSelect, className }: { items?: { id: string; label: string; icon?: any }[]; onSelect?: (id: string) => void; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 p-1.5 rounded-2xl bg-surface/50 border border-border/60", className)}>
      {items.map((it) => (
        <motion.button
          key={it.id}
          whileHover={{ scale: 1.1, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect?.(it.id)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-foreground hover:bg-coral/20 hover:text-coral transition-colors flex items-center gap-1.5"
        >
          {it.icon && <it.icon className="w-3.5 h-3.5" />}
          <span>{it.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
export default SocialSelector;
`);

// 9. social-hover-card
makeComp('social-hover-card', `"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function SocialHoverCard({ trigger, name, handle, bio, className }: { trigger: React.ReactNode; name: string; handle: string; bio: string; avatar?: string; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            className={cn("absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 w-64 p-4 rounded-2xl bg-surface/95 border border-border shadow-2xl backdrop-blur-xl", className)}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-coral/20 flex items-center justify-center font-bold text-coral text-sm">
                {name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-sm text-foreground">{name}</p>
                <p className="text-xs text-text-3 font-mono">@{handle}</p>
              </div>
            </div>
            <p className="text-xs text-text-2 leading-relaxed">{bio}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default SocialHoverCard;
`);

// 10. image-generation-panel
makeComp('image-generation-panel', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Image as ImageIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ImageGenerationPanel({ onGenerate, className }: { onGenerate?: (prompt: string) => void; className?: string }) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGen = () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    onGenerate?.(prompt);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className={cn("p-4 rounded-2xl bg-surface/60 border border-border/80 shadow-md backdrop-blur-md", className)}>
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-coral" />
        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">AI Visual Canvas Generator</h4>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe sign language visual or avatar pose..."
          className="flex-1 bg-surface/80 border border-border rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-coral transition-colors"
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGen}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-coral text-charcoal font-bold text-xs flex items-center gap-1.5 shadow-md disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
          <span>Generate</span>
        </motion.button>
      </div>
    </div>
  );
}
export default ImageGenerationPanel;
`);

// 11. ascii-render
makeComp('ascii-render', `"use client";
import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function AsciiRender({ text = "HASTIVO", className }: { text?: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#FF7A59";
    ctx.font = "bold 16px monospace";
    ctx.fillText(text, 10, 20);
  }, [text]);

  return (
    <div className={cn("p-2 rounded-xl bg-charcoal text-coral font-mono text-xs overflow-x-auto", className)}>
      <canvas ref={canvasRef} width={200} height={30} className="hidden" />
      <pre className="tracking-widest select-none leading-none">
{\`
 _   _           _   _             
| | | | __ _ ___| |_(_)_   _____  
| |_| |/ _\` / __| __| \\ \\ / / _ \\ 
|  _  | (_| \\__ \\ |_| |\\ V / (_) |
|_| |_|\\__,_|___/\\__|_| \\_/ \\___/ 
\`}
      </pre>
    </div>
  );
}
export default AsciiRender;
`);

// 12. dither-image
makeComp('dither-image', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function DitherImage({ src, alt = "Dithered image", className }: { src: string; alt?: string; className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={cn("relative rounded-2xl overflow-hidden border border-border shadow-lg", className)}
    >
      <img src={src} alt={alt} className="w-full h-full object-cover filter contrast-125 grayscale" />
      <div
        className="absolute inset-0 pointer-events-none opacity-40 mix-blend-overlay"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "4px 4px"
        }}
      />
    </motion.div>
  );
}
export default DitherImage;
`);

// 13. gooey-filter
makeComp('gooey-filter', `"use client";
import React from "react";

export function GooeyFilter({ id = "gooey-filter" }: { id?: string }) {
  return (
    <svg className="fixed top-0 left-0 w-0 h-0 pointer-events-none" aria-hidden="true">
      <defs>
        <filter id={id}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
}
export default GooeyFilter;
`);

// 14. pixel-flow-field
makeComp('pixel-flow-field', `"use client";
import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function PixelFlowField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      ctx.fillStyle = "rgba(10, 10, 15, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#FF7A59";

      for (let i = 0; i < 40; i++) {
        const x = (Math.sin(i * 0.2 + t) * 0.4 + 0.5) * canvas.width;
        const y = (Math.cos(i * 0.3 + t * 0.7) * 0.4 + 0.5) * canvas.height;
        ctx.fillRect(x, y, 2, 2);
      }
      t += 0.02;
      animId = requestAnimationFrame(render);
    };
    render();

    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} width={300} height={150} className={cn("w-full h-full rounded-2xl", className)} />;
}
export default PixelFlowField;
`);

// 15. parallax-layers
makeComp('parallax-layers', `"use client";
import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

export function ParallaxLayers({ children, className }: { children: React.ReactNode; className?: string }) {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, -40]);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <motion.div style={{ y: y1 }} className="relative z-10">
        {children}
      </motion.div>
    </div>
  );
}
export default ParallaxLayers;
`);

// 16. svg-clip-mask
makeComp('svg-clip-mask', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function SvgClipMask({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ clipPath: "circle(0% at 50% 50%)" }}
      animate={{ clipPath: "circle(100% at 50% 50%)" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={cn("overflow-hidden", className)}
    >
      {children}
    </motion.div>
  );
}
export default SvgClipMask;
`);

// 17. magnetic-field
makeComp('magnetic-field', `"use client";
import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function MagneticField({ children, className }: { children?: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (e.clientX - (left + width / 2)) * 0.2;
    const y = (e.clientY - (top + height / 2)) * 0.2;
    setPos({ x, y });
  };

  const handleLeave = () => setPos({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}
export default MagneticField;
`);

// 18. pixel-brush-canvas
makeComp('pixel-brush-canvas', `"use client";
import React, { useState } from "react";
import { cn } from "@/lib/utils";

export function PixelBrushCanvas({ size = 12, className }: { size?: number; className?: string }) {
  const [grid, setGrid] = useState<boolean[]>(() => Array(size * size).fill(false));

  const toggle = (idx: number) => {
    setGrid((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  };

  return (
    <div className={cn("p-4 rounded-2xl bg-charcoal border border-border inline-block shadow-2xl", className)}>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: \`repeat(\${size}, minmax(0, 1fr))\` }}
      >
        {grid.map((active, i) => (
          <button
            key={i}
            type="button"
            onClick={() => toggle(i)}
            className={cn(
              "w-4 h-4 rounded-[2px] transition-colors cursor-pointer",
              active ? "bg-coral shadow-sm shadow-coral/50" : "bg-surface/30 hover:bg-surface"
            )}
          />
        ))}
      </div>
    </div>
  );
}
export default PixelBrushCanvas;
`);

// 19. ransom-note
makeComp('ransom-note', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function RansomNote({ text = "COMMUNICATION FOR ALL", className }: { text?: string; className?: string }) {
  const words = text.split(" ");
  const styles = [
    "bg-coral text-charcoal font-black rotate-[-2deg]",
    "bg-blue text-white font-mono uppercase rotate-[3deg]",
    "bg-yellow text-charcoal font-serif italic rotate-[-1deg]",
    "border-2 border-coral text-coral font-bold rotate-[2deg]",
    "bg-charcoal text-white font-sans font-bold rotate-[-3deg]"
  ];

  return (
    <div className={cn("flex flex-wrap gap-2 items-center", className)}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          whileHover={{ scale: 1.15, rotate: 0 }}
          className={cn("px-2.5 py-1 rounded shadow-md text-sm select-none transition-transform inline-block", styles[i % styles.length])}
        >
          {w}
        </motion.span>
      ))}
    </div>
  );
}
export default RansomNote;
`);

// 20. vector-editor-toolbar
makeComp('vector-editor-toolbar', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { MousePointer, PenTool, Square, Circle, Type } from "lucide-react";
import { cn } from "@/lib/utils";

export function VectorEditorToolbar({ className }: { className?: string }) {
  const [active, setActive] = useState("select");
  const tools = [
    { id: "select", icon: MousePointer },
    { id: "pen", icon: PenTool },
    { id: "rect", icon: Square },
    { id: "circle", icon: Circle },
    { id: "text", icon: Type }
  ];

  return (
    <div className={cn("inline-flex items-center gap-1 p-1.5 rounded-2xl bg-surface/80 border border-border shadow-xl backdrop-blur-md", className)}>
      {tools.map((t) => (
        <motion.button
          key={t.id}
          whileTap={{ scale: 0.95 }}
          onClick={() => setActive(t.id)}
          className={cn(
            "p-2 rounded-xl text-foreground transition-colors relative",
            active === t.id ? "text-coral font-bold" : "hover:bg-surface/50 text-text-3"
          )}
        >
          <t.icon className="w-4 h-4 relative z-10" />
          {active === t.id && (
            <motion.div layoutId="tool-active" className="absolute inset-0 rounded-xl bg-coral/20 border border-coral/40" />
          )}
        </motion.button>
      ))}
    </div>
  );
}
export default VectorEditorToolbar;
`);

// 21. apple-invites
makeComp('apple-invites', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { Calendar, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppleInvites({ title = "Hastivo ISL Symposium", date = "Tomorrow, 10:00 AM", attendees = 42, className }: { title?: string; date?: string; attendees?: number; className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      className={cn("p-5 rounded-3xl bg-surface/80 border border-border shadow-xl backdrop-blur-xl relative overflow-hidden", className)}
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
`);

// 22. book
makeComp('book', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Book({ title = "Indian Sign Language Lexicon", pages = 120, className }: { title?: string; pages?: number; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      onClick={() => setOpen(!open)}
      whileHover={{ scale: 1.02 }}
      className={cn("cursor-pointer p-6 rounded-2xl bg-gradient-to-tr from-surface to-surface/80 border border-border shadow-2xl relative select-none", className)}
    >
      <BookOpen className="w-8 h-8 text-coral mb-3" />
      <h4 className="font-heading font-bold text-base text-foreground mb-1">{title}</h4>
      <p className="text-xs text-text-3 font-mono">{pages} interactive signs documented</p>
      <motion.div animate={{ opacity: open ? 1 : 0.6 }} className="mt-4 text-xs font-semibold text-coral">
        {open ? "Viewing contents..." : "Click to inspect chapters ❯"}
      </motion.div>
    </motion.div>
  );
}
export default Book;
`);

// 23. exposure-slider
makeComp('exposure-slider', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ExposureSlider({ className }: { className?: string }) {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <div className={cn("relative w-full h-48 rounded-2xl overflow-hidden border border-border shadow-xl select-none", className)}>
      <div className="absolute inset-0 bg-gradient-to-r from-coral/40 to-blue/40 flex items-center justify-center font-bold text-foreground">
        Original ISL Camera Feed
      </div>
      <div
        className="absolute inset-0 bg-charcoal flex items-center justify-center font-bold text-coral border-r-2 border-coral"
        style={{ width: \`\${sliderPos}%\`, overflow: "hidden" }}
      >
        <span className="w-full text-center">Neural Skeleton Rig</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={sliderPos}
        onChange={(e) => setSliderPos(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
}
export default ExposureSlider;
`);

// 24. figma-comment
makeComp('figma-comment', `"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export function FigmaComment({ author = "Research Lead", comment = "Hand orientation requires 15deg wrist pitch alignment.", className }: { author?: string; comment?: string; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative inline-block", className)}>
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="w-8 h-8 rounded-full bg-coral text-charcoal flex items-center justify-center shadow-lg"
      >
        <MessageSquare className="w-4 h-4" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 4 }}
            className="absolute left-10 top-0 w-56 p-3 rounded-2xl bg-surface/95 border border-border shadow-2xl backdrop-blur-md z-40"
          >
            <p className="text-[11px] font-bold text-coral uppercase tracking-wider">{author}</p>
            <p className="text-xs text-foreground mt-1 leading-normal">{comment}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default FigmaComment;
`);

// 25. github-stars-animation
makeComp('github-stars-animation', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function GithubStarsAnimation({ count = 1248, className }: { count?: number; className?: string }) {
  const [stars, setStars] = useState(count);
  const [starred, setStarred] = useState(false);

  const toggle = () => {
    setStarred(!starred);
    setStars((prev) => (starred ? prev - 1 : prev + 1));
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggle}
      className={cn("inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-surface/60 text-xs font-semibold text-foreground shadow-sm hover:border-coral transition-colors", className)}
    >
      <Star className={cn("w-3.5 h-3.5 transition-colors", starred ? "fill-coral text-coral" : "text-text-3")} />
      <span>Star</span>
      <span className="font-mono text-text-3 font-normal">| {stars}</span>
    </motion.button>
  );
}
export default GithubStarsAnimation;
`);

// 26. gooey-popover
makeComp('gooey-popover', `"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function GooeyPopover({ trigger, children, className }: { trigger: React.ReactNode; children: React.ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <div onClick={() => setOpen(!open)} className="cursor-pointer">{trigger}</div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn("absolute bottom-full mb-3 left-1/2 -translate-x-1/2 p-4 rounded-2xl bg-surface/95 border border-border shadow-2xl backdrop-blur-xl z-50 min-w-[200px]", className)}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default GooeyPopover;
`);

// 27. image-metadata-preview
makeComp('image-metadata-preview', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function ImageMetadataPreview({ resolution = "1920x1080", fps = 60, format = "MP4 / H.264", latency = "14ms", className }: { resolution?: string; fps?: number; format?: string; latency?: string; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("p-3 rounded-2xl bg-black/60 border border-white/10 text-white font-mono text-[11px] backdrop-blur-md space-y-1 select-none", className)}
    >
      <div className="flex items-center gap-1.5 text-coral font-bold uppercase mb-2">
        <Info className="w-3.5 h-3.5" />
        <span>Stream Telemetry</span>
      </div>
      <div className="flex justify-between text-gray-300"><span>Resolution:</span><span>{resolution}</span></div>
      <div className="flex justify-between text-gray-300"><span>Framerate:</span><span>{fps} FPS</span></div>
      <div className="flex justify-between text-gray-300"><span>Codec:</span><span>{format}</span></div>
      <div className="flex justify-between text-gray-300"><span>Inference:</span><span className="text-coral">{latency}</span></div>
    </motion.div>
  );
}
export default ImageMetadataPreview;
`);

// 28. interactive-image-selector
makeComp('interactive-image-selector', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function InteractiveImageSelector({ options = [], onSelect, className }: { options?: { id: string; label: string; preview?: string }[]; onSelect?: (id: string) => void; className?: string }) {
  const [selected, setSelected] = useState(options[0]?.id);

  return (
    <div className={cn("grid grid-cols-2 sm:grid-cols-3 gap-3", className)}>
      {options.map((opt) => (
        <motion.div
          key={opt.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { setSelected(opt.id); onSelect?.(opt.id); }}
          className={cn(
            "p-3 rounded-2xl border cursor-pointer relative transition-all bg-surface/50 text-center select-none",
            selected === opt.id ? "border-coral ring-2 ring-coral/30" : "border-border hover:border-border/80"
          )}
        >
          {selected === opt.id && (
            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-coral text-charcoal flex items-center justify-center">
              <Check className="w-3 h-3 stroke-[3]" />
            </div>
          )}
          <div className="w-full h-16 rounded-xl bg-surface/80 border border-border mb-2 flex items-center justify-center font-bold text-coral text-xs">
            {opt.label.charAt(0)}
          </div>
          <span className="text-xs font-semibold text-foreground">{opt.label}</span>
        </motion.div>
      ))}
    </div>
  );
}
export default InteractiveImageSelector;
`);

// 29. job-listing-component
makeComp('job-listing-component', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

export function JobListingComponent({ role = "Sign Language Dataset Annotator", department = "Research", type = "Full-time", location = "Remote / India", className }: { role?: string; department?: string; type?: string; location?: string; className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={cn("p-5 rounded-2xl bg-surface/60 border border-border hover:border-coral transition-colors shadow-sm flex items-center justify-between", className)}
    >
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Briefcase className="w-3.5 h-3.5 text-coral" />
          <span className="text-xs font-mono text-text-3 uppercase">{department} • {type}</span>
        </div>
        <h4 className="font-heading font-bold text-foreground text-base">{role}</h4>
        <p className="text-xs text-text-2 mt-1">{location}</p>
      </div>
      <motion.button whileHover={{ x: 3 }} className="p-2.5 rounded-xl bg-surface border border-border text-foreground hover:text-coral transition-colors">
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}
export default JobListingComponent;
`);

// 30. phototab
makeComp('phototab', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Phototab({ tabs = ["All Signs", "Favorites", "Recent", "Custom"], onChange, className }: { tabs?: string[]; onChange?: (tab: string) => void; className?: string }) {
  const [active, setActive] = useState(tabs[0]);

  return (
    <div className={cn("inline-flex items-center p-1 rounded-2xl bg-surface/60 border border-border backdrop-blur-md", className)}>
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => { setActive(tab); onChange?.(tab); }}
          className={cn(
            "relative px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors select-none",
            active === tab ? "text-charcoal font-bold" : "text-text-3 hover:text-foreground"
          )}
        >
          {active === tab && (
            <motion.div layoutId="phototab-active" className="absolute inset-0 rounded-xl bg-coral shadow-md" />
          )}
          <span className="relative z-10">{tab}</span>
        </button>
      ))}
    </div>
  );
}
export default Phototab;
`);

// 31. power-off-slide
makeComp('power-off-slide', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Power } from "lucide-react";
import { cn } from "@/lib/utils";

export function PowerOffSlide({ onConfirm, label = "Slide to End Session", className }: { onConfirm?: () => void; label?: string; className?: string }) {
  const [complete, setComplete] = useState(false);

  return (
    <div className={cn("relative w-72 h-14 rounded-full bg-charcoal border border-border p-1 flex items-center overflow-hidden select-none", className)}>
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 216 }}
        dragElastic={0.1}
        onDragEnd={(_, info) => {
          if (info.offset.x > 180) {
            setComplete(true);
            onConfirm?.();
          }
        }}
        className="w-12 h-12 rounded-full bg-coral flex items-center justify-center text-charcoal shadow-lg cursor-grab active:cursor-grabbing z-10"
      >
        <Power className="w-5 h-5" />
      </motion.div>
      <span className="absolute inset-0 flex items-center justify-center font-sans text-xs font-semibold text-text-3 pointer-events-none">
        {complete ? "Confirmed" : label}
      </span>
    </div>
  );
}
export default PowerOffSlide;
`);

// 32. rich-popover
makeComp('rich-popover', `"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function RichPopover({ trigger, title, description, children, className }: { trigger: React.ReactNode; title?: string; description?: string; children?: React.ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <div onClick={() => setOpen(!open)} className="cursor-pointer">{trigger}</div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            className={cn("absolute bottom-full mb-3 left-1/2 -translate-x-1/2 p-5 rounded-3xl bg-surface/95 border border-border shadow-2xl backdrop-blur-xl z-50 w-72", className)}
          >
            {title && <h4 className="font-heading font-bold text-sm text-foreground mb-1">{title}</h4>}
            {description && <p className="text-xs text-text-3 mb-3 leading-relaxed">{description}</p>}
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default RichPopover;
`);

// 33. scrubber
makeComp('scrubber', `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Scrubber({ duration = 120, value = 30, onChange, className }: { duration?: number; value?: number; onChange?: (val: number) => void; className?: string }) {
  const [cur, setCur] = useState(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    setCur(v);
    onChange?.(v);
  };

  const pct = (cur / duration) * 100;

  return (
    <div className={cn("w-full space-y-1 select-none", className)}>
      <div className="relative h-2 w-full rounded-full bg-surface border border-border overflow-hidden">
        <motion.div style={{ width: \`\${pct}%\` }} className="h-full bg-coral rounded-full" />
      </div>
      <input
        type="range"
        min="0"
        max={duration}
        value={cur}
        onChange={handleChange}
        className="w-full opacity-0 -mt-3 relative z-10 cursor-pointer h-4"
      />
      <div className="flex justify-between text-[10px] font-mono text-text-3">
        <span>{Math.floor(cur / 60)}:{(cur % 60).toString().padStart(2, "0")}</span>
        <span>{Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, "0")}</span>
      </div>
    </div>
  );
}
export default Scrubber;
`);

// 34. emoji-reaction
makeComp('emoji-reaction', `"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Smile } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmojiReaction({ emojis = ["👍", "❤️", "🙌", "🤟", "🔥"], onReact, className }: { emojis?: string[]; onReact?: (emoji: string) => void; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative inline-block", className)}>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="p-2 rounded-xl bg-surface/80 border border-border text-text-2 hover:text-coral transition-colors"
      >
        <Smile className="w-4 h-4" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 4 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 4 }}
            className="absolute bottom-full mb-2 left-0 flex items-center gap-1.5 p-1.5 rounded-2xl bg-surface/95 border border-border shadow-xl backdrop-blur-md z-40"
          >
            {emojis.map((em) => (
              <motion.button
                key={em}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => { onReact?.(em); setOpen(false); }}
                className="w-7 h-7 flex items-center justify-center text-sm rounded-lg hover:bg-surface/50"
              >
                {em}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default EmojiReaction;
`);

// 35. organic-merge-transition
makeComp('organic-merge-transition', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function OrganicMergeTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ scale: 0.92, filter: "blur(8px)", opacity: 0 }}
      animate={{ scale: 1, filter: "blur(0px)", opacity: 1 }}
      exit={{ scale: 1.04, filter: "blur(8px)", opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full h-full", className)}
    >
      {children}
    </motion.div>
  );
}
export default OrganicMergeTransition;
`);

// 36. prism-sweep-transition
makeComp('prism-sweep-transition', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function PrismSweepTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)", opacity: 0 }}
      animate={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)", opacity: 1 }}
      exit={{ clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)", opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full h-full", className)}
    >
      {children}
    </motion.div>
  );
}
export default PrismSweepTransition;
`);

// 37. shader-reveal-luma-transition
makeComp('shader-reveal-luma-transition', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ShaderRevealLumaTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ maskImage: "linear-gradient(to bottom, black 0%, transparent 0%)", opacity: 0 }}
      animate={{ maskImage: "linear-gradient(to bottom, black 100%, transparent 100%)", opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      className={cn("w-full h-full", className)}
    >
      {children}
    </motion.div>
  );
}
export default ShaderRevealLumaTransition;
`);

// 38. shader-reveal-push-transition
makeComp('shader-reveal-push-transition', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ShaderRevealPushTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -60, opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full h-full", className)}
    >
      {children}
    </motion.div>
  );
}
export default ShaderRevealPushTransition;
`);

// 39. shader-reveal-stripes-transition
makeComp('shader-reveal-stripes-transition', `"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ShaderRevealStripesTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ scaleY: 0, opacity: 0 }}
      animate={{ scaleY: 1, opacity: 1 }}
      exit={{ scaleY: 0, opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full h-full origin-top", className)}
    >
      {children}
    </motion.div>
  );
}
export default ShaderRevealStripesTransition;
`);

console.log("All 39 components generated successfully!");
