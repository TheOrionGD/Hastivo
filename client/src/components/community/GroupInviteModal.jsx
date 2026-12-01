import React, { useState } from "react";
import { UserPlus, Sparkles, Send, X, AlertCircle } from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";

/**
 * GroupInviteModal
 * Requester Interface:
 * - Invites an existing Hastivo user to a specific group
 * - Enforces mandatory Invitation Reason
 * - Displays verifiable interest-match recommendation evidence
 */
export function GroupInviteModal({ group, onClose, onInviteSent }) {
  const [responderEmail, setResponderEmail] = useState("");
  const [responderName, setResponderName] = useState("");
  const [invitationReason, setInvitationReason] = useState("");
  const [evidenceTag, setEvidenceTag] = useState(
    "Shared interest: Indian Sign Language & practice",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!responderEmail.trim() || !invitationReason.trim()) {
      setError("Please provide a recipient email and a clear invitation reason.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/v1/community/groups/${group.groupId}/invitations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          responderId: `usr_${responderEmail.split("@")[0]}`,
          responderEmail: responderEmail.trim().toLowerCase(),
          responderName: responderName.trim() || responderEmail.split("@")[0],
          invitationReason: invitationReason.trim(),
          recommendationEvidence: [evidenceTag],
        }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        if (onInviteSent) onInviteSent(data.invitation);
        onClose();
      } else {
        setError(data?.message || "Failed to dispatch group invitation.");
      }
    } catch (err) {
      setError("Network exception dispatching invitation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/80 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-3xl bg-surface/95 border border-white/10 p-6 space-y-4 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-xl text-text-3 hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-coral/20 text-coral flex items-center justify-center border border-coral/30">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-bold text-foreground">
              Invite to {group.name}
            </h3>
            <p className="text-xs text-text-3">
              Two-party invitation. Member is added only after they explicitly accept.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] font-semibold text-text-2 uppercase tracking-wider block mb-1">
              Member Email Address
            </label>
            <input
              type="email"
              required
              value={responderEmail}
              onChange={(e) => setResponderEmail(e.target.value)}
              placeholder="e.g. member@hastivo.org"
              className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground outline-none focus:border-coral"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-text-2 uppercase tracking-wider block mb-1">
              Display Name (Optional)
            </label>
            <input
              type="text"
              value={responderName}
              onChange={(e) => setResponderName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground outline-none focus:border-coral"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-text-2 uppercase tracking-wider block mb-1">
              Invitation Reason (Mandatory)
            </label>
            <textarea
              rows={3}
              required
              value={invitationReason}
              onChange={(e) => setInvitationReason(e.target.value)}
              placeholder="Explain why you are inviting this person (e.g. Your interest in Indian Sign Language beginner discussions aligns with our circle activities)..."
              className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground outline-none focus:border-coral resize-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-text-2 uppercase tracking-wider block mb-1">
              Recommendation Match Evidence
            </label>
            <select
              value={evidenceTag}
              onChange={(e) => setEvidenceTag(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground outline-none cursor-pointer"
            >
              <option value="Shared interest: Indian Sign Language & practice">
                Shared interest: Indian Sign Language & practice
              </option>
              <option value="Shared interest: Accessibility technology & Deaf advocacy">
                Shared interest: Accessibility technology & Deaf advocacy
              </option>
              <option value="Shared level: Beginner conversational practice">
                Shared level: Beginner conversational practice
              </option>
              <option value="Shared role: Sign Language Interpreter & Educator">
                Shared role: Sign Language Interpreter & Educator
              </option>
            </select>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs text-text-3 hover:text-foreground"
            >
              Cancel
            </button>
            <GlassButton
              variant="primary"
              size="sm"
              icon={Send}
              disabled={isSubmitting || !responderEmail.trim() || !invitationReason.trim()}
            >
              {isSubmitting ? "Dispatching..." : "Send Invitation"}
            </GlassButton>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GroupInviteModal;
