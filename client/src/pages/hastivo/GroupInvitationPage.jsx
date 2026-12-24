import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "@tanstack/react-router";
import {
  UserPlus,
  CheckCircle,
  XCircle,
  Lock,
  Globe,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Layers,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import { sessionManager } from "@/services/auth/sessionManager";
import { useLanguage } from "@/hooks/useLanguage";

/**
 * GroupInvitationPage
 * Dedicated Responder Interface for Email Deep-Links & In-App Cards:
 * Route: /community/invitations/:invitationId
 */
export default function GroupInvitationPage() {
  const { invitationId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { translate } = useLanguage();

  const [invitation, setInvitation] = useState(null);
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionDone, setActionDone] = useState(null); // 'ACCEPTED' | 'DECLINED'
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Check authentication
    const user = sessionManager.getUser();
    if (!user) {
      // Redirect to login preserving original deep-link
      const currentUrl =
        typeof window !== "undefined"
          ? window.location.pathname
          : `/community/invitations/${invitationId}`;
      navigate({ to: `/auth?redirect=${encodeURIComponent(currentUrl)}` });
      return;
    }

    if (!invitationId) return;

    fetch(`/api/v1/community/invitations/${invitationId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.invitation) {
          setInvitation(data.invitation);
          setGroup(data.group);
          if (data.invitation.status !== "PENDING") {
            setActionDone(data.invitation.status);
          }
        } else {
          setError(data?.message || "Invitation not found or has expired.");
        }
      })
      .catch(() => setError("Failed to connect to the invitation server."))
      .finally(() => setLoading(false));
  }, [invitationId]);

  // Explicit Accept Action
  const handleAccept = async () => {
    setIsProcessing(true);
    try {
      const user = sessionManager.getUser();
      const res = await fetch(`/api/v1/community/invitations/${invitationId}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responderId: user?.id }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        setActionDone("ACCEPTED");
        setTimeout(() => {
          navigate({ to: `/hastivo/community` });
        }, 1500);
      } else {
        alert(data?.message || "Acceptance failed.");
      }
    } catch {
      alert("Network error accepting invitation.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Explicit Decline Action
  const handleDecline = async () => {
    setIsProcessing(true);
    try {
      const user = sessionManager.getUser();
      const res = await fetch(`/api/v1/community/invitations/${invitationId}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responderId: user?.id }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        setActionDone("DECLINED");
      }
    } catch {
      alert("Network error declining invitation.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <HastivoUserLayout title="Group Invitation">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="p-6 rounded-2xl bg-surface/50 border border-white/10 text-xs text-text-3 font-mono animate-pulse">
            Verifying invitation token and group credentials...
          </div>
        </div>
      </HastivoUserLayout>
    );
  }

  if (error || !invitation) {
    return (
      <HastivoUserLayout title="Group Invitation">
        <div className="max-w-md mx-auto my-12 p-6 rounded-3xl bg-surface/70 border border-red-500/30 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="font-heading text-lg font-bold text-foreground">Invitation Notice</h3>
          <p className="text-xs text-text-2 leading-relaxed">
            {error || "This invitation link is invalid, has expired, or is no longer accessible."}
          </p>
          <GlassButton variant="primary" onClick={() => navigate({ to: "/hastivo/community" })}>
            Back to Community
          </GlassButton>
        </div>
      </HastivoUserLayout>
    );
  }

  return (
    <HastivoUserLayout
      title="Group Invitation"
      subtitle="Review Invitation Details & Grant Membership"
    >
      <div className="max-w-xl mx-auto my-8 space-y-6">
        <GlassPanel elevation="z2" className="p-8 space-y-6 relative overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-coral/20 text-coral flex items-center justify-center font-bold text-lg">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-text-3 font-mono block">
                Community Group Invitation
              </span>
              <h2 className="font-heading text-xl font-bold text-foreground">
                {group?.name || "Community Interest Group"}
              </h2>
            </div>
          </div>

          {/* Invitation Status Banner if already acted upon */}
          {actionDone && (
            <div
              className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                actionDone === "ACCEPTED"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-surface/60 text-text-3 border border-white/10"
              }`}
            >
              {actionDone === "ACCEPTED" ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>You have accepted this invitation. Redirecting to group workspace...</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-text-3" />
                  <span>You declined this invitation. Your choice has been recorded.</span>
                </>
              )}
            </div>
          )}

          {/* Group Purpose & Reason Details */}
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-surface/50 border border-white/5 space-y-2">
              <span className="text-[10px] text-text-3 uppercase font-bold tracking-wider block">
                Why you were invited (Mandatory Reason):
              </span>
              <p className="text-foreground text-sm font-medium leading-relaxed italic">
                "{invitation.invitationReason}"
              </p>
              <span className="text-[11px] text-coral font-medium block">
                — Invited by {invitation.requesterName || "Group Member"}
              </span>
            </div>

            {/* Recommendation Evidence */}
            {invitation.recommendationEvidence?.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] text-text-3 uppercase font-bold tracking-wider block">
                  Profile Interest Matching Evidence:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {invitation.recommendationEvidence.map((ev, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-300 font-mono text-[11px]"
                    >
                      ✓ {ev}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Privacy & Past History Access Policy */}
            <div className="p-4 rounded-2xl bg-surface/30 border border-white/5 space-y-1 text-text-3">
              <span className="text-foreground font-semibold block text-[11px]">
                Membership Terms & Historical Data Isolation:
              </span>
              <p className="leading-relaxed">
                Accepting this invitation grants you access to read historical conversations of this
                specific group and participate in new discussions. Your email and phone number will
                remain strictly hidden from other members.
              </p>
            </div>
          </div>

          {/* Decision Buttons */}
          {!actionDone && (
            <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate({ to: "/hastivo/community" })}
                className="px-4 py-2 rounded-xl text-xs text-text-3 hover:text-foreground"
              >
                Decide Later
              </button>

              <div className="flex items-center gap-2">
                <GlassButton
                  variant="secondary"
                  size="sm"
                  disabled={isProcessing}
                  onClick={handleDecline}
                >
                  Decline
                </GlassButton>

                <GlassButton
                  variant="primary"
                  size="sm"
                  icon={ArrowRight}
                  disabled={isProcessing}
                  onClick={handleAccept}
                >
                  {isProcessing ? "Processing..." : "Accept & Join Group"}
                </GlassButton>
              </div>
            </div>
          )}
        </GlassPanel>
      </div>
    </HastivoUserLayout>
  );
}
