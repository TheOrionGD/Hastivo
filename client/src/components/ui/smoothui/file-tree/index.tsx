"use client";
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

export function FileTreeItem({
  node,
  level = 0,
  onSelect,
}: {
  node: FileTreeNode;
  level?: number;
  onSelect?: (node: FileTreeNode) => void;
}) {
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
          level > 0 && "ml-4",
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

export function FileTree({
  data,
  onSelect,
  className,
}: {
  data: FileTreeNode[];
  onSelect?: (node: FileTreeNode) => void;
  className?: string;
}) {
  return (
    <div className={cn("p-3 rounded-2xl bg-surface/40 border border-border/60", className)}>
      {data.map((item) => (
        <FileTreeItem key={item.id} node={item} onSelect={onSelect} />
      ))}
    </div>
  );
}
export default FileTree;
