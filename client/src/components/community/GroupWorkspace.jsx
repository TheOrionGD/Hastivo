import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Send,
  Lock,
  Globe,
  ShieldCheck,
  AlertTriangle,
  UserPlus,
  Clock,
  CheckCircle,
  MoreVertical,
  X,
} from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import { detectPhoneNumber } from "@/utils/phoneNumberDetector";

/**
 * GroupWorkspace Component
 * - Displays isolated group conversations scoped by groupId
 * - Live Phone Number Detection: blocks personal contact sharing on client & disables Send/Enter
 * - Member directory hiding emails and phone numbers
 */
export function GroupWorkspace({ group, onInviteClick, className = "" }) {
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [phoneWarning, setPhoneWarning] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [showMembersDrawer, setShowMembersDrawer] = useState(false);

  const messagesEndRef = useRef(null);

  // Load Group Messages & Members (Scoped by groupId)
  useEffect(() => {
    if (!group?.groupId) return;

    fetch(`/api/v1/community/groups/${group.groupId}/messages`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.messages) setMessages(data.messages);
      })
      .catch(() => {});

    fetch(`/api/v1/community/groups/${group.groupId}/members`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.members) setMembers(data.members);
      })
      .catch(() => {});
  }, [group?.groupId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Client-Side Phone Number Validation as User Types
  const handleMessageChange = (e) => {
    const val = e.target.value;
    setNewMessage(val);

    const check = detectPhoneNumber(val);
    if (check.hasPhoneNumber) {
      setPhoneWarning(check.reason);
    } else {
      setPhoneWarning(null);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || phoneWarning || isSending) return;
    setIsSending(true);

    try {
      const res = await fetch(`/api/v1/community/groups/${group.groupId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: newMessage.trim() }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        setMessages((prev) => [...prev, data.message]);
        setNewMessage("");
        setPhoneWarning(null);
      } else {
        alert(data?.message || "Failed to send message.");
      }
    } catch (err) {
      console.warn("Message send error:", err);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!phoneWarning && newMessage.trim()) {
        handleSendMessage();
      }
    }
  };

  return (
    <div
      className={`flex flex-col h-full rounded-3xl bg-surface/70 border border-white/10 backdrop-blur-xl overflow-hidden ${className}`}
    >
      {/* Group Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-surface/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-coral/20 text-coral flex items-center justify-center font-bold text-sm">
            {group.name?.charAt(0) || "G"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-base font-bold text-foreground">{group.name}</h3>
              {group.visibility === "private" ? (
                <span className="px-2 py-0.2 rounded-full bg-yellow/20 text-yellow text-[10px] font-mono flex items-center gap-1 font-bold">
                  <Lock className="w-3 h-3" /> Private Group
                </span>
              ) : (
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono flex items-center gap-1 font-bold">
                  <Globe className="w-3 h-3" /> Public Group
                </span>
              )}
            </div>
            <p className="text-xs text-text-3 truncate max-w-sm">
              {group.description || "Interest group conversation space"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onInviteClick && (
            <GlassButton variant="primary" size="sm" icon={UserPlus} onClick={onInviteClick}>
              Invite Member
            </GlassButton>
          )}

          <button
            onClick={() => setShowMembersDrawer((prev) => !prev)}
            className="p-2 rounded-xl bg-surface/50 border border-white/10 text-text-2 hover:text-foreground text-xs flex items-center gap-1.5"
            title="View Members"
          >
            <Users className="w-4 h-4" />
            <span className="text-[11px] font-mono">{members.length}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Body: Messages + Slide-out Member Drawer */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Messages Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.map((m) => (
            <div key={m.messageId} className="flex flex-col space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-bold text-foreground">{m.senderName}</span>
                <span className="text-[10px] text-text-3 font-mono">
                  {new Date(m.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                {m.senderRole === "owner" && (
                  <span className="text-[9px] bg-coral/20 text-coral px-1.5 rounded font-mono font-bold">
                    Founder
                  </span>
                )}
              </div>
              <div className="p-3 rounded-2xl bg-surface/80 border border-white/5 text-sm font-sans text-foreground max-w-xl">
                {m.message}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Members Drawer */}
        <AnimatePresence>
          {showMembersDrawer && (
            <motion.div
              initial={{ x: 260 }}
              animate={{ x: 0 }}
              exit={{ x: 260 }}
              className="w-64 border-l border-white/10 bg-surface/90 backdrop-blur-xl p-4 flex flex-col z-10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs font-bold font-heading text-foreground uppercase tracking-wider">
                  Group Members ({members.length})
                </span>
                <button
                  onClick={() => setShowMembersDrawer(false)}
                  className="text-text-3 hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 py-3">
                {members.map((mem) => (
                  <div
                    key={mem.userId}
                    className="p-2 rounded-xl bg-surface/40 border border-white/5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-coral to-blue flex items-center justify-center font-bold text-xs text-charcoal">
                        {mem.displayName?.charAt(0) || "U"}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-foreground block leading-tight">
                          {mem.displayName}
                        </span>
                        <span className="text-[10px] text-text-3 font-mono">@{mem.username}</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-text-3">{mem.lastActive || "Active"}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/10 text-[10px] text-text-3">
                🔒 Emails and phone numbers are hidden to protect member privacy.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Message Composer & Live Phone Blocking Indicator */}
      <div className="p-3 bg-surface/80 border-t border-white/10 space-y-2">
        {phoneWarning && (
          <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-center gap-2 animate-shake">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span className="font-medium">{phoneWarning}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={handleMessageChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${group.name}...`}
            className={`flex-1 p-3 rounded-2xl bg-surface/50 border text-sm font-sans text-foreground outline-none transition-colors ${
              phoneWarning
                ? "border-red-500/80 focus:border-red-500"
                : "border-white/10 focus:border-coral"
            }`}
          />
          <GlassButton
            variant={phoneWarning ? "danger" : "primary"}
            icon={Send}
            disabled={!newMessage.trim() || Boolean(phoneWarning) || isSending}
            onClick={handleSendMessage}
          >
            {phoneWarning ? "Blocked" : "Send"}
          </GlassButton>
        </div>
      </div>
    </div>
  );
}

export default GroupWorkspace;
